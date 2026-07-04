/**
 * ============================================
 * Contexte d'authentification (AuthContext)
 * ============================================
 * 
 * Gère l'état global de l'authentification dans l'application.
 * Fournit à tous les composants enfants:
 * - user : l'utilisateur connecté (ou null)
 * - token : le JWT token
 * - loading : état de chargement
 * - login() : fonction de connexion
 * - register() : fonction d'inscription
 * - logout() : fonction de déconnexion
 * - updateUser() : mettre à jour le profil local
 * 
 * Utilisation dans un composant:
 *   const { user, login, logout } = useAuth();
 */

import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// Créer le contexte React
const AuthContext = createContext(null);

/**
 * Hook personnalisé pour accéder facilement au contexte d'auth.
 * Utilisable dans n'importe quel composant enfant de AuthProvider.
 * 
 * @returns {{ user, token, loading, login, register, logout, updateUser }}
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider');
  }
  return context;
};

/**
 * Composant Provider qui enveloppe l'application.
 * Gère la persistance du token dans localStorage.
 */
export const AuthProvider = ({ children }) => {
  // État de l'utilisateur connecté
  const [user, setUser] = useState(null);
  // Token JWT stocké
  const [token, setToken] = useState(localStorage.getItem('token'));
  // Indicateur de chargement initial
  const [loading, setLoading] = useState(true);

  /**
   * Au montage du composant, vérifier si un token existe
   * dans localStorage et récupérer le profil utilisateur.
   */
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          // Récupérer le profil de l'utilisateur avec le token stocké
          const res = await api.get('/auth/me');
          setUser(res.data.user);
        } catch (err) {
          // Token invalide ou expiré → déconnexion silencieuse
          console.error('Token invalide, déconnexion...');
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  /**
   * Connexion avec email et mot de passe.
   * Stocke le token dans localStorage et met à jour l'état.
   * 
   * @param {string} email
   * @param {string} password
   * @returns {Object} Les données utilisateur
   */
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;

    // Stocker le token dans localStorage pour persister entre les sessions
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);

    toast.success(`Bienvenue, ${userData.firstName} !`);
    return userData;
  };

  /**
   * Inscription d'un nouveau patient.
   * 
   * @param {Object} data - { firstName, lastName, email, password, phone }
   * @returns {Object} Les données utilisateur
   */
  const register = async (data) => {
    const res = await api.post('/auth/register', data);
    const { token: newToken, user: userData } = res.data;

    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);

    toast.success('Inscription réussie !');
    return userData;
  };

  /**
   * Déconnexion : supprime le token et réinitialise l'état.
   */
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    toast.success('Déconnexion réussie');
  };

  /**
   * Mettre à jour les données utilisateur localement.
   * Utilisé après la modification du profil.
   * 
   * @param {Object} updatedData - Données partielles à fusionner
   */
  const updateUser = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
  };

  // Valeur fournie à tous les composants enfants via le contexte
  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
