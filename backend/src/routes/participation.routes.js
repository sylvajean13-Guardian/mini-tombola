
const express = require("express");
const { z } = require("zod");

const {
    participate
} = require("../services/lottery.service");

const router = express.Router();

// Validation des données reçues
const participationSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Le nom doit contenir au moins 2 caractères.")
        .max(80, "Le nom est trop long."),

    phone: z.string()
        .trim()
        .min(8, "Le numéro de téléphone est trop court.")
        .max(20, "Le numéro de téléphone est trop long.")
        .regex(
            /^\+?[0-9\s().-]+$/,
            "Format du numéro de téléphone invalide."
        )
});

// POST /api/participations
router.post("/", (req, res, next) => {
    const validation = participationSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            error: "VALIDATION_ERROR",
            message: "Les données fournies sont invalides.",
            details: validation.error.issues.map(issue => ({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
    }

    try {
        const result = participate(validation.data);

        return res.status(201).json(result);

    } catch (error) {
        next(error);
    }
});

module.exports = router;
