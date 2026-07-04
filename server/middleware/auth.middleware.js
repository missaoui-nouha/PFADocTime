/**
 * ============================================
 * Middleware d'authentification JWT
 * ============================================
 * 
 * Ce middleware vérifie que chaque requête protégée
 * contient un token JWT valide dans le header Authorization.
 * 
 * Format attendu: "Authorization: Bearer <token>"
 * 
 * Si le token est valide, les informations de l'utilisateur
 * sont ajoutées à req.user pour être utilisées par les
 * contrôleurs suivants.
 * 
 * Utilisation dans les routes:
 *   router.get('/profile', authMiddleware, getProfile);
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // 1. Vérifier la présence du header Authorization
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Accès refusé. Token manquant.'
      });
    }

    // 2. Extraire le token (retirer "Bearer " du début)
    const token = authHeader.split(' ')[1];

    // 3. Vérifier et décoder le token avec la clé secrète
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Chercher l'utilisateur dans la base de données
    //    .select('-password') exclut le mot de passe de la réponse
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'Utilisateur non trouvé. Token invalide.'
      });
    }

    // 5. Vérifier que le compte n'est pas bloqué
    if (user.isBlocked) {
      return res.status(403).json({
        message: 'Votre compte a été bloqué. Contactez l\'administrateur.'
      });
    }

    // 6. Vérifier que le compte est actif
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Votre compte est désactivé.'
      });
    }

    // 7. Ajouter l'utilisateur à la requête pour les prochains middlewares
    req.user = user;
    next();

  } catch (err) {
    // Token expiré ou invalide
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expiré. Veuillez vous reconnecter.'
      });
    }
    return res.status(401).json({
      message: 'Token invalide.'
    });
  }
};

module.exports = authMiddleware;
