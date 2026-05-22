const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ── Helper : fabrique un JWT pour un utilisateur donné ──
// Le token contient l'id de l'utilisateur et expire dans 7 jours.
function generateToken(userId) {
  return jwt.sign(
    { id: userId },              // ce qu'on met DANS le token
    process.env.JWT_SECRET,      // la clé qui signe (depuis le .env)
    { expiresIn: "7d" }          // durée de validité
  );
}

// ── INSCRIPTION ────────────────────────────────────
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // 1. Vérifier que les champs sont présents.
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Nom, email et mot de passe requis" });
    }

    // 2. Vérifier qu'aucun compte n'existe déjà avec cet email.
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Un compte existe déjà avec cet email" });
    }

    const user = await User.create({ name, email, password });

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, favorites: user.favorites },
    });
  } catch (error) {
    // Erreur de validation Mongoose (email invalide, mdp trop court…)
    res.status(400).json({ message: error.message });
  }
}

// ── CONNEXION ──────────────────────────────────────
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // 1. Vérifier que les deux champs sont présents.
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email et mot de passe requis" });
    }

    // 2. Chercher l'utilisateur par email.
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // 3. Comparer le mot de passe fourni au hash stocké.
    //    comparePassword vient du modèle (étape 2).
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // 4. Tout est bon : fabriquer le token et répondre.
    const token = generateToken(user._id);
    res.status(200).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, favorites: user.favorites },
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
}

module.exports = { register, login };