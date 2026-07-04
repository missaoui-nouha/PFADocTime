/**
 * ============================================
 * Configuration Axios (Client HTTP)
 * ============================================
 * 
 * Instance Axios pré-configurée pour communiquer
 * avec l'API backend. Fonctionnalités:
 * 
 * 1. URL de base définie (/api)
 * 2. Intercepteur de requête: ajoute automatiquement
 *    le token JWT dans le header Authorization
 * 3. Intercepteur de réponse: gère les erreurs 401
 *    (token expiré → déconnexion automatique)
 */

import axios from 'axios';

// Créer une instance axios avec la configuration de base
const api = axios.create({
  // En développement, le proxy Vite redirige /api vers localhost:5000
  // En production, cette URL devra être mise à jour
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Intercepteur de REQUÊTE:
 * Avant chaque requête, ajouter le token JWT
 * depuis localStorage dans le header Authorization.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Intercepteur de RÉPONSE:
 * Si le serveur renvoie 401 (non autorisé),
 * supprimer le token et rediriger vers le login.
 * Cela gère les cas de token expiré.
 */
api.interceptors.response.use(
  // Réponse réussie → passer telle quelle
  (response) => response,
  // Erreur → vérifier si c'est un 401
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      // Rediriger vers la page de connexion (sauf si on y est déjà)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
