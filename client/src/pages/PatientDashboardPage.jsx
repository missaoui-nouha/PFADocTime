/**
 * ============================================
 * Dashboard Patient
 * ============================================
 * 
 * Tableau de bord du patient avec:
 * - Mes rendez-vous (vue + annulation)
 * - Prise de rendez-vous
 * - Mes paiements
 * - Dossiers médicaux
 * - Mon profil
 */

import { useState, useEffect } from 'react';
import { Routes, Route, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Button,
  Chip, TextField, MenuItem, Avatar, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Radio, RadioGroup,
  FormControlLabel, FormControl, FormLabel
} from '@mui/material';
import DashboardSidebar from '../components/common/DashboardSidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

// Menu sidebar du patient
const patientMenuItems = [
  { label: 'Mes Rendez-vous', icon: 'fa-solid fa-calendar-check', path: '/patient', exact: true },
  { label: 'Prendre RDV', icon: 'fa-solid fa-calendar-plus', path: '/patient/book' },
  { label: 'Mes Paiements', icon: 'fa-solid fa-credit-card', path: '/patient/payments' },
  { label: 'Dossiers Médicaux', icon: 'fa-solid fa-file-medical', path: '/patient/records' },
  { label: 'Mon Profil', icon: 'fa-solid fa-user-pen', path: '/patient/profile' }
];

const PatientDashboardPage = () => {
  return (
    <div className="dashboard-layout">
      <DashboardSidebar menuItems={patientMenuItems} title="Espace Patient" />
      <main className="dashboard-main">
        <Routes>
          <Route index element={<MyAppointments />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="payments" element={<MyPayments />} />
          <Route path="records" element={<MyRecords />} />
          <Route path="profile" element={<PatientProfile />} />
        </Routes>
      </main>
    </div>
  );
};

// ============================================
// Mes rendez-vous
// ============================================
const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAppointments(); }, []);

  const loadAppointments = async () => {
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data || []);
    } catch (err) { toast.error('Erreur'); }
    finally { setLoading(false); }
  };

  const cancelAppointment = async (id) => {
    if (!window.confirm('Annuler ce rendez-vous ?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast.success('Rendez-vous annulé');
      loadAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const statusLabel = {
    pending: 'En attente', confirmed: 'Confirmé', completed: 'Terminé',
    cancelled: 'Annulé', rejected: 'Refusé'
  };
  const statusColor = {
    pending: { bg: '#fef3c7', color: '#d97706' },
    confirmed: { bg: '#d1fae5', color: '#059669' },
    completed: { bg: '#dbeafe', color: '#2563eb' },
    cancelled: { bg: '#fee2e2', color: '#dc2626' },
    rejected: { bg: '#fce7f3', color: '#be185d' }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Mes Rendez-vous</Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
      ) : appointments.length === 0 ? (
        <Card sx={{ textAlign: 'center', py: 6, borderRadius: '16px' }}>
          <i className="fa-solid fa-calendar-xmark" style={{ fontSize: 50, color: '#ccc', marginBottom: 15 }}></i>
          <Typography variant="h6" color="textSecondary">Aucun rendez-vous</Typography>
          <Button variant="contained" sx={{ mt: 2, background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}
            onClick={() => window.location.href = '/patient/book'}>
            Prendre un rendez-vous
          </Button>
        </Card>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Médecin</strong></TableCell>
                <TableCell><strong>Spécialité</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Heure</strong></TableCell>
                <TableCell><strong>Statut</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appointments.map((apt) => (
                <TableRow key={apt._id} hover>
                  <TableCell>
                    Dr. {apt.doctorId?.userId?.firstName} {apt.doctorId?.userId?.lastName}
                  </TableCell>
                  <TableCell>{apt.doctorId?.specialityId?.name || '-'}</TableCell>
                  <TableCell>{new Date(apt.date).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell>{apt.startTime}</TableCell>
                  <TableCell>
                    <Chip label={statusLabel[apt.status]} size="small" sx={statusColor[apt.status]} />
                  </TableCell>
                  <TableCell>
                    {['pending', 'confirmed'].includes(apt.status) && (
                      <Button size="small" color="error" onClick={() => cancelAppointment(apt._id)}>
                        Annuler
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

// ============================================
// Prise de rendez-vous
// ============================================
const BookAppointment = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [specialities, setSpecialities] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(searchParams.get('doctor') || '');
  const [selectedSpeciality, setSelectedSpeciality] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);

  // Charger les données
  useEffect(() => {
    const load = async () => {
      try {
        const [docRes, specRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/specialities')
        ]);
        setDoctors(docRes.data.doctors || []);
        setSpecialities(specRes.data || []);
      } catch (err) { console.error(err); }
    };
    load();
  }, []);

  // Filtrer les médecins par spécialité
  const filteredDoctors = selectedSpeciality
    ? doctors.filter(d => d.specialityId?._id === selectedSpeciality)
    : doctors;

  // Créneaux horaires disponibles
  const timeSlots = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

  // Soumettre le rendez-vous
  const handleSubmit = async () => {
    if (!selectedDoctor || !date || !time) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      // 1. Créer le rendez-vous
      const aptRes = await api.post('/appointments', {
        doctorId: selectedDoctor,
        date,
        startTime: time,
        notes
      });

      // 2. Créer le paiement
      const doctor = doctors.find(d => d._id === selectedDoctor);
      const fee = doctor?.consultationFee || 50;
      await api.post('/payments', {
        appointmentId: aptRes.data.appointment._id,
        amount: fee,
        method: paymentMethod
      });

      toast.success('Rendez-vous créé avec succès !');
      navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Prendre un Rendez-vous</Typography>

      <Card sx={{ borderRadius: '16px', p: 3 }}>
        <Grid container spacing={3}>
          {/* Spécialité */}
          <Grid item xs={12} md={6}>
            <TextField fullWidth select label="Spécialité" value={selectedSpeciality}
              onChange={(e) => { setSelectedSpeciality(e.target.value); setSelectedDoctor(''); }}>
              <MenuItem value="">Toutes les spécialités</MenuItem>
              {specialities.map(s => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
            </TextField>
          </Grid>

          {/* Médecin */}
          <Grid item xs={12} md={6}>
            <TextField fullWidth select label="Choisir un médecin *" value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}>
              <MenuItem value="">Sélectionner un médecin</MenuItem>
              {filteredDoctors.map(d => (
                <MenuItem key={d._id} value={d._id}>
                  Dr. {d.userId?.firstName} {d.userId?.lastName}
                  {d.consultationFee ? ` — ${d.consultationFee} DT` : ''}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Date */}
          <Grid item xs={12} md={6}>
            <TextField fullWidth type="date" label="Date *" InputLabelProps={{ shrink: true }}
              value={date} onChange={(e) => setDate(e.target.value)}
              inputProps={{ min: new Date().toISOString().split('T')[0] }} />
          </Grid>

          {/* Heure */}
          <Grid item xs={12} md={6}>
            <TextField fullWidth select label="Heure *" value={time}
              onChange={(e) => setTime(e.target.value)}>
              <MenuItem value="">Choisir l'heure</MenuItem>
              {timeSlots.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>

          {/* Notes */}
          <Grid item xs={12}>
            <TextField fullWidth label="Notes (optionnel)" multiline rows={2}
              value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Décrivez la raison de votre visite..." />
          </Grid>

          {/* Méthode de paiement */}
          <Grid item xs={12}>
            <FormControl>
              <FormLabel>Méthode de paiement</FormLabel>
              <RadioGroup row value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <FormControlLabel value="cash" control={<Radio />}
                  label={<span><i className="fa-solid fa-money-bill-wave" style={{ marginRight: 6 }}></i>Sur place (espèces)</span>} />
                <FormControlLabel value="online" control={<Radio />}
                  label={<span><i className="fa-solid fa-credit-card" style={{ marginRight: 6 }}></i>En ligne (carte)</span>} />
              </RadioGroup>
            </FormControl>
          </Grid>

          {/* Bouton de soumission */}
          <Grid item xs={12}>
            <Button variant="contained" size="large" onClick={handleSubmit} disabled={loading}
              sx={{ py: 1.5, px: 4, background: 'linear-gradient(135deg, #00a7b8, #00d4c4)', borderRadius: '12px' }}>
              {loading ? 'Envoi en cours...' : 'Confirmer le rendez-vous'}
            </Button>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};

// ============================================
// Mes paiements
// ============================================
const MyPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/payments/my');
        setPayments(res.data || []);
      } catch (err) { toast.error('Erreur'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Mes Paiements</Typography>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Montant</strong></TableCell>
              <TableCell><strong>Méthode</strong></TableCell>
              <TableCell><strong>Statut</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : payments.length === 0 ? (
              <TableRow><TableCell colSpan={4} align="center">Aucun paiement</TableCell></TableRow>
            ) : payments.map((pay) => (
              <TableRow key={pay._id} hover>
                <TableCell>{new Date(pay.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell><strong>{pay.amount} DT</strong></TableCell>
                <TableCell>
                  <Chip label={pay.method === 'online' ? 'En ligne' : 'Espèces'} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Chip label={pay.status === 'completed' ? 'Payé' : pay.status === 'pending' ? 'En attente' : 'Remboursé'} size="small"
                    sx={{
                      background: pay.status === 'completed' ? '#d1fae5' : pay.status === 'pending' ? '#fef3c7' : '#dbeafe',
                      color: pay.status === 'completed' ? '#059669' : pay.status === 'pending' ? '#d97706' : '#2563eb'
                    }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

// ============================================
// Mes dossiers médicaux
// ============================================
const MyRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/medical-records/my');
        setRecords(res.data || []);
      } catch (err) { toast.error('Erreur'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Mes Dossiers Médicaux</Typography>

      {loading ? <CircularProgress /> : records.length === 0 ? (
        <Card sx={{ textAlign: 'center', py: 6, borderRadius: '16px' }}>
          <Typography variant="h6" color="textSecondary">Aucun dossier médical</Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {records.map(record => (
            <Grid item xs={12} md={6} key={record._id}>
              <Card sx={{ borderRadius: '16px' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} color="primary">
                    Dr. {record.doctorId?.userId?.firstName} {record.doctorId?.userId?.lastName}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" mb={2}>
                    {record.doctorId?.specialityId?.name} —{' '}
                    {new Date(record.createdAt).toLocaleDateString('fr-FR')}
                  </Typography>
                  <Typography fontWeight={600} mb={0.5}>Diagnostic:</Typography>
                  <Typography variant="body2" mb={2}>{record.diagnosis}</Typography>
                  {record.prescription && (
                    <>
                      <Typography fontWeight={600} mb={0.5}>Ordonnance:</Typography>
                      <Typography variant="body2" mb={2}>{record.prescription}</Typography>
                    </>
                  )}
                  {record.notes && (
                    <>
                      <Typography fontWeight={600} mb={0.5}>Notes:</Typography>
                      <Typography variant="body2">{record.notes}</Typography>
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

// ============================================
// Profil patient (réutilise la même logique que DoctorProfile)
// ============================================
const PatientProfile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.firstName || '', lastName: user?.lastName || '', phone: user?.phone || ''
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });

  const updateProfile = async () => {
    try {
      const res = await api.put('/auth/profile', form);
      updateUser(res.data.user);
      toast.success('Profil mis à jour');
    } catch (err) { toast.error('Erreur'); }
  };

  const changePassword = async () => {
    try {
      await api.put('/auth/change-password', passwordForm);
      toast.success('Mot de passe changé');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Mon Profil</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>Informations personnelles</Typography>
              <TextField fullWidth label="Prénom" size="small" sx={{ mb: 2 }}
                value={form.firstName} onChange={(e) => setForm({...form, firstName: e.target.value})} />
              <TextField fullWidth label="Nom" size="small" sx={{ mb: 2 }}
                value={form.lastName} onChange={(e) => setForm({...form, lastName: e.target.value})} />
              <TextField fullWidth label="Téléphone" size="small" sx={{ mb: 2 }}
                value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
              <Button variant="contained" onClick={updateProfile}
                sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}>Enregistrer</Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>Changer le mot de passe</Typography>
              <TextField fullWidth label="Mot de passe actuel" type="password" size="small" sx={{ mb: 2 }}
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})} />
              <TextField fullWidth label="Nouveau mot de passe" type="password" size="small" sx={{ mb: 2 }}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} />
              <Button variant="outlined" onClick={changePassword}>Changer</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PatientDashboardPage;
