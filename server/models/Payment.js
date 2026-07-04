/**
 * ============================================
 * Modèle Payment (Paiement)
 * ============================================
 * 
 * Gère les paiements liés aux rendez-vous.
 * Supporte deux méthodes de paiement:
 * - "online" : paiement par carte en ligne
 * - "cash" : paiement sur place au cabinet
 * 
 * Cycle de vie:
 * 1. Création → status = "pending"
 * 2. Paiement effectué → status = "completed"
 * 3. Remboursement → status = "refunded"
 */

const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  // Le rendez-vous associé à ce paiement
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },

  // Le patient qui effectue le paiement
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Montant en dinars
  amount: {
    type: Number,
    required: [true, 'Le montant est obligatoire'],
    min: 0
  },

  // Méthode de paiement
  method: {
    type: String,
    enum: ['online', 'cash'],
    required: [true, 'La méthode de paiement est obligatoire']
  },

  // État du paiement
  status: {
    type: String,
    enum: ['pending', 'completed', 'refunded'],
    default: 'pending'
  },

  // Identifiant de la transaction (pour paiement en ligne)
  transactionId: {
    type: String,
    default: ''
  },

  // Date du paiement effectif
  paidAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', PaymentSchema);
