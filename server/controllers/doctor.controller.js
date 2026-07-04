/**
 * ============================================
 * Contrôleur Doctor (Médecin)
 * ============================================
 * 
 * Gère les profils professionnels des médecins:
 * - Liste publique des médecins (avec recherche/filtre)
 * - Détails d'un médecin
 * - Création/modification/suppression (admin)
 * - Validation du profil (admin)
 * - Activation/désactivation (admin)
 */

const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Speciality = require('../models/Speciality');
const ActivityLog = require('../models/ActivityLog');

/**
 * GET /api/doctors
 * 
 * Liste publique des médecins avec filtrage et pagination.
 * Accessible à tous (visiteurs inclus).
 * 
 * Query params:
 *   - speciality : filtrer par ID de spécialité
 *   - search : rechercher par nom du médecin
 *   - available : filtrer par disponibilité (true/false)
 *   - governorate : filtrer par gouvernorat
 *   - page : numéro de page (défaut: 1)
 *   - limit : éléments par page (défaut: 10)
 */
exports.getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Construire le filtre
    const filter = {};

    // Filtrer par spécialité
    if (req.query.speciality) {
      filter.specialityId = req.query.speciality;
    }

    // Filtrer par disponibilité
    if (req.query.available !== undefined) {
      filter.isAvailable = req.query.available === 'true';
    }

    // Filtrer par gouvernorat
    if (req.query.governorate) {
      filter.governorate = { $regex: req.query.governorate, $options: 'i' };
    }

    // N'afficher que les profils validés pour les visiteurs
    filter.isValidated = true;

    // Exécuter la requête avec population des références
    let query = Doctor.find(filter)
      .populate('userId', 'firstName lastName email phone')  // Infos utilisateur
      .populate('specialityId', 'name iconClass')  // Nom de la spécialité
      .sort({ rating: -1 })  // Meilleurs notes en premier
      .skip(skip)
      .limit(limit);

    const [doctors, total] = await Promise.all([
      query,
      Doctor.countDocuments(filter)
    ]);

    // Si recherche par nom, filtrer côté application
    // (car le nom est dans User, pas dans Doctor)
    let filteredDoctors = doctors;
    if (req.query.search) {
      const searchLower = req.query.search.toLowerCase();
      filteredDoctors = doctors.filter(doc => {
        const fullName = `${doc.userId?.firstName} ${doc.userId?.lastName}`.toLowerCase();
        return fullName.includes(searchLower);
      });
    }

    res.json({
      doctors: filteredDoctors,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/doctors/all
 * 
 * Liste TOUS les médecins (y compris non validés) — Admin seulement.
 */
exports.getAllAdmin = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.speciality) {
      filter.specialityId = req.query.speciality;
    }

    if (req.query.validated !== undefined) {
      filter.isValidated = req.query.validated === 'true';
    }

    const [doctors, total] = await Promise.all([
      Doctor.find(filter)
        .populate('userId', 'firstName lastName email phone isActive isBlocked')
        .populate('specialityId', 'name iconClass')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Doctor.countDocuments(filter)
    ]);

    res.json({
      doctors,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/doctors/:id
 * 
 * Récupérer les détails d'un médecin par son ID.
 * Accessible à tous.
 */
exports.getById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('userId', 'firstName lastName email phone')
      .populate('specialityId', 'name iconClass');

    if (!doctor) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    res.json(doctor);

  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/doctors
 * 
 * Créer un nouveau profil médecin.
 * Crée d'abord un compte User avec le rôle "doctor",
 * puis crée le profil Doctor lié.
 * 
 * Admin seulement.
 * 
 * Body attendu: {
 *   firstName, lastName, email, password,
 *   specialityId, photoUrl?, bio?, consultationFee?, address?, governorate?
 * }
 */
exports.create = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, password, phone,
      specialityId, photoUrl, bio, consultationFee, address, governorate
    } = req.body;

    // Vérifier que la spécialité existe
    const speciality = await Speciality.findById(specialityId);
    if (!speciality) {
      return res.status(404).json({ message: 'Spécialité non trouvée' });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    // 1. Créer le compte utilisateur avec le rôle "doctor"
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: password || 'default123',  // Mot de passe par défaut si non fourni
      phone: phone || '',
      role: 'doctor'
    });

    // 2. Créer le profil médecin lié à l'utilisateur
    const doctor = await Doctor.create({
      userId: user._id,
      specialityId,
      photoUrl: photoUrl || '',
      bio: bio || '',
      consultationFee: consultationFee || 0,
      address: address || '',
      governorate: governorate || '',
      isValidated: true  // L'admin valide directement
    });

    // Enregistrer l'action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'CREATE_DOCTOR',
      details: `Médecin créé: ${firstName} ${lastName} (${speciality.name})`,
      ipAddress: req.ip
    });

    // Populer les références pour la réponse
    const populatedDoctor = await Doctor.findById(doctor._id)
      .populate('userId', 'firstName lastName email phone')
      .populate('specialityId', 'name iconClass');

    res.status(201).json({
      message: 'Médecin créé avec succès',
      doctor: populatedDoctor
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/doctors/:id
 * 
 * Modifier le profil d'un médecin.
 * Accessible à l'admin et au médecin lui-même.
 * 
 * Body attendu: { specialityId?, photoUrl?, bio?, consultationFee?, address?, etc. }
 */
exports.update = async (req, res, next) => {
  try {
    const {
      specialityId, photoUrl, bio, rating,
      consultationFee, address, governorate, isAvailable
    } = req.body;

    const updateData = {};
    if (specialityId) updateData.specialityId = specialityId;
    if (photoUrl !== undefined) updateData.photoUrl = photoUrl;
    if (bio !== undefined) updateData.bio = bio;
    if (rating !== undefined) updateData.rating = rating;
    if (consultationFee !== undefined) updateData.consultationFee = consultationFee;
    if (address !== undefined) updateData.address = address;
    if (governorate !== undefined) updateData.governorate = governorate;
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
      .populate('userId', 'firstName lastName email phone')
      .populate('specialityId', 'name iconClass');

    if (!doctor) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    res.json({ message: 'Profil médecin mis à jour', doctor });

  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/doctors/:id
 * 
 * Supprimer un médecin et son compte utilisateur associé.
 * Admin seulement.
 */
exports.remove = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    // Supprimer le profil médecin
    await Doctor.findByIdAndDelete(req.params.id);

    // Désactiver le compte utilisateur associé (ne pas le supprimer pour garder l'historique)
    await User.findByIdAndUpdate(doctor.userId, { isActive: false });

    // Enregistrer l'action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'DELETE_DOCTOR',
      details: `Médecin supprimé: ID ${req.params.id}`,
      ipAddress: req.ip
    });

    res.json({ message: 'Médecin supprimé avec succès' });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/doctors/:id/validate
 * 
 * Valider le profil d'un médecin (admin).
 * Un profil non validé n'apparaît pas dans la liste publique.
 * 
 * Body attendu: { isValidated: true/false }
 */
exports.validate = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isValidated: req.body.isValidated !== false },
      { new: true }
    )
      .populate('userId', 'firstName lastName email')
      .populate('specialityId', 'name');

    if (!doctor) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    await ActivityLog.create({
      userId: req.user._id,
      action: 'VALIDATE_DOCTOR',
      details: `Profil ${doctor.isValidated ? 'validé' : 'invalidé'}: ${doctor.userId.firstName} ${doctor.userId.lastName}`,
      ipAddress: req.ip
    });

    res.json({
      message: `Profil ${doctor.isValidated ? 'validé' : 'invalidé'}`,
      doctor
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/doctors/:id/toggle-active
 * 
 * Activer ou désactiver un compte médecin (admin).
 */
exports.toggleActive = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    // Basculer l'état actif du compte utilisateur
    const user = await User.findByIdAndUpdate(
      doctor.userId,
      { isActive: req.body.isActive !== undefined ? req.body.isActive : true },
      { new: true }
    );

    res.json({
      message: `Compte ${user.isActive ? 'activé' : 'désactivé'}`,
      isActive: user.isActive
    });

  } catch (err) {
    next(err);
  }
};
