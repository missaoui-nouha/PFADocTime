/**
 * Routes de gestion des utilisateurs (Admin)
 * Préfixe: /api/users
 * Toutes les routes nécessitent: auth + rôle admin
 */
const router = require('express').Router();
const controller = require('../controllers/user.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');

// Toutes les routes ci-dessous nécessitent authentification + rôle admin
router.use(auth, authorize('admin'));

router.get('/', controller.getAll);                    // Lister les utilisateurs (paginé)
router.get('/:id', controller.getById);                // Détails d'un utilisateur
router.post('/', controller.create);                   // Créer un utilisateur
router.put('/:id', controller.update);                 // Modifier un utilisateur
router.delete('/:id', controller.remove);              // Supprimer un utilisateur
router.put('/:id/block', controller.toggleBlock);      // Bloquer/débloquer
router.put('/:id/role', controller.changeRole);        // Changer le rôle
router.put('/:id/reset-password', controller.resetPassword);  // Réinitialiser le mot de passe

module.exports = router;
