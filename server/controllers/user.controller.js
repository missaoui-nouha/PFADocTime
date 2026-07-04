/**
 * ============================================
 * Contrôleur de gestion des utilisateurs (Admin)
 * ============================================
 * 
 * Opérations CRUD réservées à l'administrateur:
 * - Lister tous les utilisateurs (avec pagination)
 * - Créer un utilisateur (admin, doctor, patient)
 * - Modifier un utilisateur
 * - Supprimer un utilisateur
 * - Bloquer/débloquer un compte
 * - Changer le rôle d'un utilisateur
 * - Réinitialiser un mot de passe
 */

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const ActivityLog = require('../models/ActivityLog');

/**
 * GET /api/users
 * 
 * Récupérer la liste de tous les utilisateurs avec pagination et filtrage.
 * 
 * Query params:
 *   - page (défaut: 1) : numéro de la page
 *   - limit (défaut: 10) : nombre d'éléments par page
 *   - role : filtrer par rôle (admin, doctor, patient)
 *   - search : rechercher par nom ou email
 */
exports.getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Construire le filtre de recherche
    const filter = {};

    // Filtrer par rôle si spécifié
    if (req.query.role) {
      filter.role = req.query.role;
    }

    // Recherche par nom ou email (insensible à la casse)
    if (req.query.search) {
      filter.$or = [
        { firstName: { $regex: req.query.search, $options: 'i' } },
        { lastName: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Exécuter la requête avec pagination
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })  // Plus récents en premier
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter)
    ]);

    res.json({
      users,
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
 * GET /api/users/:id
 * 
 * Récupérer un utilisateur par son ID.
 */
exports.getById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.json(user);

  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/users
 * 
 * Créer un nouvel utilisateur (admin peut créer n'importe quel rôle).
 * Utilisé notamment pour créer des comptes médecin.
 * 
 * Body attendu: { firstName, lastName, email, password, role, phone? }
 */
exports.create = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, phone, specialityId } = req.body;

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    // Créer l'utilisateur
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: role || 'patient',
      phone: phone || ''
    });

    // Si c'est un médecin, créer son profil associé
    if (user.role === 'doctor') {
      await Doctor.create({
        userId: user._id,
        specialityId: specialityId || null,
        isAvailable: true,
        isValidated: true // Admin le valide d'office
      });
    }

    // Enregistrer l'action dans le journal
    await ActivityLog.create({
      userId: req.user._id,
      action: 'CREATE_USER',
      details: `Utilisateur créé: ${email} (${role || 'patient'})`,
      ipAddress: req.ip
    });

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id
 * 
 * Modifier les informations d'un utilisateur.
 * 
 * Body attendu: { firstName?, lastName?, email?, phone? }
 */
exports.update = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone } = req.body;

    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.json({ message: 'Utilisateur mis à jour', user });

  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/:id
 * 
 * Supprimer un utilisateur et son profil médecin associé (si existant).
 * 
 * ATTENTION: Cette action est irréversible.
 */
exports.remove = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Si c'est un médecin, supprimer aussi son profil Doctor
    if (user.role === 'doctor') {
      await Doctor.findOneAndDelete({ userId: user._id });
    }

    // Supprimer l'utilisateur
    await User.findByIdAndDelete(req.params.id);

    // Enregistrer l'action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'DELETE_USER',
      details: `Utilisateur supprimé: ${user.email}`,
      ipAddress: req.ip
    });

    res.json({ message: 'Utilisateur supprimé avec succès' });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id/block
 * 
 * Bloquer ou débloquer un compte utilisateur.
 * Un compte bloqué ne peut plus se connecter.
 * 
 * Body attendu: { isBlocked: true/false }
 */
exports.toggleBlock = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Inverser l'état de blocage, ou utiliser la valeur fournie
    user.isBlocked = req.body.isBlocked !== undefined
      ? req.body.isBlocked
      : !user.isBlocked;

    await user.save();

    // Enregistrer l'action
    await ActivityLog.create({
      userId: req.user._id,
      action: user.isBlocked ? 'BLOCK_USER' : 'UNBLOCK_USER',
      details: `Compte ${user.isBlocked ? 'bloqué' : 'débloqué'}: ${user.email}`,
      ipAddress: req.ip
    });

    res.json({
      message: `Compte ${user.isBlocked ? 'bloqué' : 'débloqué'}`,
      user
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id/role
 * 
 * Changer le rôle d'un utilisateur.
 * 
 * Body attendu: { role: 'admin' | 'doctor' | 'patient' }
 */
exports.changeRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['admin', 'doctor', 'patient'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Enregistrer l'action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'CHANGE_ROLE',
      details: `Rôle changé à "${role}" pour: ${user.email}`,
      ipAddress: req.ip
    });

    res.json({ message: `Rôle mis à jour: ${role}`, user });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id/reset-password
 * 
 * Réinitialiser le mot de passe d'un utilisateur (admin).
 * 
 * Body attendu: { newPassword }
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: 'Le nouveau mot de passe doit avoir au moins 6 caractères'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Mettre à jour le mot de passe (hashé par le pre-save hook)
    user.password = newPassword;
    await user.save();

    // Enregistrer l'action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'RESET_PASSWORD',
      details: `Mot de passe réinitialisé pour: ${user.email}`,
      ipAddress: req.ip
    });

    res.json({ message: 'Mot de passe réinitialisé avec succès' });

  } catch (err) {
    next(err);
  }
};
