/**
 * ============================================
 * Dashboard Admin
 * ============================================
 * 
 * Tableau de bord de l'administrateur avec:
 * - Vue d'ensemble (KPIs)
 * - Gestion des utilisateurs
 * - Gestion des médecins
 * - Gestion des rendez-vous
 * - Statistiques
 * - Journal d'activité
 */

import { useState, useEffect } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Button,
  Chip, IconButton, TextField, MenuItem, Dialog, DialogTitle,
  DialogContent, DialogActions, Alert, CircularProgress
} from '@mui/material';
import { Delete, Block, CheckCircle, Edit, PersonAdd, LockReset } from '@mui/icons-material';
import DashboardSidebar from '../components/common/DashboardSidebar';
import api from '../api/axios';
import toast from 'react-hot-toast';
import '../pages/Dashboard.css';

// Menu items pour la sidebar admin
const adminMenuItems = [
  { label: 'Vue d\'ensemble', icon: 'fa-solid fa-gauge-high', path: '/admin', exact: true },
  { label: 'Utilisateurs', icon: 'fa-solid fa-users', path: '/admin/users' },
  { label: 'Médecins', icon: 'fa-solid fa-user-doctor', path: '/admin/doctors' },
  { label: 'Rendez-vous', icon: 'fa-solid fa-calendar-check', path: '/admin/appointments' },
  { label: 'Journal d\'activité', icon: 'fa-solid fa-clipboard-list', path: '/admin/activity' }
];

/**
 * Layout principal du dashboard admin.
 * Affiche la sidebar + le contenu des sous-routes.
 */
const AdminDashboardPage = () => {
  return (
    <div className="dashboard-layout">
      <DashboardSidebar menuItems={adminMenuItems} title="Admin Dashboard" />
      <main className="dashboard-main">
        <Routes>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="activity" element={<AdminActivity />} />
        </Routes>
      </main>
    </div>
  );
};

// ============================================
// Sous-composant: Vue d'ensemble
// ============================================
const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/stats/overview');
        setStats(res.data);
      } catch (err) {
        toast.error('Erreur chargement statistiques');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;

  // Configuration des cartes KPI
  const kpiCards = [
    { title: 'Total Utilisateurs', value: stats?.totalUsers || 0, icon: 'fa-users', color: '#3b82f6', bg: '#dbeafe' },
    { title: 'Total Médecins', value: stats?.totalDoctors || 0, icon: 'fa-user-doctor', color: '#00a7b8', bg: '#b2ebf2' },
    { title: 'Total Patients', value: stats?.totalPatients || 0, icon: 'fa-hospital-user', color: '#8b5cf6', bg: '#ede9fe' },
    { title: 'RDV en attente', value: stats?.pendingAppointments || 0, icon: 'fa-clock', color: '#f59e0b', bg: '#fef3c7' },
    { title: 'Confirmés aujourd\'hui', value: stats?.confirmedToday || 0, icon: 'fa-calendar-check', color: '#10b981', bg: '#d1fae5' },
    { title: 'Revenus totaux', value: `${stats?.totalRevenue || 0} DT`, icon: 'fa-coins', color: '#ec4899', bg: '#fce7f3' }
  ];

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>
        Vue d'ensemble
      </Typography>

      <Grid container spacing={3}>
        {kpiCards.map((kpi, i) => (
          <Grid item xs={12} sm={6} md={4} key={i}>
            <Card className="kpi-card">
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  className="kpi-icon"
                  sx={{ background: kpi.bg, color: kpi.color }}
                >
                  <i className={`fa-solid ${kpi.icon}`}></i>
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">{kpi.title}</Typography>
                  <Typography variant="h4" fontWeight={700}>{kpi.value}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

// ============================================
// Sous-composant: Gestion des utilisateurs
// ============================================
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Dialogue de création d'utilisateur
  const [openDialog, setOpenDialog] = useState(false);
  const [specialities, setSpecialities] = useState([]);
  const [newUser, setNewUser] = useState({
    firstName: '', lastName: '', email: '', password: '', role: 'patient', phone: '', specialityId: '', governorate: '', consultationFee: ''
  });

  // Dialogue d'édition d'utilisateur
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editUser, setEditUser] = useState({
    _id: null, firstName: '', lastName: '', email: '', phone: ''
  });

  // Dialogue de réinitialisation MDP
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false);
  const [passwordResetData, setPasswordResetData] = useState({ userId: null, newPassword: '' });

  useEffect(() => { loadUsers(); }, [roleFilter]);

  useEffect(() => {
    const loadSpecialities = async () => {
      try {
        const res = await api.get('/specialities');
        setSpecialities(res.data || []);
      } catch (err) {
        console.error('Erreur specialités', err);
      }
    };
    loadSpecialities();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.set('role', roleFilter);
      if (searchTerm) params.set('search', searchTerm);
      params.set('limit', '50');
      const res = await api.get(`/users?${params.toString()}`);
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error('Erreur chargement utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  // Bloquer/débloquer un utilisateur
  const toggleBlock = async (id, currentlyBlocked) => {
    try {
      await api.put(`/users/${id}/block`, { isBlocked: !currentlyBlocked });
      toast.success(`Utilisateur ${currentlyBlocked ? 'débloqué' : 'bloqué'}`);
      loadUsers();
    } catch (err) {
      toast.error('Erreur');
    }
  };

  // Supprimer un utilisateur
  const deleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Utilisateur supprimé');
      loadUsers();
    } catch (err) {
      toast.error('Erreur suppression');
    }
  };

  // Créer un utilisateur
  const handleCreateUser = async () => {
    try {
      if (newUser.role === 'doctor') {
        await api.post('/doctors', {
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          password: newUser.password,
          phone: newUser.phone,
          specialityId: newUser.specialityId,
          governorate: newUser.governorate,
          consultationFee: newUser.consultationFee ? Number(newUser.consultationFee) : 0
        });
      } else {
        await api.post('/users', {
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          password: newUser.password,
          role: newUser.role,
          phone: newUser.phone
        });
      }
      toast.success('Utilisateur créé avec succès !');
      setOpenDialog(false);
      setNewUser({ firstName: '', lastName: '', email: '', password: '', role: 'patient', phone: '', specialityId: '', governorate: '', consultationFee: '' });
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur création');
    }
  };

  // Modifier un utilisateur
  const handleUpdateUser = async () => {
    try {
      await api.put(`/users/${editUser._id}`, {
        firstName: editUser.firstName,
        lastName: editUser.lastName,
        email: editUser.email,
        phone: editUser.phone
      });
      toast.success('Utilisateur modifié avec succès !');
      setOpenEditDialog(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur modification');
    }
  };

  // Réinitialiser le mot de passe
  const handleResetPassword = async () => {
    if (!passwordResetData.newPassword || passwordResetData.newPassword.length < 6) {
      return toast.error('Le mot de passe doit faire au moins 6 caractères');
    }
    try {
      await api.put(`/users/${passwordResetData.userId}/reset-password`, {
        newPassword: passwordResetData.newPassword
      });
      toast.success('Mot de passe réinitialisé');
      setOpenPasswordDialog(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur réinitialisation');
    }
  };

  return (
    <Box className="fade-in">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={700}>Gestion des Utilisateurs</Typography>
        <Button
          variant="contained" startIcon={<PersonAdd />}
          onClick={() => setOpenDialog(true)}
          sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}
        >
          Ajouter
        </Button>
      </Box>

      {/* Filtres */}
      <Box display="flex" gap={2} mb={3}>
        <TextField
          size="small" placeholder="Rechercher..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
          sx={{ minWidth: 250 }}
        />
        <TextField
          select size="small" value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          sx={{ minWidth: 150 }}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value=""><em>Tous les rôles</em></MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
          <MenuItem value="doctor">Médecin</MenuItem>
          <MenuItem value="patient">Patient</MenuItem>
        </TextField>
      </Box>

      {/* Tableau */}
      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Nom</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell><strong>Rôle</strong></TableCell>
              <TableCell><strong>Statut</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : users.map((u) => (
              <TableRow key={u._id} hover>
                <TableCell>{u.firstName} {u.lastName}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Chip label={u.role} size="small" color={u.role === 'admin' ? 'error' : u.role === 'doctor' ? 'primary' : 'default'} />
                </TableCell>
                <TableCell>
                  <Chip
                    label={u.isBlocked ? 'Bloqué' : 'Actif'}
                    size="small"
                    sx={{
                      background: u.isBlocked ? '#fee2e2' : '#d1fae5',
                      color: u.isBlocked ? '#dc2626' : '#059669'
                    }}
                  />
                </TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => { setEditUser({ _id: u._id, firstName: u.firstName, lastName: u.lastName, email: u.email, phone: u.phone || '' }); setOpenEditDialog(true); }} title="Modifier l'utilisateur">
                    <Edit color="primary" />
                  </IconButton>
                  <IconButton size="small" onClick={() => { setPasswordResetData({ userId: u._id, newPassword: '' }); setOpenPasswordDialog(true); }} title="Réinitialiser le mot de passe">
                    <LockReset color="info" />
                  </IconButton>
                  <IconButton size="small" onClick={() => toggleBlock(u._id, u.isBlocked)}
                    title={u.isBlocked ? 'Débloquer' : 'Bloquer'}>
                    {u.isBlocked ? <CheckCircle color="success" /> : <Block color="warning" />}
                  </IconButton>
                  <IconButton size="small" onClick={() => deleteUser(u._id)} title="Supprimer">
                    <Delete color="error" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialogue création utilisateur */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nouvel Utilisateur</DialogTitle>
        <DialogContent sx={{ pt: '10px !important' }}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={6}>
              <TextField fullWidth label="Prénom" size="small"
                value={newUser.firstName} onChange={(e) => setNewUser({...newUser, firstName: e.target.value})} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Nom" size="small"
                value={newUser.lastName} onChange={(e) => setNewUser({...newUser, lastName: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Email" type="email" size="small"
                value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Mot de passe" type="password" size="small"
                value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Téléphone" size="small"
                value={newUser.phone} onChange={(e) => setNewUser({...newUser, phone: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth select label="Rôle" size="small"
                value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})}>
                <MenuItem value="patient">Patient</MenuItem>
                <MenuItem value="doctor">Médecin</MenuItem>
                <MenuItem value="admin">Administrateur</MenuItem>
              </TextField>
            </Grid>
            {newUser.role === 'doctor' && (
              <>
                <Grid item xs={12}>
                  <TextField fullWidth select label="Spécialité" size="small"
                    value={newUser.specialityId} onChange={(e) => setNewUser({...newUser, specialityId: e.target.value})}>
                    {specialities.map((s) => (
                      <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth select label="Gouvernorat" size="small"
                    value={newUser.governorate} onChange={(e) => setNewUser({...newUser, governorate: e.target.value})}>
                    {['Ariana','Béja','Ben Arous','Bizerte','Gabès','Gafsa','Jendouba','Kairouan','Kasserine','Kébili','Le Kef','Mahdia','La Manouba','Médenine','Monastir','Nabeul','Sfax','Sidi Bouzid','Siliana','Sousse','Tataouine','Tozeur','Tunis','Zaghouan'].map((g) => (
                      <MenuItem key={g} value={g}>{g}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="Tarif consultation (DT)" type="number" size="small"
                    value={newUser.consultationFee} onChange={(e) => setNewUser({...newUser, consultationFee: e.target.value})}
                    InputProps={{ inputProps: { min: 0 } }} />
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleCreateUser}
            sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}>Créer</Button>
        </DialogActions>
      </Dialog>

      {/* Dialogue édition utilisateur */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Modifier l'utilisateur</DialogTitle>
        <DialogContent sx={{ pt: '10px !important' }}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={6}>
              <TextField fullWidth label="Prénom" size="small"
                value={editUser.firstName} onChange={(e) => setEditUser({...editUser, firstName: e.target.value})} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Nom" size="small"
                value={editUser.lastName} onChange={(e) => setEditUser({...editUser, lastName: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Email" type="email" size="small"
                value={editUser.email} onChange={(e) => setEditUser({...editUser, email: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Téléphone" size="small"
                value={editUser.phone} onChange={(e) => setEditUser({...editUser, phone: e.target.value})} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleUpdateUser}
            sx={{ background: 'linear-gradient(135deg, #00a7b8, #00d4c4)' }}>Enregistrer</Button>
        </DialogActions>
      </Dialog>

      {/* Dialogue de réinitialisation MDP */}
      <Dialog open={openPasswordDialog} onClose={() => setOpenPasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Réinitialiser le mot de passe</DialogTitle>
        <DialogContent sx={{ pt: '10px !important' }}>
          <TextField
            fullWidth label="Nouveau mot de passe (min 6 caractères)" type="password" size="small"
            value={passwordResetData.newPassword}
            onChange={(e) => setPasswordResetData({ ...passwordResetData, newPassword: e.target.value })}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPasswordDialog(false)}>Annuler</Button>
          <Button variant="contained" color="error" onClick={handleResetPassword}>
            Réinitialiser
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ============================================
// Sous-composant: Gestion des médecins (Admin)
// ============================================
const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDoctors(); }, []);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctors/list/all');
      setDoctors(res.data.doctors || []);
    } catch (err) {
      toast.error('Erreur chargement médecins');
    } finally {
      setLoading(false);
    }
  };

  const toggleValidation = async (id, isValidated) => {
    try {
      await api.put(`/doctors/${id}/validate`, { isValidated: !isValidated });
      toast.success(`Profil ${!isValidated ? 'validé' : 'invalidé'}`);
      loadDoctors();
    } catch (err) { toast.error('Erreur'); }
  };

  const deleteDoctor = async (id) => {
    if (!window.confirm('Supprimer ce médecin ?')) return;
    try {
      await api.delete(`/doctors/${id}`);
      toast.success('Médecin supprimé');
      loadDoctors();
    } catch (err) { toast.error('Erreur suppression'); }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Gestion des Médecins</Typography>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Médecin</strong></TableCell>
              <TableCell><strong>Spécialité</strong></TableCell>
              <TableCell><strong>Validé</strong></TableCell>
              <TableCell><strong>Disponible</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : doctors.map((d) => (
              <TableRow key={d._id} hover>
                <TableCell>Dr. {d.userId?.firstName} {d.userId?.lastName}</TableCell>
                <TableCell>{d.specialityId?.name || '-'}</TableCell>
                <TableCell>
                  <Chip label={d.isValidated ? 'Validé' : 'En attente'} size="small"
                    sx={{ background: d.isValidated ? '#d1fae5' : '#fef3c7', color: d.isValidated ? '#059669' : '#d97706' }} />
                </TableCell>
                <TableCell>
                  <Chip label={d.isAvailable ? 'Oui' : 'Non'} size="small"
                    sx={{ background: d.isAvailable ? '#dbeafe' : '#fee2e2', color: d.isAvailable ? '#2563eb' : '#dc2626' }} />
                </TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => toggleValidation(d._id, d.isValidated)}
                    title={d.isValidated ? 'Invalider' : 'Valider'}>
                    <CheckCircle color={d.isValidated ? 'success' : 'action'} />
                  </IconButton>
                  <IconButton size="small" onClick={() => deleteDoctor(d._id)}><Delete color="error" /></IconButton>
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
// Sous-composant: Rendez-vous en attente
// ============================================
const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAppointments(); }, []);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments/pending');
      setAppointments(res.data || []);
    } catch (err) { toast.error('Erreur'); }
    finally { setLoading(false); }
  };

  const handleAction = async (id, action) => {
    try {
      await api.put(`/appointments/${id}/${action}`);
      toast.success(`Rendez-vous ${action === 'confirm' ? 'confirmé' : 'refusé'}`);
      loadAppointments();
    } catch (err) { toast.error('Erreur'); }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>
        Rendez-vous en attente ({appointments.length})
      </Typography>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>Médecin</strong></TableCell>
              <TableCell><strong>Spécialité</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Heure</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : appointments.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">Aucun rendez-vous en attente</TableCell></TableRow>
            ) : appointments.map((rdv) => (
              <TableRow key={rdv._id} hover>
                <TableCell>{rdv.patientId?.firstName} {rdv.patientId?.lastName}</TableCell>
                <TableCell>Dr. {rdv.doctorId?.userId?.firstName} {rdv.doctorId?.userId?.lastName}</TableCell>
                <TableCell>{rdv.doctorId?.specialityId?.name || '-'}</TableCell>
                <TableCell>{new Date(rdv.date).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell>{rdv.startTime}</TableCell>
                <TableCell>
                  <Button size="small" color="success" onClick={() => handleAction(rdv._id, 'confirm')}>
                    Accepter
                  </Button>
                  <Button size="small" color="error" onClick={() => handleAction(rdv._id, 'reject')}>
                    Refuser
                  </Button>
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
// Sous-composant: Journal d'activité
// ============================================
const AdminActivity = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/stats/activity');
        setLogs(res.data.logs || []);
      } catch (err) { toast.error('Erreur'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <Box className="fade-in">
      <Typography variant="h4" fontWeight={700} mb={3}>Journal d'activité</Typography>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Utilisateur</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
              <TableCell><strong>Détails</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center"><CircularProgress size={30} /></TableCell></TableRow>
            ) : logs.map((log) => (
              <TableRow key={log._id} hover>
                <TableCell>{new Date(log.createdAt).toLocaleString('fr-FR')}</TableCell>
                <TableCell>{log.userId?.firstName} {log.userId?.lastName}</TableCell>
                <TableCell><Chip label={log.action} size="small" variant="outlined" /></TableCell>
                <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {log.details}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AdminDashboardPage;
