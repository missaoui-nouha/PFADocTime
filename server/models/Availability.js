/**
 * ============================================
 * Modèle Availability (Disponibilité)
 * ============================================
 * 
 * Gère les créneaux horaires de chaque médecin.
 * Chaque entrée représente une plage horaire disponible
 * pour un jour de la semaine spécifique.
 * 
 * Exemple: Dr. Ahmed est disponible le Lundi de 08:00 à 12:00
 * avec des créneaux de 30 minutes.
 * 
 * Le patient pourra alors choisir: 08:00, 08:30, 09:00, etc.
 */

const mongoose = require('mongoose');

const AvailabilitySchema = new mongoose.Schema({
  // Référence vers le profil du médecin
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },

  // Jour de la semaine (0 = Dimanche, 1 = Lundi, ..., 6 = Samedi)
  dayOfWeek: {
    type: Number,
    required: true,
    min: 0,
    max: 6
  },

  // Heure de début du créneau (format "HH:MM")
  startTime: {
    type: String,
    required: [true, 'L\'heure de début est obligatoire']
  },

  // Heure de fin du créneau (format "HH:MM")
  endTime: {
    type: String,
    required: [true, 'L\'heure de fin est obligatoire']
  },

  // Durée de chaque rendez-vous en minutes
  slotDuration: {
    type: Number,
    default: 30
  },

  isActive: {
    type: Boolean,
    default: true
  },

  // Description / Libellé de ce que le médecin fait pendant ce créneau
  label: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Availability', AvailabilitySchema);
