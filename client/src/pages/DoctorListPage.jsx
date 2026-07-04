/**
 * ============================================
 * Page Liste des Médecins (DoctorListPage)
 * ============================================
 * 
 * Affiche la liste des médecins avec:
 * - Recherche par nom
 * - Filtre par spécialité
 * - Cards avec photo, nom, spécialité, note
 * - Bouton "Prendre rendez-vous"
 * 
 * Accessible aux visiteurs et patients.
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Button, TextField,
  MenuItem, Avatar, Chip, Rating, InputAdornment, CircularProgress
} from '@mui/material';
import { Search, LocationOn } from '@mui/icons-material';
import api from '../api/axios';
import './DoctorListPage.css';

const DoctorListPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // État des données
  const [doctors, setDoctors] = useState([]);
  const [specialities, setSpecialities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtres
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedSpeciality, setSelectedSpeciality] = useState(searchParams.get('speciality') || '');

  // Charger les données au montage
  useEffect(() => {
    loadSpecialities();
    loadDoctors();
  }, []);

  // Recharger quand les filtres changent
  useEffect(() => {
    loadDoctors();
  }, [selectedSpeciality]);

  const loadSpecialities = async () => {
    try {
      const res = await api.get('/specialities');
      setSpecialities(res.data);
    } catch (err) {
      console.error('Erreur chargement spécialités:', err);
    }
  };

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedSpeciality) params.set('speciality', selectedSpeciality);
      if (search) params.set('search', search);

      const res = await api.get(`/doctors?${params.toString()}`);
      setDoctors(res.data.doctors || []);
    } catch (err) {
      console.error('Erreur chargement médecins:', err);
    } finally {
      setLoading(false);
    }
  };

  // Trouver le nom de la spécialité sélectionnée
  const getSpecialityName = () => {
    if (!selectedSpeciality) return 'Tous les médecins';
    const spec = specialities.find(s => s._id === selectedSpeciality);
    return spec ? `Médecins en ${spec.name}` : 'Médecins';
  };

  return (
    <Box className="doctor-list-page">
        {/* En-tête avec filtres */}
        <Box className="doctor-list-header">
          <Button 
            onClick={() => navigate('/')} 
            sx={{ mb: 3, color: 'var(--text-secondary)', alignSelf: 'flex-start' }}
            startIcon={<i className="fa-solid fa-arrow-left"></i>}
          >
            Retour à l'accueil
          </Button>
          
          <Typography variant="h4" fontWeight={700} mb={1}>
            {getSpecialityName()}
          </Typography>
          <Typography color="textSecondary" mb={3}>
            Trouvez et réservez avec les meilleurs médecins
          </Typography>

          <Box className="doctor-filters">
            <TextField
              placeholder="Rechercher par nom..."
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadDoctors()}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search /></InputAdornment>
              }}
              sx={{ flex: 1, maxWidth: 400 }}
            />

            <TextField
              select
              size="small"
              value={selectedSpeciality}
              onChange={(e) => setSelectedSpeciality(e.target.value)}
              sx={{ minWidth: 200 }}
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value="">
                <em>Toutes les spécialités</em>
              </MenuItem>
              {specialities.map((s) => (
                <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
              ))}
            </TextField>

            <Button
              variant="contained"
              onClick={loadDoctors}
              sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}
            >
              Rechercher
            </Button>
          </Box>
        </Box>

        {/* Liste des médecins */}
        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress sx={{ color: 'var(--primary)' }} />
          </Box>
        ) : doctors.length === 0 ? (
          <Box textAlign="center" py={8}>
            <i className="fa-solid fa-user-doctor" style={{ fontSize: 60, color: '#ccc', marginBottom: 20 }}></i>
            <Typography variant="h6" color="textSecondary">
              Aucun médecin trouvé
            </Typography>
            <Typography color="textSecondary">
              Essayez de modifier vos critères de recherche
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {doctors.map((doc) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={doc._id}>
                <Card className="doctor-card fade-in">
                  {/* Badge disponibilité */}
                  <Chip
                    label={doc.isAvailable ? 'Disponible' : 'Indisponible'}
                    size="small"
                    className={`availability-badge ${doc.isAvailable ? 'available' : 'unavailable'}`}
                  />

                  {/* Photo du médecin */}
                  <Avatar
                    className="doctor-avatar"
                  >
                    {doc.userId?.firstName?.[0]}{doc.userId?.lastName?.[0]}
                  </Avatar>

                  <CardContent sx={{ textAlign: 'center', pt: 1 }}>
                    {/* Nom du médecin */}
                    <Typography variant="h6" fontWeight={600}>
                      Dr. {doc.userId?.firstName} {doc.userId?.lastName}
                    </Typography>

                    {/* Spécialité */}
                    <Typography
                      variant="body2"
                      color="primary"
                      fontWeight={500}
                      mb={1}
                    >
                      {doc.specialityId?.name || 'Spécialité'}
                    </Typography>

                    {/* Note */}
                    <Box display="flex" justifyContent="center" alignItems="center" gap={0.5} mb={1}>
                      <Rating value={doc.rating || 5} readOnly size="small" precision={0.1} />
                      <Typography variant="body2" color="textSecondary">
                        ({doc.rating || 5}/5)
                      </Typography>
                    </Box>

                    {/* Localisation */}
                    {doc.governorate && (
                      <Typography variant="body2" color="textSecondary" mb={2}>
                        <LocationOn fontSize="small" sx={{ verticalAlign: 'middle', fontSize: 16 }} />
                        {doc.governorate}
                      </Typography>
                    )}

                    {/* Tarif */}
                    {doc.consultationFee > 0 && (
                      <Typography variant="body2" fontWeight={600} color="primary" mb={2}>
                        {doc.consultationFee} DT / consultation
                      </Typography>
                    )}

                    {/* Bouton rendez-vous */}
                    <Button
                      fullWidth
                      variant="contained"
                      size="small"
                      onClick={() => navigate(`/patient/book?doctor=${doc._id}`)}
                      disabled={!doc.isAvailable}
                      sx={{
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #00a7b8, #00d4c4)',
                        fontSize: '13px'
                      }}
                    >
                      <i className="fa-regular fa-clock" style={{ marginRight: 8 }}></i>
                      Prendre rendez-vous
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
  );
};

export default DoctorListPage;
