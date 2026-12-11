
const app = require("./app");

// Initialisation de la base de données
require("./config/database");

const PORT = process.env.PORT || 3000;

// Démarrage du serveur
const server = app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("YSB Technologies - Mini Tombola");
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
    console.log(`Health check : http://localhost:${PORT}/api/health`);
    console.log("------------------------------------");
});

// Gestion de l'arrêt propre du serveur
process.on("SIGINT", () => {
    console.log("\nArrêt du serveur...");

    server.close(() => {
        console.log("Serveur arrêté proprement.");
        process.exit(0);
    });
});
