/**
 * ============================================
 * Composant Navbar (Barre de navigation)
 * ============================================
 * 
 * Barre de navigation responsive qui s'adapte au rôle:
 * - Visiteur: Accueil, Médecins, Connexion, Inscription
 * - Patient: + Mon Espace, Déconnexion
 * - Médecin: + Mon Dashboard, Déconnexion
 * - Admin: + Dashboard Admin, Déconnexion
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  AppBar, Toolbar, Button, IconButton, Menu, MenuItem,
  Avatar, Badge, Box, Typography, Drawer, List, ListItem, ListItemText
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // État du menu profil (desktop)
  const [anchorEl, setAnchorEl] = useState(null);
  // État du drawer mobile
  const [mobileOpen, setMobileOpen] = useState(false);

  // Ouvrir/fermer le menu profil
  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  // Déconnexion et redirection
  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  // Rediriger vers le bon dashboard selon le rôle
  const getDashboardPath = () => {
    switch (user?.role) {
      case 'admin': return '/admin';
      case 'doctor': return '/doctor';
      case 'patient': return '/patient';
      default: return '/';
    }
  };

  return (
    <AppBar position="sticky" elevation={0} className="navbar">
      <Toolbar className="navbar-toolbar">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-heart">♥</span>
          <Typography variant="h6" className="logo-text">
            Doctime
          </Typography>
        </Link>

        {/* Navigation desktop */}
        <Box className="navbar-links">
          <Link to="/" className="nav-link">Accueil</Link>
          <Link to="/doctors" className="nav-link">Médecins</Link>

          {/* Actions selon l'état de connexion */}
          {user ? (
            // Utilisateur connecté
            <Box display="flex" alignItems="center" gap={1}>
              {/* Bouton Dashboard */}
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate(getDashboardPath())}
                className="nav-dashboard-btn"
              >
                Mon Espace
              </Button>

              {/* Avatar + menu profil */}
              <IconButton onClick={handleMenuOpen} className="nav-avatar-btn">
                <Avatar
                  sx={{ width: 36, height: 36, bgcolor: 'var(--primary)' }}
                >
                  {user.firstName?.[0]?.toUpperCase()}
                </Avatar>
              </IconButton>

              {/* Menu déroulant du profil */}
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{ className: 'profile-menu' }}
              >
                <MenuItem disabled>
                  <Typography variant="body2" color="textSecondary">
                    {user.firstName} {user.lastName}
                  </Typography>
                </MenuItem>
                <MenuItem onClick={() => { navigate(getDashboardPath()); handleMenuClose(); }}>
                  Mon Espace
                </MenuItem>
                <MenuItem onClick={handleLogout} sx={{ color: 'var(--danger)' }}>
                  Déconnexion
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            // Visiteur non connecté
            <Box display="flex" gap={1}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate('/login')}
                className="nav-login-btn"
              >
                Connexion
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate('/register')}
                className="nav-register-btn"
              >
                Inscription
              </Button>
            </Box>
          )}
        </Box>

        {/* Bouton hamburger mobile */}
        <IconButton
          className="navbar-mobile-toggle"
          onClick={() => setMobileOpen(true)}
        >
          <MenuIcon />
        </IconButton>

        {/* Drawer mobile */}
        <Drawer
          anchor="right"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
        >
          <Box sx={{ width: 250, padding: 2 }}>
            <Typography variant="h6" gutterBottom>
              <span style={{ color: 'var(--primary)' }}>♥</span> Doctime
            </Typography>
            <List>
              <ListItem button component={Link} to="/" onClick={() => setMobileOpen(false)}>
                <ListItemText primary="Accueil" />
              </ListItem>
              <ListItem button component={Link} to="/doctors" onClick={() => setMobileOpen(false)}>
                <ListItemText primary="Médecins" />
              </ListItem>
              {user ? (
                <>
                  <ListItem button component={Link} to={getDashboardPath()} onClick={() => setMobileOpen(false)}>
                    <ListItemText primary="Mon Espace" />
                  </ListItem>
                  <ListItem button onClick={() => { handleLogout(); setMobileOpen(false); }}>
                    <ListItemText primary="Déconnexion" sx={{ color: 'var(--danger)' }} />
                  </ListItem>
                </>
              ) : (
                <>
                  <ListItem button component={Link} to="/login" onClick={() => setMobileOpen(false)}>
                    <ListItemText primary="Connexion" />
                  </ListItem>
                  <ListItem button component={Link} to="/register" onClick={() => setMobileOpen(false)}>
                    <ListItemText primary="Inscription" />
                  </ListItem>
                </>
              )}
            </List>
          </Box>
        </Drawer>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
