/**
 * ============================================
 * Composant ProtectedRoute (Route Protégée)
 * ============================================
 * 
 * Composant wrapper qui protège les routes
 * nécessitant une authentification et/ou un rôle spécifique.
 * 
 * Si l'utilisateur n'est pas connecté → redirigé vers /login
 * Si l'utilisateur n'a pas le bon rôle → redirigé vers /
 * 
 * Utilisation:
 *   <Route path="/admin" element={
 *     <ProtectedRoute roles={['admin']}>
 *       <AdminDashboard />
 *     </ProtectedRoute>
 *   } />
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Box, CircularProgress } from '@mui/material';

const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, loading } = useAuth();

  // Afficher un spinner pendant le chargement initial
  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress sx={{ color: 'var(--primary)' }} />
      </Box>
    );
  }

  // Si non connecté → rediriger vers la page de connexion
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si des rôles sont spécifiés, vérifier que l'utilisateur a le bon rôle
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // L'utilisateur est authentifié et a le bon rôle → afficher le contenu
  return children;
};

export default ProtectedRoute;
