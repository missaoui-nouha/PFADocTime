/**
 * Routes des dossiers médicaux
 * Préfixe: /api/medical-records
 */
const router = require('express').Router();
const controller = require('../controllers/medicalRecord.controller');
const auth = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');
const { validateMedicalRecord } = require('../middleware/validate.middleware');

// --- Médecin ---
router.post('/', auth, authorize('doctor'), validateMedicalRecord, controller.create);            // Ajouter rapport
router.get('/patient/:patientId', auth, authorize('doctor'), controller.getByPatient);  // Historique patient

// --- Patient ---
router.get('/my', auth, authorize('patient'), controller.getMyRecords);   // Mes dossiers

// --- Médecin ou Patient ---
router.get('/:id', auth, authorize('doctor', 'patient'), controller.getById);  // Détails d'un dossier

module.exports = router;
