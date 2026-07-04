/**
 * ============================================
 * Middleware de gestion globale des erreurs
 * ============================================
 * 
 * Ce middleware attrape toutes les erreurs non gérées
 * dans l'application et renvoie une réponse JSON formatée.
 * 
 * Il doit être enregistré EN DERNIER dans server.js
 * (après toutes les routes) pour fonctionner correctement.
 * 
 * En mode développement, il inclut la stack trace complète.
 * En production, il renvoie uniquement le message d'erreur.
 */

const errorHandler = (err, req, res, next) => {
  // Log de l'erreur dans la console du serveur
  console.error('❌ Erreur:', err.message);

  // Déterminer le code de statut HTTP
  // Si l'erreur a déjà un statusCode, l'utiliser. Sinon, 500
  const statusCode = err.statusCode || 500;

  // Construire la réponse d'erreur
  const errorResponse = {
    message: err.message || 'Erreur interne du serveur',
    // Inclure la stack trace uniquement en développement
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  };

  // Gestion des erreurs Mongoose spécifiques
  // -----------------------------------------------

  // Erreur de validation Mongoose (champs requis manquants, etc.)
  if (err.name === 'ValidationError') {
    errorResponse.message = 'Erreur de validation';
    errorResponse.errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json(errorResponse);
  }

  // Erreur de clé dupliquée (email déjà utilisé, etc.)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    errorResponse.message = `La valeur du champ "${field}" existe déjà`;
    return res.status(409).json(errorResponse);
  }

  // Erreur d'ObjectId invalide (ID MongoDB mal formaté)
  if (err.name === 'CastError') {
    errorResponse.message = `ID invalide: ${err.value}`;
    return res.status(400).json(errorResponse);
  }

  // Renvoyer la réponse d'erreur
  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;
