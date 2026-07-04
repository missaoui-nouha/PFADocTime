/**
 * Routes des statistiques (Admin)
 * Préfixe: /api/stats
 */
const router = require('express').Router();
const controller = require('../controllers/stats.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');

// Toutes les routes nécessitent: auth + admin
router.use(auth, authorize('admin'));

router.get('/overview', controller.overview);    // Vue d'ensemble
router.get('/activity', controller.activity);    // Journal d'activité
router.get('/monthly', controller.monthly);      // Données mensuelles

module.exports = router;
