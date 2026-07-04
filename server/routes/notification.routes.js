/**
 * Routes des notifications
 * Préfixe: /api/notifications
 */
const router = require('express').Router();
const controller = require('../controllers/notification.controller');
const auth = require('../middleware/auth.middleware');

// Toutes les routes nécessitent l'authentification
router.use(auth);

router.get('/', controller.getAll);                // Mes notifications
router.put('/:id/read', controller.markAsRead);    // Marquer comme lue
router.put('/read-all', controller.markAllAsRead); // Tout marquer comme lu

module.exports = router;
