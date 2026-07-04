/**
 * ============================================
 * Page d'inscription (RegisterPage)
 * ============================================
 * 
 * Formulaire d'inscription pour les patients.
 * Après inscription, connexion automatique et redirection.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box, TextField, Button, Typography, Card, CardContent,
  InputAdornment, IconButton, Alert, Grid
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Person, Phone } from '@mui/icons-material';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', phone: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Mise à jour d'un champ du formulaire
  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(formData);
      navigate('/');  // Rediriger vers l'accueil
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de l\'inscription';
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
          <Box textAlign="center" mb={4}>
            <Box className="auth-icon">
              <i className="fa-solid fa-user-plus"></i>
            </Box>
            <Typography variant="h4" fontWeight={700} mb={1}>
              Inscription
            </Typography>
            <Typography color="textSecondary">
              Créez votre compte patient
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth label="Prénom" required
                  value={formData.firstName} onChange={handleChange('firstName')}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Person color="action" /></InputAdornment>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth label="Nom" required
                  value={formData.lastName} onChange={handleChange('lastName')}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Person color="action" /></InputAdornment>
                  }}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth label="Email" type="email" required sx={{ mt: 2 }}
              value={formData.email} onChange={handleChange('email')}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment>
              }}
            />

            <TextField
              fullWidth label="Téléphone" sx={{ mt: 2 }}
              value={formData.phone} onChange={handleChange('phone')}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Phone color="action" /></InputAdornment>
              }}
            />

            <TextField
              fullWidth label="Mot de passe" required sx={{ mt: 2, mb: 3 }}
              type={showPassword ? 'text' : 'password'}
              value={formData.password} onChange={handleChange('password')}
              helperText="Minimum 6 caractères"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment>,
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
              fullWidth type="submit" variant="contained" size="large" disabled={loading}
              sx={{
                py: 1.5, fontSize: '16px', borderRadius: '12px',
                background: 'linear-gradient(135deg, #00a7b8 0%, #00d4c4 100%)'
              }}
            >
              {loading ? 'Inscription...' : 'Créer mon compte'}
            </Button>
          </form>

          <Typography textAlign="center" mt={3} color="textSecondary">
            Déjà un compte ?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Se connecter
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;
