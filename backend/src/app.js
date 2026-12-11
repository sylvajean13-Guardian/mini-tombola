
const express = require("express");
const cors = require("cors");
const participationRoutes = require("./routes/participation.routes");
const statsRoutes = require("./routes/stats.routes");

// Initialisation de l'application Express
const app = express();

// Middlewares globaux
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "10kb" }));

// Route de vérification du serveur
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "YSB Technologies Tombola API is running.",
        status: "healthy"
    });
});

// Route par défaut
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Bienvenue sur l'API Mini Tombola YSB Technologies"
    });
});

// Gestion des routes inexistantes
app.use("/api/participations", participationRoutes);
app.use("/api/stats", statsRoutes);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route introuvable."
    });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
    console.error("Erreur serveur :", err.message);

    res.status(err.status || 500).json({
        success: false,
        message: err.status
            ? err.message
            : "Une erreur interne est survenue."
    });
});

module.exports = app;
