/**
 * ============================================
 * Configuration de la base de données MongoDB
 * ============================================
 * 
 * Ce fichier gère la connexion à MongoDB Atlas.
 * Il utilise mongoose pour se connecter et surveiller
 * l'état de la connexion (connecté, erreur, déconnecté).
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Connexion à MongoDB avec l'URI stockée dans les variables d'environnement
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);

    // Écouter les erreurs après la connexion initiale
    mongoose.connection.on('error', (err) => {
      console.error(`❌ Erreur MongoDB: ${err.message}`);
    });

    // Écouter la déconnexion
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB déconnecté');
    });

  } catch (err) {
    console.error(`❌ Erreur de connexion MongoDB: ${err.message}`);
    // Arrêter le processus en cas d'échec de connexion
    process.exit(1);
  }
};

module.exports = connectDB;
