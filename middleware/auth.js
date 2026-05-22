const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware : protège une route en exigeant un JWT valide.
async function protect(req, res, next) {
  try {
    // 1. Lire l'en-tête Authorization.
    const authHeader = req.headers.authorization;

    // 2. Vérifier qu'il existe et qu'il a la forme "Bearer <token>".
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Accès refusé : token manquant" });
    }

    // 3. Extraire le token (on enlève les 7 caractères de "Bearer ").
    const token = authHeader.split(" ")[1];

    // 4. Vérifier la signature du token avec notre clé secrète.
    //    Si le token est faux ou expiré, jwt.verify lève une erreur.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. decoded contient ce qu'on avait mis dedans : { id: ... }.
    //    On retrouve l'utilisateur, sans son mot de passe.
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ message: "Accès refusé : utilisateur introuvable" });
    }

    // 6. On accroche l'utilisateur à req : les contrôleurs
    //    qui suivent pourront l'utiliser via req.user.
    req.user = user;

    // 7. Tout est bon → on laisse passer vers le contrôleur.
    next();
  } catch (error) {
    // jwt.verify a échoué : token invalide ou expiré.
    res.status(401).json({ message: "Accès refusé : token invalide" });
  }
}

module.exports = protect;