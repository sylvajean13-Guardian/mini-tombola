import { createRequire } from "node:module";
import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll
} from "vitest";

import request from "supertest";

let app;
let db;

describe("YSB Technologies - API Mini Tombola", () => {

    beforeAll(() => {
    process.env.DB_PATH = ":memory:";

    const require = createRequire(import.meta.url);

    app = require("../src/app.js");
    db = require("../src/config/database.js");
});

    afterAll(() => {
        if (db) {
            db.close();
        }
    });

    // Test 1 : disponibilité du serveur
    it("doit vérifier que l'API fonctionne", async () => {
        const response = await request(app)
            .get("/api/health");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.status).toBe("healthy");
    });

    // Test 2 : récupération des statistiques
    it("doit retourner les statistiques de la campagne", async () => {
        const response = await request(app)
            .get("/api/stats");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.statistics.totalParticipations).toBe(0);
        expect(response.body.statistics.totalWins).toBe(0);
        expect(response.body.prizes).toHaveLength(3);
    });

    // Test 3 : validation des données
    it("doit refuser une participation avec des données invalides", async () => {
        const response = await request(app)
            .post("/api/participations")
            .send({
                name: "",
                phone: "123"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.error).toBe("VALIDATION_ERROR");
    });

    // Test 4 : participation valide et anti-doublon
    it("doit accepter une participation et refuser le même numéro une deuxième fois", async () => {
        const player = {
            name: "Test Automatique",
            phone: "+2250700000099"
        };

        // Première participation
        const firstResponse = await request(app)
            .post("/api/participations")
            .send(player);

        expect(firstResponse.status).toBe(201);
        expect(firstResponse.body.success).toBe(true);

        expect(["won", "lost"]).toContain(
            firstResponse.body.result
        );

        // Deuxième participation avec le même numéro
        const secondResponse = await request(app)
            .post("/api/participations")
            .send(player);

        expect(secondResponse.status).toBe(409);
        expect(secondResponse.body.message).toContain(
            "déjà participé"
        );

        // Vérification du compteur
        const statsResponse = await request(app)
            .get("/api/stats");

        expect(
            statsResponse.body.statistics.totalParticipations
        ).toBe(1);
    });

});
