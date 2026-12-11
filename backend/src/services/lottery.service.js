
const db = require("../config/database");

// Fuseau horaire de référence
const TIME_ZONE = "Africa/Abidjan";

// Normalisation du numéro de téléphone
function normalizePhone(phone) {
    return phone.replace(/[\s().-]/g, "");
}

// Date actuelle au format YYYY-MM-DD
function getCurrentDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    return `${values.year}-${values.month}-${values.day}`;
}

// Erreur métier personnalisée
class LotteryError extends Error {
    constructor(message, code, status) {
        super(message);
        this.name = "LotteryError";
        this.code = code;
        this.status = status;
    }
}

// Participation et tirage au sort
function participate({ name, phone }, random = Math.random) {
    const playerName = name.trim();
    const playerPhone = normalizePhone(phone);
    const participationDate = getCurrentDate();

    if (!playerName || !playerPhone) {
        throw new LotteryError(
            "Le nom et le téléphone sont obligatoires.",
            "INVALID_INPUT",
            400
        );
    }

    const executeParticipation = db.transaction(() => {

        // Récupération de la campagne active
        const campaign = db.prepare(`
            SELECT id, name
            FROM campaigns
            WHERE status = 'active'
            ORDER BY id ASC
            LIMIT 1
        `).get();

        if (!campaign) {
            throw new LotteryError(
                "Aucune campagne active.",
                "NO_ACTIVE_CAMPAIGN",
                404
            );
        }

        // Vérification d'une participation antérieure
        const existingParticipation = db.prepare(`
            SELECT id
            FROM participations
            WHERE campaign_id = ?
            AND phone = ?
            AND participation_date = ?
        `).get(
            campaign.id,
            playerPhone,
            participationDate
        );

        if (existingParticipation) {
            throw new LotteryError(
                "Ce numéro a déjà participé aujourd'hui.",
                "ALREADY_PARTICIPATED",
                409
            );
        }

        // Récupération des lots disponibles
        const prizes = db.prepare(`
            SELECT id, name, stock, probability
            FROM prizes
            WHERE campaign_id = ?
            ORDER BY id ASC
        `).all(campaign.id);

        // Vérification de la configuration des probabilités
        const totalProbability = prizes.reduce(
            (total, prize) => total + prize.probability,
            0
        );

        if (totalProbability > 100) {
            throw new LotteryError(
                "La somme des probabilités dépasse 100%.",
                "INVALID_CAMPAIGN_CONFIG",
                500
            );
        }

        // Tirage aléatoire
        const randomValue = random();

        if (
            !Number.isFinite(randomValue) ||
            randomValue < 0 ||
            randomValue >= 1
        ) {
            throw new Error("Valeur aléatoire invalide.");
        }

        const draw = randomValue * 100;
        let cumulativeProbability = 0;
        let wonPrize = null;

        
        for (const prize of prizes) {
            cumulativeProbability += prize.probability;

            if (draw < cumulativeProbability) {
                // Si le lot correspondant est épuisé,
                // la participation est perdante.
                if (prize.stock > 0) {
                    wonPrize = prize;
                }

                break;
            }
        }


        let result = "lost";
        let prizeId = null;

        // Attribution du lot et décrémentation du stock
        if (wonPrize) {
            const updateStock = db.prepare(`
                UPDATE prizes
                SET stock = stock - 1
                WHERE id = ?
                AND stock > 0
            `).run(wonPrize.id);

            if (updateStock.changes !== 1) {
                throw new LotteryError(
                    "Le stock du lot est indisponible.",
                    "STOCK_UNAVAILABLE",
                    409
                );
            }

            result = "won";
            prizeId = wonPrize.id;
        }

        // Enregistrement de la participation
        db.prepare(`
            INSERT INTO participations (
                campaign_id,
                player_name,
                phone,
                result,
                prize_id,
                participation_date
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            campaign.id,
            playerName,
            playerPhone,
            result,
            prizeId,
            participationDate
        );

        return {
            success: true,
            result,
            message: result === "won"
                ? "Félicitations ! Vous avez gagné."
                : "Dommage ! Retentez votre chance demain.",
            prize: wonPrize
                ? {
                    id: wonPrize.id,
                    name: wonPrize.name,
                    remainingStock: wonPrize.stock - 1
                }
                : null
        };
    });

    // Transaction immédiate pour sécuriser les écritures
    try {
        return executeParticipation.immediate();
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            throw new LotteryError(
                "Ce numéro a déjà participé aujourd'hui.",
                "ALREADY_PARTICIPATED",
                409
            );
        }

        throw error;
    }
}

module.exports = {
    participate,
    normalizePhone,
    getCurrentDate,
    LotteryError
};
