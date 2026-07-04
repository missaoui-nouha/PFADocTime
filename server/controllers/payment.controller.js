/**
 * ============================================
 * Contrôleur Payment (Paiement)
 * ============================================
 * 
 * Gère les paiements des rendez-vous.
 * Pour le moment, c'est un système simulé:
 * - "cash": marqué comme pending jusqu'au paiement au cabinet
 * - "online": simulé comme complété immédiatement
 * 
 * En production, intégrer un gateway comme Stripe ou Flouci.
 */

const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

/**
 * POST /api/payments
 * 
 * Créer un paiement pour un rendez-vous (Patient).
 * 
 * Body attendu: {
 *   appointmentId,
 *   amount: 70,
 *   method: "online" | "cash"
 * }
 */
exports.create = async (req, res, next) => {
  try {
    const { appointmentId, amount, method } = req.body;

    // Vérifier que le rendez-vous existe
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Vérifier qu'il n'y a pas déjà un paiement pour ce RDV
    const existingPayment = await Payment.findOne({ appointmentId });
    if (existingPayment) {
      return res.status(409).json({ message: 'Un paiement existe déjà pour ce rendez-vous' });
    }

    // Créer le paiement
    const payment = await Payment.create({
      appointmentId,
      patientId: req.user._id,
      amount,
      method,
      // Paiement en ligne = complété immédiatement (simulé)
      // Paiement en espèces = en attente jusqu'au cabinet
      status: method === 'online' ? 'completed' : 'pending',
      paidAt: method === 'online' ? new Date() : null,
      transactionId: method === 'online' ? `TXN_${Date.now()}` : ''
    });

    // Notifier le patient
    await Notification.create({
      userId: req.user._id,
      title: 'Paiement enregistré',
      message: method === 'online'
        ? `Paiement de ${amount} DT effectué en ligne avec succès.`
        : `Paiement de ${amount} DT prévu sur place au cabinet.`,
      type: 'payment'
    });

    res.status(201).json({
      message: 'Paiement créé avec succès',
      payment
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/payments/my
 * 
 * Récupérer les paiements du patient connecté.
 */
exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ patientId: req.user._id })
      .populate({
        path: 'appointmentId',
        populate: {
          path: 'doctorId',
          populate: [
            { path: 'userId', select: 'firstName lastName' },
            { path: 'specialityId', select: 'name' }
          ]
        }
      })
      .sort({ createdAt: -1 });

    res.json(payments);

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/payments
 * 
 * Récupérer tous les paiements (Admin).
 * Avec pagination et filtrage.
 */
exports.getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.method) filter.method = req.query.method;

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('patientId', 'firstName lastName email')
        .populate('appointmentId', 'date startTime')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter)
    ]);

    res.json({
      payments,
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
 * PUT /api/payments/:id/status
 * 
 * Mettre à jour le statut d'un paiement (Admin).
 * Utilisé pour marquer un paiement en espèces comme "completed".
 * 
 * Body attendu: { status: "completed" | "refunded" }
 */
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      {
        status,
        paidAt: status === 'completed' ? new Date() : null
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: 'Paiement non trouvé' });
    }

    res.json({ message: 'Statut du paiement mis à jour', payment });

  } catch (err) {
    next(err);
  }
};
