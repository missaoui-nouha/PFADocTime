/**
 * ============================================
 * Modèle Notification
 * ============================================
 * 
 * Système de notifications internes pour informer
 * les utilisateurs des événements importants:
 * - Confirmation/annulation de rendez-vous
 * - Messages du système
 * - Mises à jour de paiement
 * 
 * Les notifications non lues apparaissent avec un badge
 * dans l'interface utilisateur.
 */

const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  // L'utilisateur destinataire de la notification
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Titre court de la notification
  title: {
    type: String,
    required: true
  },

  // Message détaillé
  message: {
    type: String,
    required: true
  },

  // Type de notification pour le filtrage et l'affichage
  type: {
    type: String,
    enum: ['appointment', 'system', 'payment'],
    default: 'system'
  },

  // Indique si la notification a été lue
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', NotificationSchema);
