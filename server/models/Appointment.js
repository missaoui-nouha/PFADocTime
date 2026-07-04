/**
 * ============================================
 * Modèle Appointment (Rendez-vous)
 * ============================================
 * 
 * Représente un rendez-vous médical entre un patient et un médecin.
 * 
 * Cycle de vie d'un rendez-vous:
 * 1. Patient crée → status = "pending"
 * 2. Admin/Médecin confirme → status = "confirmed"
 * 3. Consultation terminée → status = "completed"
 * 
 * Le rendez-vous peut aussi être:
 * - "cancelled" : annulé par le patient
 * - "rejected" : refusé par le médecin/admin
 */

const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  // Le patient qui prend le rendez-vous
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Le médecin concerné
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },

  // Date du rendez-vous
  date: {
    type: Date,
    required: [true, 'La date est obligatoire']
  },

  // Heure de début (format "HH:MM")
  startTime: {
    type: String,
    required: [true, 'L\'heure de début est obligatoire']
  },

  // Heure de fin (format "HH:MM")
  endTime: {
    type: String,
    default: ''
  },

  // État actuel du rendez-vous
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'rejected'],
    default: 'pending'
  },

  // Raison de l'annulation (si applicable)
  cancellationReason: {
    type: String,
    default: ''
  },

  // Notes supplémentaires du patient
  notes: {
    type: String,
    default: ''
  },

  // Date de confirmation par l'admin/médecin
  confirmedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Appointment', AppointmentSchema);
