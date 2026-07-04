/**
 * ============================================
 * Contrôleur d'authentification (Auth)
 * ============================================
 * 
 * Gère toutes les opérations liées à l'authentification:
 * - Inscription d'un nouveau patient
 * - Connexion (login) pour tous les rôles
 * - Récupération du profil connecté
 * - Mise à jour du profil
 * - Changement de mot de passe
 * 
 * Chaque fonction est un middleware Express (req, res, next).
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const ActivityLog = require('../models/ActivityLog');

/**
 * Fonction utilitaire : générer un token JWT
 * 
 * @param {Object} user - L'objet utilisateur de MongoDB
 * @returns {string} Token JWT signé
 * 
 * Le token contient: id, email, role de l'utilisateur
 * Il expire après la durée définie dans JWT_EXPIRES_IN
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  );
};

/**
 * POST /api/auth/register
 * 
 * Inscription d'un nouveau patient.
 * Seuls les patients peuvent s'inscrire eux-mêmes.
 * Les médecins et admins sont créés par l'admin.
 * 
 * Body attendu: { firstName, lastName, email, password, phone? }
 */
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: 'Cet email est déjà utilisé'
      });
    }

    // Créer le nouvel utilisateur (mot de passe hashé automatiquement par le pre-save hook)
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      phone: phone || '',
      role: 'patient'  // L'inscription publique crée toujours un patient
    });

    // Générer un token JWT pour connexion automatique après inscription
    const token = generateToken(user);

    // Enregistrer l'activité dans le journal
    await ActivityLog.create({
      userId: user._id,
      action: 'REGISTER',
      details: `Nouveau patient inscrit: ${email}`,
      ipAddress: req.ip
    });

    // Renvoyer le token et les infos utilisateur (sans le mot de passe)
    res.status(201).json({
      message: 'Inscription réussie',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * 
 * Connexion pour tous les rôles (admin, doctor, patient).
 * Vérifie l'email et le mot de passe, puis renvoie un JWT.
 * 
 * Body attendu: { email, password }
 * 
 * Si l'utilisateur est un médecin, on renvoie aussi son doctorId
 * pour faciliter les opérations côté frontend.
 */
exports.login = async (req, res, next) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    email = email.trim().toLowerCase();

    // Chercher l'utilisateur par email (+password car exclu par défaut)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'A-Email non trouvé dans la base de données'
      });
    }

    // Vérifier si le compte est bloqué
    if (user.isBlocked) {
      return res.status(403).json({
        message: 'Votre compte a été bloqué. Contactez l\'administrateur.'
      });
    }

    // Vérifier le mot de passe avec bcrypt
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'B-Mot de passe incorrect pour cet email'
      });
    }

    // Générer le token JWT
    const token = generateToken(user);

    // Si le user est un médecin, récupérer son doctorId
    let doctorId = null;
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      doctorId = doctor ? doctor._id : null;
    }

    // Enregistrer l'activité de connexion
    await ActivityLog.create({
      userId: user._id,
      action: 'LOGIN',
      details: `Connexion réussie: ${email} (${user.role})`,
      ipAddress: req.ip
    });

    // Renvoyer le token et les infos utilisateur
    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        doctorId  // null si pas médecin
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * 
 * Récupérer le profil de l'utilisateur actuellement connecté.
 * Nécessite un token JWT valide (middleware auth).
 * 
 * req.user est défini par le middleware auth.middleware.js
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // Si médecin, inclure les infos du profil médecin
    let doctorProfile = null;
    if (user.role === 'doctor') {
      doctorProfile = await Doctor.findOne({ userId: user._id })
        .populate('specialityId');
    }

    res.json({
      user,
      doctorProfile
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/auth/profile
 * 
 * Mettre à jour le profil de l'utilisateur connecté.
 * Permet de modifier: prénom, nom, téléphone.
 * 
 * Body attendu: { firstName?, lastName?, phone? }
 * 
 * IMPORTANT: On ne permet PAS de changer l'email ou le rôle ici.
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phone } = req.body;

    // Construire l'objet de mise à jour avec uniquement les champs autorisés
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;

    // Mettre à jour et renvoyer le nouveau document
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }  // new: true renvoie le doc mis à jour
    );

    res.json({
      message: 'Profil mis à jour',
      user
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/auth/change-password
 * 
 * Changer le mot de passe de l'utilisateur connecté.
 * Nécessite l'ancien mot de passe pour confirmation.
 * 
 * Body attendu: { currentPassword, newPassword }
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Récupérer l'utilisateur avec le mot de passe
    const user = await User.findById(req.user._id).select('+password');

    // Vérifier l'ancien mot de passe
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        message: 'Le mot de passe actuel est incorrect'
      });
    }

    // Mettre à jour le mot de passe (hashé automatiquement par le pre-save hook)
    user.password = newPassword;
    await user.save();

    // Enregistrer l'activité
    await ActivityLog.create({
      userId: user._id,
      action: 'CHANGE_PASSWORD',
      details: 'Mot de passe modifié',
      ipAddress: req.ip
    });

    res.json({
      message: 'Mot de passe modifié avec succès'
    });

  } catch (err) {
    next(err);
  }
};
