/**
 * ============================================
 * Page de connexion (LoginPage)
 * ============================================
 * 
 * Formulaire de connexion pour tous les rôles.
 * Après connexion, redirige vers le dashboard approprié.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box, TextField, Button, Typography, Card, CardContent,
  InputAdornment, IconButton, Alert
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // État du formulaire
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Gestion de la soumission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userData = await login(formData.email, formData.password);

      // Rediriger vers l'accueil après connexion (pour tous les rôles)
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de connexion';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-page">
      <Card className="auth-card" elevation={0}>
        <CardContent sx={{ p: 5 }}>
          {/* En-tête */}
          <Box textAlign="center" mb={4}>
            <Box className="auth-icon">
              <i className="fa-solid fa-house-medical"></i>
            </Box>
            <Typography variant="h4" fontWeight={700} mb={1}>
              Connexion
            </Typography>
            <Typography color="textSecondary">
              Accédez à votre espace personnel
            </Typography>
          </Box>

          {/* Message d'erreur */}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              sx={{ mb: 2.5 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><Email color="action" /></InputAdornment>
                )
              }}
            />

            <TextField
              fullWidth
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><Lock color="action" /></InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.5,
                fontSize: '16px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #00a7b8 0%, #00d4c4 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #008a98 0%, #00b8a9 100%)'
                }
              }}
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </Button>
          </form>

          {/* Lien vers l'inscription */}
          <Typography textAlign="center" mt={3} color="textSecondary">
            Pas encore de compte ?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              S'inscrire
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
