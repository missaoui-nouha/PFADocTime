/**
 * ============================================
 * Composant principal App (Routage)
 * ============================================
 * 
 * Ce fichier configure toutes les routes de l'application:
 * 
 * Routes publiques (visiteurs):
 *   /          → Page d'accueil
 *   /doctors   → Liste des médecins
 *   /login     → Page de connexion
 *   /register  → Page d'inscription
 * 
 * Routes protégées (authentification requise):
 *   /admin/*   → Dashboard admin (rôle: admin)
 *   /doctor/*  → Dashboard médecin (rôle: doctor)
 *   /patient/* → Dashboard patient (rôle: patient)
 * 
 * Le composant ChatBot est affiché sur toutes les pages.
 * La Navbar et le Footer sont affichés uniquement sur les
 * pages publiques (pas dans les dashboards).
 */

import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Box, CircularProgress } from '@mui/material';

// Composants communs
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages publiques
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DoctorListPage from './pages/DoctorListPage';

// Dashboards (chargement des CSS des pages auth)
import AdminDashboardPage from './pages/AdminDashboardPage';
import DoctorDashboardPage from './pages/DoctorDashboardPage';
import PatientDashboardPage from './pages/PatientDashboardPage';

// Styles des pages d'authentification
import './pages/AuthPages.css';

const App = () => {
  const { loading } = useAuth();
  const location = useLocation();

  // Afficher un spinner pendant le chargement initial de l'auth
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

  // Vérifier si on est dans un dashboard (pas de Navbar/Footer)
  const isDashboard = ['/admin', '/doctor', '/patient'].some(
    prefix => location.pathname.startsWith(prefix)
  );

  return (
    <>
      {/* Afficher la Navbar uniquement sur les pages publiques */}
      {!isDashboard && <Navbar />}

      <Routes>
        {/* ============================================
            Routes publiques (accessibles à tous)
            ============================================ */}
        <Route path="/" element={<HomePage />} />
        <Route path="/doctors" element={<DoctorListPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* ============================================
            Dashboard Admin (rôle: admin)
            ============================================ */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* ============================================
            Dashboard Médecin (rôle: doctor)
            ============================================ */}
        <Route
          path="/doctor/*"
          element={
            <ProtectedRoute roles={['doctor']}>
              <DoctorDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* ============================================
            Dashboard Patient (rôle: patient)
            ============================================ */}
        <Route
          path="/patient/*"
          element={
            <ProtectedRoute roles={['patient']}>
              <PatientDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* ============================================
            Route 404 (page non trouvée)
            ============================================ */}
        <Route
          path="*"
          element={
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              minHeight="60vh"
            >
              <i
                className="fa-solid fa-triangle-exclamation"
                style={{ fontSize: 60, color: '#f59e0b', marginBottom: 20 }}
              ></i>
              <h2>Page non trouvée</h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                La page que vous cherchez n'existe pas.
              </p>
            </Box>
          }
        />
      </Routes>

      {/* Afficher le Footer uniquement sur les pages publiques */}
      {!isDashboard && <Footer />}
    </>
  );
};

export default App;
