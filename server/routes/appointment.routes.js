/**
 * Routes des rendez-vous
 * Préfixe: /api/appointments
 * Chaque route est protégée avec le rôle approprié
 */
const router = require('express').Router();
const controller = require('../controllers/appointment.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');
const { validateAppointment } = require('../middleware/validate.middleware');

// --- Patient ---
router.post('/', auth, authorize('patient'), validateAppointment, controller.create);  // Prendre RDV
router.get('/my', auth, authorize('patient'), controller.getMyAppointments);           // Mes RDV
router.put('/:id/cancel', auth, authorize('patient'), controller.cancel);              // Annuler RDV

// --- Médecin ---
router.get('/doctor', auth, authorize('doctor'), controller.getDoctorAppointments);    // Planning médecin
router.put('/:id/complete', auth, authorize('doctor'), controller.complete);           // Marquer terminé

// --- Admin / Médecin ---
router.get('/pending', auth, authorize('admin', 'doctor'), controller.getPending);     // RDV en attente
router.put('/:id/confirm', auth, authorize('admin', 'doctor'), controller.confirm);    // Confirmer
router.put('/:id/reject', auth, authorize('admin', 'doctor'), controller.reject);      // Rejeter

// --- Admin ---
router.get('/', auth, authorize('admin'), controller.getAll);                          // Tous les RDV

module.exports = router;
