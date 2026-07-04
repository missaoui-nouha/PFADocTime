/**
 * ============================================
 * Dashboard Médecin
 * ============================================
 * 
 * Tableau de bord du médecin avec:
 * - Planning des rendez-vous
 * - Gestion des disponibilités
 * - Vue des dossiers patients
 * - Ajout de rapports médicaux
 * - Gestion du profil
 */

import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Button,
  Chip, TextField, MenuItem, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress, Avatar
} from '@mui/material';
import DashboardSidebar from '../components/common/DashboardSidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

// Menu sidebar du médecin
const doctorMenuItems = [
  { label: 'Mon Planning', icon: 'fa-solid fa-calendar-days', path: '/doctor', exact: true },
  { label: 'Disponibilités', icon: 'fa-solid fa-clock', path: '/doctor/availability' },
  { label: 'Dossiers Patients', icon: 'fa-solid fa-folder-open', path: '/doctor/records' },
  { label: 'Mon Profil', icon: 'fa-solid fa-user-pen', path: '/doctor/profile' }
];

const DoctorDashboardPage = () => {
  return (
    <div className="dashboard-layout">
      <DashboardSidebar menuItems={doctorMenuItems} title="Espace Médecin" />
      <main className="dashboard-main">
        <Routes>
          <Route index element={<DoctorSchedule />} />
          <Route path="availability" element={<DoctorAvailability />} />
          <Route path="records" element={<DoctorRecords />} />
          <Route path="profile" element={<DoctorProfile />} />
        </Routes>
      </main>
    </div>
  );
};

// ============================================
// Planning du médecin
// ============================================
const DoctorSchedule = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { loadAppointments(); }, [statusFilter]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const res = await api.get(`/appointments/doctor${params}`);
      setAppointments(res.data || []);
    } catch (err) { toast.error('Erreur chargement planning'); }
    finally { setLoading(false); }
  };

  // Confirmer un rendez-vous en attente
  const handleConfirm = async (id) => {
    try {
      await api.put(`/appointments/${id}/confirm`);
      toast.success('Rendez-vous confirmé');
      loadAppointments();
    } catch (err) { toast.error('Erreur'); }
  };

  // Marquer un rendez-vous comme terminé
  const handleComplete = async (id) => {
    try {
      await api.put(`/appointments/${id}/complete`);
      toast.success('Rendez-vous marqué comme terminé');
      loadAppointments();
    } catch (err) { toast.error('Erreur'); }
  };

  // Couleur du badge de statut
  const statusColor = {
    pending: { bg: '#fef3c7', color: '#d97706' },
    confirmed: { bg: '#d1fae5', color: '#059669' },
    completed: { bg: '#dbeafe', color: '#2563eb' },
    cancelled: { bg: '#fee2e2', color: '#dc2626' },
    rejected: { bg: '#fce7f3', color: '#be185d' }
  };

  // Labels français pour les statuts
  const statusLabel = {
    pending: 'En attente', confirmed: 'Confirmé', completed: 'Terminé',
    cancelled: 'Annulé', rejected: 'Refusé'
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Mon Planning</Typography>

      {/* Filtre par statut */}
      <Box mb={3}>
        <TextField select size="small" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ minWidth: 200 }}>
          <MenuItem value="">Tous les status</MenuItem>
          <MenuItem value="pending">En attente</MenuItem>
          <MenuItem value="confirmed">Confirmés</MenuItem>
          <MenuItem value="completed">Terminés</MenuItem>
        </TextField>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>Téléphone</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Heure</strong></TableCell>
              <TableCell><strong>Statut</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : appointments.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">Aucun rendez-vous</TableCell></TableRow>
            ) : appointments.map((rdv) => (
              <TableRow key={rdv._id} hover>
                <TableCell>{rdv.patientId?.firstName} {rdv.patientId?.lastName}</TableCell>
                <TableCell>{rdv.patientId?.phone || '-'}</TableCell>
                <TableCell>{new Date(rdv.date).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell>{rdv.startTime}</TableCell>
                <TableCell>
                  <Chip label={statusLabel[rdv.status]} size="small"
                    sx={statusColor[rdv.status]} />
                </TableCell>
                <TableCell>
                  {rdv.status === 'pending' && (
                    <Button size="small" color="success" onClick={() => handleConfirm(rdv._id)}>Confirmer</Button>
                  )}
                  {rdv.status === 'confirmed' && (
                    <Button size="small" color="primary" onClick={() => handleComplete(rdv._id)}>Terminer</Button>
                  )}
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
// Gestion des disponibilités
// ============================================
const DoctorAvailability = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [newSlot, setNewSlot] = useState({ dayOfWeek: 1, startTime: '08:00', endTime: '12:00', slotDuration: 30, label: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

  useEffect(() => { loadSlots(); }, []);

  const loadSlots = async () => {
    try {
      const res = await api.get('/availability/my');
      setSlots(res.data || []);
    } catch (err) { toast.error('Erreur'); }
    finally { setLoading(false); }
  };

  const addSlot = async () => {
    try {
      if (isEditing) {
        await api.put(`/availability/${editId}`, newSlot);
        toast.success('Créneau modifié');
      } else {
        await api.post('/availability', newSlot);
        toast.success('Créneau ajouté');
      }
      setOpenDialog(false);
      loadSlots();
    } catch (err) { toast.error('Erreur'); }
  };

  const openAdd = () => {
    setIsEditing(false);
    setEditId(null);
    setNewSlot({ dayOfWeek: 1, startTime: '08:00', endTime: '12:00', slotDuration: 30, label: '' });
    setOpenDialog(true);
  };

  const openEdit = (slot) => {
    setIsEditing(true);
    setEditId(slot._id);
    setNewSlot({ dayOfWeek: slot.dayOfWeek, startTime: slot.startTime, endTime: slot.endTime, slotDuration: slot.slotDuration, label: slot.label || '' });
    setOpenDialog(true);
  };

  const deleteSlot = async (id) => {
    if (!window.confirm('Supprimer ce créneau ?')) return;
    try {
      await api.delete(`/availability/${id}`);
      toast.success('Créneau supprimé');
      loadSlots();
    } catch (err) { toast.error('Erreur'); }
  };

  return (
    <Box className="fade-in">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={700}>Mes Disponibilités</Typography>
        <Button variant="contained" onClick={openAdd}
          sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}>
          <i className="fa-solid fa-plus" style={{ marginRight: 8 }}></i> Ajouter
        </Button>
      </Box>

      <Grid container spacing={2}>
        {loading ? <CircularProgress /> : slots.map((slot) => (
          <Grid item xs={12} sm={6} md={4} key={slot._id}>
            <Card sx={{ borderRadius: '12px' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600}>
                  {dayNames[slot.dayOfWeek]}
                  {slot.label && <span style={{ marginLeft: 8, fontStyle: 'italic', color: '#00a7b8', fontSize: '0.9rem' }}>({slot.label})</span>}
                </Typography>
                <Typography color="textSecondary">
                  {slot.startTime} — {slot.endTime}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Créneaux de {slot.slotDuration} min
                </Typography>
                <Box mt={1}>
                  <Chip label={slot.isActive ? 'Actif' : 'Inactif'} size="small"
                    sx={{ background: slot.isActive ? '#d1fae5' : '#fee2e2', color: slot.isActive ? '#059669' : '#dc2626' }} />
                </Box>
                <Box mt={2} display="flex" gap={1}>
                  <Button size="small" variant="outlined" color="primary" onClick={() => openEdit(slot)}>
                    Modifier
                  </Button>
                  <Button size="small" color="error" onClick={() => deleteSlot(slot._id)}>
                    Supprimer
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Dialogue ajout/modif créneau */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? 'Modifier Créneau' : 'Nouveau créneau'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Label personnalisé (Ex: Visite à domicile)" size="small"
                value={newSlot.label || ''} onChange={(e) => setNewSlot({...newSlot, label: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth select label="Jour" size="small"
                value={newSlot.dayOfWeek} onChange={(e) => setNewSlot({...newSlot, dayOfWeek: Number(e.target.value)})}>
                {dayNames.map((d, i) => <MenuItem key={i} value={i}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Heure début" type="time" size="small" InputLabelProps={{ shrink: true }}
                value={newSlot.startTime} onChange={(e) => setNewSlot({...newSlot, startTime: e.target.value})} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Heure fin" type="time" size="small" InputLabelProps={{ shrink: true }}
                value={newSlot.endTime} onChange={(e) => setNewSlot({...newSlot, endTime: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Durée créneau (min)" type="number" size="small"
                value={newSlot.slotDuration} onChange={(e) => setNewSlot({...newSlot, slotDuration: Number(e.target.value)})} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
          <Button variant="contained" onClick={addSlot}
            sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}>Ajouter</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ============================================
// Dossiers patients (vue médecin)
// ============================================
const DoctorRecords = () => {
  // Les dossiers sont accessibles via les rendez-vous terminés
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [recordForm, setRecordForm] = useState({ diagnosis: '', prescription: '', notes: '' });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/appointments/doctor?status=completed');
        setAppointments(res.data || []);
      } catch (err) { toast.error('Erreur'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Ouvrir le dialogue de rapport
  const openRecordDialog = (apt) => {
    setSelectedAppointment(apt);
    setRecordForm({ diagnosis: '', prescription: '', notes: '' });
    setOpenDialog(true);
  };

  // Soumettre le rapport
  const submitRecord = async () => {
    try {
      await api.post('/medical-records', {
        appointmentId: selectedAppointment._id,
        patientId: selectedAppointment.patientId._id,
        ...recordForm
      });
      toast.success('Rapport médical créé');
      setOpenDialog(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Dossiers Patients</Typography>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>Téléphone</strong></TableCell>
              <TableCell><strong>Date consultation</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : appointments.map((apt) => (
              <TableRow key={apt._id} hover>
                <TableCell>{apt.patientId?.firstName} {apt.patientId?.lastName}</TableCell>
                <TableCell>{apt.patientId?.phone || '-'}</TableCell>
                <TableCell>{new Date(apt.date).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell>
                  <Button size="small" onClick={() => openRecordDialog(apt)}
                    sx={{ color: 'var(--primary)' }}>
                    <i className="fa-solid fa-file-medical" style={{ marginRight: 6 }}></i>
                    Ajouter rapport
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialogue rapport médical */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Rapport médical — {selectedAppointment?.patientId?.firstName} {selectedAppointment?.patientId?.lastName}
        </DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Diagnostic" multiline rows={3} sx={{ mt: 2, mb: 2 }}
            value={recordForm.diagnosis} onChange={(e) => setRecordForm({...recordForm, diagnosis: e.target.value})} />
          <TextField fullWidth label="Ordonnance / Prescription" multiline rows={3} sx={{ mb: 2 }}
            value={recordForm.prescription} onChange={(e) => setRecordForm({...recordForm, prescription: e.target.value})} />
          <TextField fullWidth label="Notes" multiline rows={2}
            value={recordForm.notes} onChange={(e) => setRecordForm({...recordForm, notes: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
          <Button variant="contained" onClick={submitRecord} disabled={!recordForm.diagnosis}
            sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}>Enregistrer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ============================================
// Profil du médecin
// ============================================
const DoctorProfile = () => {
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
        {/* Informations personnelles */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>Informations personnelles</Typography>
              
              <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
                  <Avatar 
                    sx={{ width: 100, height: 100, fontSize: 40, bgcolor: '#00a7b8' }}
                  >
                    {form.firstName?.[0]}{form.lastName?.[0]}
                  </Avatar>
              </Box>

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

        {/* Changer mot de passe */}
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

export default DoctorDashboardPage;
