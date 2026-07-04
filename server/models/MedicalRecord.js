/**
 * ============================================
 * Modèle MedicalRecord (Dossier médical)
 * ============================================
 * 
 * Contient le rapport médical créé par le médecin
 * après une consultation. Inclut le diagnostic,
 * l'ordonnance et les notes.
 * 
 * Chaque dossier est lié à:
 * - Un rendez-vous spécifique
 * - Le patient concerné
 * - Le médecin qui a créé le rapport
 */

const mongoose = require('mongoose');

const MedicalRecordSchema = new mongoose.Schema({
  // Le rendez-vous auquel ce rapport est lié
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },

  // Le patient concerné
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Le médecin qui a créé le rapport
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },

  // Diagnostic médical
  diagnosis: {
    type: String,
    required: [true, 'Le diagnostic est obligatoire']
  },

  // Ordonnance / prescriptions
  prescription: {
    type: String,
    default: ''
  },

  // Notes additionnelles du médecin
  notes: {
    type: String,
    default: ''
  },

  // Fichiers joints (URLs des images/documents)
  attachments: [{
    type: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('MedicalRecord', MedicalRecordSchema);
