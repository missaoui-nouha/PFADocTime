/**
 * ============================================
 * Contrôleur MedicalRecord (Dossier médical)
 * ============================================
 * 
 * Gère les rapports médicaux créés par les médecins
 * après les consultations.
 * 
 * Accès:
 * - Médecin: créer, voir les dossiers de ses patients
 * - Patient: voir ses propres dossiers
 */

const MedicalRecord = require('../models/MedicalRecord');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

/**
 * POST /api/medical-records
 * 
 * Ajouter un rapport médical (Médecin).
 * Lié à un rendez-vous spécifique.
 * 
 * Body attendu: {
 *   appointmentId,
 *   patientId,
 *   diagnosis: "Grippe saisonnière",
 *   prescription: "Paracétamol 500mg, 3x/jour",
 *   notes: "Repos recommandé pendant 3 jours"
 * }
 */
exports.create = async (req, res, next) => {
  try {
    // Trouver le profil médecin de l'utilisateur connecté
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Profil médecin non trouvé' });
    }

    const { appointmentId, patientId, diagnosis, prescription, notes, attachments } = req.body;

    // Vérifier que le rendez-vous existe
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Créer le dossier médical
    const record = await MedicalRecord.create({
      appointmentId,
      patientId,
      doctorId: doctor._id,
      diagnosis,
      prescription: prescription || '',
      notes: notes || '',
      attachments: attachments || []
    });

    // Marquer le rendez-vous comme terminé si pas encore fait
    if (appointment.status !== 'completed') {
      appointment.status = 'completed';
      await appointment.save();
    }

    res.status(201).json({
      message: 'Rapport médical créé avec succès',
      record
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/medical-records/patient/:patientId
 * 
 * Récupérer l'historique médical d'un patient (Médecin).
 * Le médecin peut voir tous les dossiers de ses patients.
 */
exports.getByPatient = async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({
      patientId: req.params.patientId
    })
      .populate('doctorId', 'photoUrl')
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'firstName lastName'
        }
      })
      .populate('appointmentId', 'date startTime')
      .sort({ createdAt: -1 });

    res.json(records);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/medical-records/my
 * 
 * Récupérer les dossiers médicaux du patient connecté.
 * Le patient ne voit que SES propres dossiers.
 */
exports.getMyRecords = async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({
      patientId: req.user._id
    })
      .populate({
        path: 'doctorId',
        populate: [
          { path: 'userId', select: 'firstName lastName' },
          { path: 'specialityId', select: 'name' }
        ]
      })
      .populate('appointmentId', 'date startTime')
      .sort({ createdAt: -1 });

    res.json(records);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/medical-records/:id
 * 
 * Récupérer un dossier médical spécifique.
 * Accessible au médecin et au patient concerné.
 */
exports.getById = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate({
        path: 'doctorId',
        populate: [
          { path: 'userId', select: 'firstName lastName' },
          { path: 'specialityId', select: 'name' }
        ]
      })
      .populate('patientId', 'firstName lastName email phone')
      .populate('appointmentId', 'date startTime');

    if (!record) {
      return res.status(404).json({ message: 'Dossier non trouvé' });
    }

    res.json(record);

  } catch (err) {
    next(err);
  }
};
