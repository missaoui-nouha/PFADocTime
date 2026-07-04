/**
 * Routes de disponibilité des médecins
 * Préfixe: /api/availability
 */
const router = require('express').Router();
const controller = require('../controllers/availability.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');

// --- Public ---
router.get('/doctor/:doctorId', controller.getByDoctor);  // Voir les créneaux d'un médecin

// --- Médecin ---
router.get('/my', auth, authorize('doctor'), controller.getMy);        // Mes créneaux
router.post('/', auth, authorize('doctor'), controller.create);        // Ajouter un créneau
router.put('/:id', auth, authorize('doctor'), controller.update);      // Modifier un créneau
router.delete('/:id', auth, authorize('doctor'), controller.remove);   // Supprimer un créneau

module.exports = router;
