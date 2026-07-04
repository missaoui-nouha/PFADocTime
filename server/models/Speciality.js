/**
 * ============================================
 * Modèle Speciality (Spécialité médicale)
 * ============================================
 * 
 * Liste des spécialités médicales disponibles sur Doctime.
 * Chaque spécialité a un nom et une classe d'icône FontAwesome
 * pour l'affichage dans le frontend.
 */

const mongoose = require('mongoose');

const SpecialitySchema = new mongoose.Schema({
  // Nom de la spécialité (ex: "Cardiologie", "Dermatologie")
  name: {
    type: String,
    required: [true, 'Le nom de la spécialité est obligatoire'],
    unique: true,
    trim: true
  },

  // Classe CSS de l'icône FontAwesome (ex: "fa-heart-pulse")
  iconClass: {
    type: String,
    default: 'fa-stethoscope'
  },

  // Description de la spécialité
  description: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Speciality', SpecialitySchema);
