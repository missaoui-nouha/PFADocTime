/**
 * ============================================
 * Contrôleur Stats (Statistiques)
 * ============================================
 * 
 * Fournit les données statistiques pour le tableau
 * de bord admin: compteurs, activité quotidienne/mensuelle.
 */

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const ActivityLog = require('../models/ActivityLog');

/**
 * GET /api/stats/overview
 * 
 * Vue d'ensemble: nombre total d'utilisateurs, médecins,
 * rendez-vous, revenus. (Admin)
 */
exports.overview = async (req, res, next) => {
  try {
    // Exécuter toutes les requêtes en parallèle pour la performance
    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
      pendingAppointments,
      confirmedToday,
      totalRevenue
    ] = await Promise.all([
      User.countDocuments(),
      Doctor.countDocuments(),
      User.countDocuments({ role: 'patient' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      // Rendez-vous confirmés dans les dernières 24h
      Appointment.countDocuments({
        status: 'confirmed',
        confirmedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }),
      // Total des revenus des paiements complétés
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    res.json({
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
      pendingAppointments,
      confirmedToday,
      totalRevenue: totalRevenue[0]?.total || 0
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/stats/activity
 * 
 * Journal d'activité avec pagination (Admin).
 * Affiche les dernières actions du système.
 */
exports.activity = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find()
        .populate('userId', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ActivityLog.countDocuments()
    ]);

    res.json({
      logs,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/stats/monthly
 * 
 * Statistiques mensuelles des rendez-vous (Admin).
 * Retourne le nombre de RDV par mois pour les 12 derniers mois.
 */
exports.monthly = async (req, res, next) => {
  try {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    // Agrégation MongoDB pour grouper par mois
    const monthlyData = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json(monthlyData);

  } catch (err) {
    next(err);
  }
};
