// Pas besoin d'importer User : le middleware protect a déjà
// chargé l'utilisateur et l'a mis dans req.user.

// ── LISTER les favoris ─────────────────────────────
async function getFavorites(req, res) {
  // req.user vient du middleware protect.
  res.status(200).json({ favorites: req.user.favorites });
}

// ── AJOUTER une sourate aux favoris ────────────────
async function addFavorite(req, res) {
  try {
    // Le numéro de sourate vient de l'URL (/api/favorites/:surahNumber).
    const surahNumber = Number(req.params.surahNumber);

    // 1. Vérifier que c'est un numéro de sourate valide (1 à 114).
    if (!surahNumber || surahNumber < 1 || surahNumber > 114) {
      return res
        .status(400)
        .json({ message: "Numéro de sourate invalide" });
    }

    const user = req.user;

    // 2. Éviter les doublons : ne rien faire si déjà en favori.
    if (user.favorites.includes(surahNumber)) {
      return res
        .status(409)
        .json({ message: "Cette sourate est déjà dans vos favoris" });
    }

    // 3. Ajouter et sauvegarder.
    user.favorites.push(surahNumber);
    await user.save();

    res.status(200).json({ favorites: user.favorites });
  } catch (error) {
    console.error("Erreur addFavorite :", error); // ← log côté serveur
    res.status(500).json({ message: "Erreur serveur" });
  }
}

// ── RETIRER une sourate des favoris ────────────────
async function removeFavorite(req, res) {
  try {
    const surahNumber = Number(req.params.surahNumber);
    const user = req.user;

    // On garde tous les favoris SAUF celui à retirer.
    user.favorites = user.favorites.filter((num) => num !== surahNumber);
    await user.save();

    res.status(200).json({ favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
}

module.exports = { getFavorites, addFavorite, removeFavorite };