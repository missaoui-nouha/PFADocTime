/**
 * Routes d'authentification (publiques + protégées)
 * Préfixe: /api/auth
 */
const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const auth = require('../middleware/auth.middleware');
const { validateRegister, validateLogin, validatePasswordChange } = require('../middleware/validate.middleware');

// --- Routes publiques ---
router.post('/register', validateRegister, controller.register);  // Inscription patient
router.post('/login', validateLogin, controller.login);            // Connexion tous rôles

// --- Routes protégées (token JWT requis) ---
router.get('/me', auth, controller.getMe);                         // Profil connecté
router.put('/profile', auth, controller.updateProfile);            // Modifier profil
router.put('/change-password', auth, validatePasswordChange, controller.changePassword);

module.exports = router;
