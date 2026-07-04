/**
 * ============================================
 * Contrôleur Availability (Disponibilité)
 * ============================================
 * 
 * Gère les créneaux de disponibilité des médecins.
 * Le médecin définit ses horaires par jour de la semaine.
 * Les patients voient ces créneaux lors de la prise de RDV.
 */

const Availability = require('../models/Availability');
const Doctor = require('../models/Doctor');

/**
 * GET /api/availability/doctor/:doctorId
 * 
 * Récupérer les disponibilités d'un médecin (Public).
 * Utilisé par les patients pour voir les créneaux disponibles.
 */
exports.getByDoctor = async (req, res, next) => {
  try {
    const availabilities = await Availability.find({
      doctorId: req.params.doctorId,
      isActive: true  // Seulement les créneaux actifs
    }).sort({ dayOfWeek: 1, startTime: 1 });

    res.json(availabilities);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/availability/my
 * 
 * Récupérer les disponibilités du médecin connecté.
 * Inclut les créneaux actifs ET inactifs.
 */
exports.getMy = async (req, res, next) => {
  try {
    // Trouver le profil médecin de l'utilisateur connecté
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Profil médecin non trouvé' });
    }

    const availabilities = await Availability.find({ doctorId: doctor._id })
      .sort({ dayOfWeek: 1, startTime: 1 });

    res.json(availabilities);

  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/availability
 * 
 * Ajouter un créneau de disponibilité (Médecin).
 * 
 * Body attendu: {
 *   dayOfWeek: 1,        // Lundi
 *   startTime: "08:00",
 *   endTime: "12:00",
 *   slotDuration: 30     // minutes par RDV
 * }
 */
exports.create = async (req, res, next) => {
  try {
    // Trouver le profil médecin
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Profil médecin non trouvé' });
    }

    const { dayOfWeek, startTime, endTime, slotDuration, label } = req.body;

    // Créer le créneau
    const availability = await Availability.create({
      doctorId: doctor._id,
      dayOfWeek,
      startTime,
      endTime,
      slotDuration: slotDuration || 30,
      label: label || ''
    });

    res.status(201).json({
      message: 'Créneau ajouté avec succès',
      availability
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/availability/:id
 * 
 * Modifier un créneau de disponibilité (Médecin).
 * Le médecin ne peut modifier que SES propres créneaux.
 * 
 * Body attendu: { dayOfWeek?, startTime?, endTime?, slotDuration?, isActive? }
 */
exports.update = async (req, res, next) => {
  try {
    // Vérifier que le créneau appartient au médecin connecté
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const availability = await Availability.findById(req.params.id);

    if (!availability) {
      return res.status(404).json({ message: 'Créneau non trouvé' });
    }

    if (availability.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    // Mettre à jour les champs fournis
    const { dayOfWeek, startTime, endTime, slotDuration, isActive, label } = req.body;
    if (dayOfWeek !== undefined) availability.dayOfWeek = dayOfWeek;
    if (startTime) availability.startTime = startTime;
    if (endTime) availability.endTime = endTime;
    if (slotDuration) availability.slotDuration = slotDuration;
    if (isActive !== undefined) availability.isActive = isActive;
    if (label !== undefined) availability.label = label;

    await availability.save();

    res.json({ message: 'Créneau mis à jour', availability });

  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/availability/:id
 * 
 * Supprimer un créneau de disponibilité (Médecin).
 */
exports.remove = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const availability = await Availability.findById(req.params.id);

    if (!availability) {
      return res.status(404).json({ message: 'Créneau non trouvé' });
    }

    if (availability.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    await Availability.findByIdAndDelete(req.params.id);

    res.json({ message: 'Créneau supprimé avec succès' });

  } catch (err) {
    next(err);
  }
};
