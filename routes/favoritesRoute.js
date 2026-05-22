const express = require("express");
const {
  getFavorites,
  addFavorite,
  removeFavorite,
} = require("../controllers/favoritesController");
const protect = require("../middleware/auth");

const router = express.Router();

// On applique protect à TOUTES les routes de ce fichier d'un coup.
// Toute requête ci-dessous devra avoir un JWT valide.
router.use(protect);

// GET    /api/favorites          → liste les favoris
router.get("/", getFavorites);

// POST   /api/favorites/:surahNumber → ajoute une sourate
router.post("/:surahNumber", addFavorite);

// DELETE /api/favorites/:surahNumber → retire une sourate
router.delete("/:surahNumber", removeFavorite);

module.exports = router;