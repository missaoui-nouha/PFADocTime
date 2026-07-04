/**
 * Routes des paiements
 * Préfixe: /api/payments
 */
const router = require('express').Router();
const controller = require('../controllers/payment.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');

// --- Patient ---
router.post('/', auth, authorize('patient'), controller.create);         // Créer un paiement
router.get('/my', auth, authorize('patient'), controller.getMyPayments); // Mes paiements

// --- Admin ---
router.get('/', auth, authorize('admin'), controller.getAll);                 // Tous les paiements
router.put('/:id/status', auth, authorize('admin'), controller.updateStatus); // Modifier statut

module.exports = router;
