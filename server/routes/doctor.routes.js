/**
 * Routes des médecins (publiques + admin)
 * Préfixe: /api/doctors
 */
const router = require('express').Router();
const controller = require('../controllers/doctor.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');

// --- Routes publiques ---
router.get('/', controller.getAll);          // Liste publique (filtrée, paginée)
router.get('/:id', controller.getById);      // Détails d'un médecin

// --- Routes admin ---
router.get('/list/all', auth, authorize('admin'), controller.getAllAdmin);  // Tous les médecins (y compris non validés)
router.post('/', auth, authorize('admin'), controller.create);             // Créer un médecin
router.put('/:id', auth, authorize('admin', 'doctor'), controller.update); // Modifier (admin ou médecin lui-même)
router.delete('/:id', auth, authorize('admin'), controller.remove);        // Supprimer
router.put('/:id/validate', auth, authorize('admin'), controller.validate);        // Valider le profil
router.put('/:id/toggle-active', auth, authorize('admin'), controller.toggleActive); // Activer/désactiver

module.exports = router;
