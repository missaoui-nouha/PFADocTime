/**
 * ============================================
 * Modèle Doctor (Médecin)
 * ============================================
 * 
 * Profil professionnel du médecin, lié à un User via userId.
 * Contient les informations spécifiques au métier:
 * spécialité, tarif, adresse, validation admin, etc.
 * 
 * Relation: Doctor -> User (un médecin EST un utilisateur)
 * Relation: Doctor -> Speciality (un médecin A une spécialité)
 */

const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  // Référence vers le compte utilisateur du médecin
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true  // Un utilisateur ne peut avoir qu'un seul profil médecin
  },

  // Référence vers la spécialité du médecin
  specialityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Speciality',
    required: [true, 'La spécialité est obligatoire']
  },

  // Photo professionnelle du médecin
  photoUrl: {
    type: String,
    default: ''
  },

  // Biographie / description du médecin
  bio: {
    type: String,
    default: ''
  },

  // Note moyenne du médecin (sur 5)
  rating: {
    type: Number,
    default: 5,
    min: 0,
    max: 5
  },

  // Indique si le médecin accepte actuellement des rendez-vous
  isAvailable: {
    type: Boolean,
    default: true
  },

  // Le profil doit être validé par un admin avant d'être visible
  isValidated: {
    type: Boolean,
    default: false
  },

  // Tarif de la consultation en dinars
  consultationFee: {
    type: Number,
    default: 0
  },

  // Adresse du cabinet médical
  address: {
    type: String,
    default: ''
  },

  // Gouvernorat (région) du médecin
  governorate: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Doctor', DoctorSchema);
