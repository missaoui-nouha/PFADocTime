/**
 * ============================================
 * Middleware de validation des requêtes
 * ============================================
 * 
 * Utilise express-validator pour valider les données
 * envoyées par le client avant qu'elles n'atteignent
 * le contrôleur.
 * 
 * Cela empêche les données invalides de corrompre
 * la base de données ou de causer des erreurs.
 */

const { body, validationResult } = require('express-validator');

/**
 * Middleware qui vérifie les résultats de validation.
 * À utiliser APRÈS les règles de validation express-validator.
 * 
 * Si des erreurs sont trouvées, renvoie un tableau d'erreurs
 * avec le statut 400 (Bad Request).
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Erreurs de validation',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// ============================================
// Règles de validation réutilisables
// ============================================

/**
 * Validation pour l'inscription (register)
 * Vérifie: prénom, nom, email (format valide), mot de passe (min 6 chars)
 */
const validateRegister = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('Le prénom est obligatoire'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Le nom est obligatoire'),
  body('email')
    .isEmail()
    .withMessage('Format d\'email invalide')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit avoir au moins 6 caractères'),
  handleValidation
];

/**
 * Validation pour la connexion (login)
 * Vérifie: email et mot de passe présents
 */
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Format d\'email invalide')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est obligatoire'),
  handleValidation
];

/**
 * Validation pour la création d'un rendez-vous
 * Vérifie: doctorId, date, heure de début
 */
const validateAppointment = [
  body('doctorId')
    .notEmpty()
    .withMessage('L\'ID du médecin est obligatoire'),
  body('date')
    .notEmpty()
    .withMessage('La date est obligatoire'),
  body('startTime')
    .notEmpty()
    .withMessage('L\'heure de début est obligatoire'),
  handleValidation
];

/**
 * Validation pour le changement de mot de passe
 * Vérifie: ancien mot de passe et nouveau mot de passe (min 6 chars)
 */
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Le mot de passe actuel est obligatoire'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Le nouveau mot de passe doit avoir au moins 6 caractères'),
  handleValidation
];

/**
 * Validation pour un rapport médical
 * Vérifie: appointmentId, patientId, diagnostic
 */
const validateMedicalRecord = [
  body('appointmentId')
    .notEmpty()
    .withMessage('L\'ID du rendez-vous est obligatoire'),
  body('patientId')
    .notEmpty()
    .withMessage('L\'ID du patient est obligatoire'),
  body('diagnosis')
    .notEmpty()
    .withMessage('Le diagnostic est obligatoire'),
  handleValidation
];

module.exports = {
  handleValidation,
  validateRegister,
  validateLogin,
  validateAppointment,
  validatePasswordChange,
  validateMedicalRecord
};
