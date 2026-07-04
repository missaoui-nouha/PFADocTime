/**
 * ============================================
 * Contrôleur Appointment (Rendez-vous)
 * ============================================
 * 
 * Gère le cycle de vie complet des rendez-vous:
 * - Patient: créer, voir ses RDV, annuler
 * - Médecin: voir son planning, confirmer/rejeter, compléter
 * - Admin: voir tous les RDV, gérer les en attente
 * 
 * Chaque changement de statut déclenche une notification.
 */

const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Notification = require('../models/Notification');

/**
 * POST /api/appointments
 * 
 * Créer un nouveau rendez-vous (Patient).
 * Le rendez-vous est créé avec le statut "pending" (en attente).
 * 
 * Body attendu: { doctorId, date, startTime, endTime?, notes? }
 */
exports.create = async (req, res, next) => {
  try {
    const { doctorId, date, startTime, endTime, notes } = req.body;

    // Vérifier que le médecin existe
    const doctor = await Doctor.findById(doctorId).populate('userId', 'firstName lastName');
    if (!doctor) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    // Vérifier qu'il n'y a pas de conflit de créneau
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: new Date(date),
      startTime,
      status: { $in: ['pending', 'confirmed'] }  // Ne pas vérifier les annulés/rejetés
    });

    if (existingAppointment) {
      return res.status(409).json({
        message: 'Ce créneau est déjà réservé. Veuillez choisir un autre horaire.'
      });
    }

    // Créer le rendez-vous
    const appointment = await Appointment.create({
      patientId: req.user._id,  // L'utilisateur connecté est le patient
      doctorId,
      date: new Date(date),
      startTime,
      endTime: endTime || '',
      notes: notes || '',
      status: 'pending'
    });

    // Créer une notification pour le médecin
    await Notification.create({
      userId: doctor.userId._id,
      title: 'Nouveau rendez-vous',
      message: `Un nouveau rendez-vous a été demandé par ${req.user.firstName} ${req.user.lastName} pour le ${new Date(date).toLocaleDateString('fr-FR')} à ${startTime}.`,
      type: 'appointment'
    });

    res.status(201).json({
      message: 'Rendez-vous créé avec succès. En attente de confirmation.',
      appointment
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/appointments/my
 * 
 * Récupérer les rendez-vous du patient connecté.
 * Triés par date décroissante (plus récents en premier).
 */
exports.getMyAppointments = async (req, res, next) => {
  try {
    const filter = { patientId: req.user._id };

    // Filtrer par statut si spécifié
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const appointments = await Appointment.find(filter)
      .populate({
        // Populer le médecin et ses infos utilisateur
        path: 'doctorId',
        populate: [
          { path: 'userId', select: 'firstName lastName email phone' },
          { path: 'specialityId', select: 'name' }
        ]
      })
      .sort({ date: -1 });

    res.json(appointments);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/appointments/doctor
 * 
 * Récupérer le planning du médecin connecté.
 * Le doctorId est récupéré depuis le profil du médecin.
 */
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    // Trouver le profil médecin de l'utilisateur connecté
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Profil médecin non trouvé' });
    }

    const filter = { doctorId: doctor._id };

    // Filtrer par statut si spécifié
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Filtrer par date si spécifié
    if (req.query.date) {
      const startDate = new Date(req.query.date);
      const endDate = new Date(req.query.date);
      endDate.setDate(endDate.getDate() + 1);
      filter.date = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'firstName lastName email phone')
      .sort({ date: 1, startTime: 1 });

    res.json(appointments);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/appointments/pending
 * 
 * Récupérer tous les rendez-vous en attente (Admin/Médecin).
 */
exports.getPending = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ status: 'pending' })
      .populate('patientId', 'firstName lastName email phone')
      .populate({
        path: 'doctorId',
        populate: [
          { path: 'userId', select: 'firstName lastName' },
          { path: 'specialityId', select: 'name' }
        ]
      })
      .sort({ createdAt: -1 });

    res.json(appointments);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/appointments
 * 
 * Récupérer tous les rendez-vous avec pagination (Admin).
 */
exports.getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate('patientId', 'firstName lastName email phone')
        .populate({
          path: 'doctorId',
          populate: [
            { path: 'userId', select: 'firstName lastName' },
            { path: 'specialityId', select: 'name' }
          ]
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Appointment.countDocuments(filter)
    ]);

    res.json({
      appointments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/appointments/:id/confirm
 * 
 * Confirmer un rendez-vous (Admin/Médecin).
 * Change le statut de "pending" à "confirmed".
 */
exports.confirm = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'confirmed', confirmedAt: new Date() },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Notifier le patient
    await Notification.create({
      userId: appointment.patientId,
      title: 'Rendez-vous confirmé ✅',
      message: `Votre rendez-vous du ${appointment.date.toLocaleDateString('fr-FR')} à ${appointment.startTime} a été confirmé.`,
      type: 'appointment'
    });

    res.json({ message: 'Rendez-vous confirmé', appointment });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/appointments/:id/reject
 * 
 * Rejeter un rendez-vous (Admin/Médecin).
 * Change le statut de "pending" à "rejected".
 */
exports.reject = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Notifier le patient
    await Notification.create({
      userId: appointment.patientId,
      title: 'Rendez-vous refusé ❌',
      message: `Votre rendez-vous du ${appointment.date.toLocaleDateString('fr-FR')} à ${appointment.startTime} a été refusé.`,
      type: 'appointment'
    });

    res.json({ message: 'Rendez-vous refusé', appointment });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/appointments/:id/cancel
 * 
 * Annuler un rendez-vous (Patient).
 * Le patient ne peut annuler que SES propres rendez-vous.
 * 
 * Body optionnel: { cancellationReason }
 */
exports.cancel = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Vérifier que c'est bien le patient qui annule son propre RDV
    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Vous ne pouvez annuler que vos propres rendez-vous'
      });
    }

    // Vérifier que le RDV peut encore être annulé
    if (['cancelled', 'completed', 'rejected'].includes(appointment.status)) {
      return res.status(400).json({
        message: 'Ce rendez-vous ne peut plus être annulé'
      });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = req.body.cancellationReason || '';
    await appointment.save();

    // Notifier le médecin
    const doctor = await Doctor.findById(appointment.doctorId);
    if (doctor) {
      await Notification.create({
        userId: doctor.userId,
        title: 'Rendez-vous annulé',
        message: `Le patient ${req.user.firstName} ${req.user.lastName} a annulé son rendez-vous du ${appointment.date.toLocaleDateString('fr-FR')}.`,
        type: 'appointment'
      });
    }

    res.json({ message: 'Rendez-vous annulé', appointment });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/appointments/:id/complete
 * 
 * Marquer un rendez-vous comme terminé (Médecin).
 * Change le statut à "completed".
 */
exports.complete = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'completed' },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    res.json({ message: 'Rendez-vous marqué comme terminé', appointment });

  } catch (err) {
    next(err);
  }
};
