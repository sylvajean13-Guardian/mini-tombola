
const express = require("express");
const db = require("../config/database");

const router = express.Router();

// GET /api/stats
router.get("/", (req, res, next) => {
    try {
        // Récupération de la campagne active
        const campaign = db.prepare(`
            SELECT id, name
            FROM campaigns
            WHERE status = 'active'
            ORDER BY id ASC
            LIMIT 1
        `).get();

        if (!campaign) {
            return res.status(404).json({
                success: false,
                message: "Aucune campagne active."
            });
        }

        // Nombre total de participations
        const totalParticipations = db.prepare(`
            SELECT COUNT(*) AS total
            FROM participations
            WHERE campaign_id = ?
        `).get(campaign.id).total;

        // Nombre total de gagnants
        const totalWins = db.prepare(`
            SELECT COUNT(*) AS total
            FROM participations
            WHERE campaign_id = ?
            AND result = 'won'
        `).get(campaign.id).total;

        // Stock restant de chaque lot
        const prizes = db.prepare(`
            SELECT
                id,
                name,
                stock AS remainingStock,
                probability
            FROM prizes
            WHERE campaign_id = ?
            ORDER BY id ASC
        `).all(campaign.id);

        return res.status(200).json({
            success: true,
            campaign: campaign.name,
            statistics: {
                totalParticipations,
                totalWins,
                totalLosses: totalParticipations - totalWins
            },
            prizes
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
