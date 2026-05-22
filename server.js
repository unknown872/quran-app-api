require("dotenv").config();

const protect = require("./middleware/auth");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const favoritesRoute = require("./routes/favoritesRoute");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoute);
app.use("/api/favorites", favoritesRoute);

// ── CORS : on autorise localhost en dev, et l'URL du front en prod ──
const allowedOrigins = [
  "http://localhost:5173", // Vite dev
  process.env.FRONTEND_URL, // l'URL Vercel, ajoutée en prod
].filter(Boolean); // enlève les undefined si FRONTEND_URL n'est pas défini

app.use(
  cors({
    origin: (origin, callback) => {
      // Pas d'origine = requête depuis le même domaine ou outil (Postman, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Non autorisé par CORS"));
      }
    },
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.send("Bienvenue sur l'API du projet Quran!");
})

app.get("/api/test-protected", protect, (req, res) => {
  res.json({
    message: "Tu as accédé à une route protégée !",
    user: req.user,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Serveur démarré sur le port ${PORT}`);
  
});