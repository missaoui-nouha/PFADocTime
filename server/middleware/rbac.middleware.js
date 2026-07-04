/**
 * ============================================
 * Middleware RBAC (Role-Based Access Control)
 * ============================================
 * 
 * Contrôle d'accès basé sur les rôles.
 * Ce middleware vérifie que l'utilisateur authentifié
 * possède le rôle requis pour accéder à une route.
 * 
 * Il doit être utilisé APRÈS le middleware d'authentification
 * car il a besoin de req.user (défini par auth.middleware.js).
 * 
 * Utilisation:
 *   // Route accessible uniquement aux admins
 *   router.delete('/user/:id', auth, authorize('admin'), deleteUser);
 * 
 *   // Route accessible aux admins ET aux médecins
 *   router.get('/records', auth, authorize('admin', 'doctor'), getRecords);
 */

/**
 * Crée un middleware qui vérifie les rôles autorisés.
 * 
 * @param  {...string} roles - Liste des rôles autorisés (ex: 'admin', 'doctor')
 * @returns {Function} Middleware Express
 * 
 * Exemple: authorize('admin', 'doctor')
 * → Autorise l'accès si req.user.role est 'admin' OU 'doctor'
 * → Refuse l'accès si req.user.role est 'patient'
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Vérifier que l'utilisateur est authentifié (req.user existe)
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentification requise.'
      });
    }

    // Vérifier que le rôle de l'utilisateur est dans la liste autorisée
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Accès refusé. Rôle "${req.user.role}" non autorisé. Rôles requis: ${roles.join(', ')}`
      });
    }

    // L'utilisateur a le bon rôle, on continue
    next();
  };
};

module.exports = authorize;
