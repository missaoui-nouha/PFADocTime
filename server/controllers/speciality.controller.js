/**
 * ============================================
 * Contrôleur Speciality (Spécialité)
 * ============================================
 * 
 * CRUD pour les spécialités médicales.
 * La liste est publique, mais seul l'admin peut modifier.
 */

const Speciality = require('../models/Speciality');

/**
 * GET /api/specialities
 * Liste publique de toutes les spécialités.
 */
exports.getAll = async (req, res, next) => {
  try {
    const specialities = await Speciality.find().sort({ name: 1 });
    res.json(specialities);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/specialities (Admin)
 * Créer une nouvelle spécialité.
 * Body: { name, iconClass?, description? }
 */
exports.create = async (req, res, next) => {
  try {
    const speciality = await Speciality.create(req.body);
    res.status(201).json({
      message: 'Spécialité créée',
      speciality
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/specialities/:id (Admin)
 * Modifier une spécialité.
 */
exports.update = async (req, res, next) => {
  try {
    const speciality = await Speciality.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!speciality) {
      return res.status(404).json({ message: 'Spécialité non trouvée' });
    }
    res.json({ message: 'Spécialité mise à jour', speciality });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/specialities/:id (Admin)
 * Supprimer une spécialité.
 */
exports.remove = async (req, res, next) => {
  try {
    const speciality = await Speciality.findByIdAndDelete(req.params.id);
    if (!speciality) {
      return res.status(404).json({ message: 'Spécialité non trouvée' });
    }
    res.json({ message: 'Spécialité supprimée' });
  } catch (err) {
    next(err);
  }
};
