/**
 * Routes des spécialités
 * Préfixe: /api/specialities
 */
const router = require('express').Router();
const controller = require('../controllers/speciality.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');

// --- Public ---
router.get('/', controller.getAll);  // Lister toutes les spécialités

// --- Admin ---
router.post('/', auth, authorize('admin'), controller.create);         // Créer
router.put('/:id', auth, authorize('admin'), controller.update);       // Modifier
router.delete('/:id', auth, authorize('admin'), controller.remove);    // Supprimer

module.exports = router;
