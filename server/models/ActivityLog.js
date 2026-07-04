/**
 * ============================================
 * Modèle ActivityLog (Journal d'activité)
 * ============================================
 * 
 * Enregistre toutes les actions importantes effectuées
 * dans le système pour la traçabilité et la sécurité.
 * 
 * Exemples d'actions enregistrées:
 * - LOGIN : connexion d'un utilisateur
 * - CREATE_APPOINTMENT : création d'un rendez-vous
 * - BLOCK_USER : blocage d'un compte par l'admin
 * - DELETE_DOCTOR : suppression d'un médecin
 */

const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  // L'utilisateur qui a effectué l'action
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Type d'action effectuée (en majuscules)
  action: {
    type: String,
    required: true
  },

  // Détails supplémentaires sur l'action
  details: {
    type: String,
    default: ''
  },

  // Adresse IP de l'utilisateur
  ipAddress: {
    type: String,
    default: ''
  }
}, {
  timestamps: true  // createdAt sert de date du log
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
