/**
 * ============================================
 * Contrôleur Notification
 * ============================================
 * 
 * Gère les notifications de l'utilisateur connecté.
 */

const Notification = require('../models/Notification');

/**
 * GET /api/notifications
 * Récupérer les notifications de l'utilisateur connecté.
 */
exports.getAll = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    // Compter les non lues pour le badge
    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false
    });

    res.json({ notifications, unreadCount });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifications/:id/read
 * Marquer une notification comme lue.
 */
exports.markAsRead = async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ message: 'Notification marquée comme lue' });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifications/read-all
 * Marquer toutes les notifications comme lues.
 */
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ message: 'Toutes les notifications marquées comme lues' });
  } catch (err) {
    next(err);
  }
};
