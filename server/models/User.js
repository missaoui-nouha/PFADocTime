/**
 * ============================================
 * Modèle User (Utilisateur)
 * ============================================
 * 
 * Modèle unifié pour tous les utilisateurs du système.
 * Un seul modèle gère les 3 rôles: admin, doctor, patient.
 * 
 * Avant la sauvegarde, le mot de passe est automatiquement
 * hashé avec bcrypt pour la sécurité.
 * 
 * La méthode comparePassword() permet de vérifier
 * un mot de passe en clair contre le hash stocké.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  // Prénom de l'utilisateur
  firstName: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true
  },

  // Nom de famille
  lastName: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true
  },

  // Email unique pour l'authentification
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    trim: true
  },

  // Mot de passe hashé (jamais stocké en clair)
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [6, 'Le mot de passe doit avoir au moins 6 caractères']
  },

  // Numéro de téléphone
  phone: {
    type: String,
    default: ''
  },

  // Rôle de l'utilisateur dans le système (RBAC)
  // admin: gestion complète du système
  // doctor: gestion des patients et rendez-vous
  // patient: prise de rendez-vous
  role: {
    type: String,
    enum: ['admin', 'doctor', 'patient'],
    default: 'patient'
  },

  // Indique si le compte est actif
  isActive: {
    type: Boolean,
    default: true
  },

  // Indique si le compte est bloqué par un admin
  isBlocked: {
    type: Boolean,
    default: false
  },

}, {
  // Ajoute automatiquement createdAt et updatedAt
  timestamps: true
});

/**
 * Middleware "pre-save" : hashage automatique du mot de passe
 * 
 * Ce middleware s'exécute AVANT chaque sauvegarde du document.
 * Il vérifie si le mot de passe a été modifié, et si oui,
 * le hash avec bcrypt (10 rounds de salage).
 */
UserSchema.pre('save', async function(next) {
  // Ne hasher que si le mot de passe a été modifié
  if (!this.isModified('password')) return next();

  try {
    // Générer un salt et hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * Méthode d'instance : comparer un mot de passe en clair
 * avec le hash stocké en base de données.
 * 
 * @param {string} candidatePassword - Le mot de passe à vérifier
 * @returns {boolean} true si le mot de passe correspond
 */
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Transformation JSON : supprimer le mot de passe des réponses API
 * pour ne jamais exposer le hash au client.
 */
UserSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.password;
    return ret;
  }
});

module.exports = mongoose.model('User', UserSchema);
