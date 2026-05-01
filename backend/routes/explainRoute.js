const express = require("express");
const { explainLabel } = require("../services/geminiService");

const router = express.Router();

/**
 * POST /api/explain
 * Accepts a label (text) from on-device ML Kit and returns a short child-friendly explanation.
 *
 * Body:
 * {
 *   "label": "bottle",
 *   "confidence": 0.91,
 *   "locale": "gu-IN"
 * }
 */
router.post("/", async (req, res) => {
    try {
        const { label, confidence, locale } = req.body || {};

        if (!label || typeof label !== "string") {
            return res.status(400).json({
                success: false,
                error: "Missing or invalid 'label' in request body.",
            });
        }

        const trimmed = label.trim();
        if (trimmed.length < 1 || trimmed.length > 80) {
            return res.status(400).json({
                success: false,
                error: "'label' length must be between 1 and 80 characters.",
            });
        }

        if (confidence !== undefined) {
            const confidenceNum = Number(confidence);
            if (Number.isNaN(confidenceNum) || confidenceNum < 0 || confidenceNum > 1) {
                return res.status(400).json({
                    success: false,
                    error: "'confidence' must be a number between 0 and 1.",
                });
            }
        }

        const explanation = await explainLabel(trimmed, locale);

        return res.status(200).json({
            success: true,
            label: trimmed,
            explanation,
        });
    } catch (error) {
        console.log("❌ [ERROR] Explain route error:", error);
        console.log("❌ [ERROR] Message:", error?.message);

        return res.status(500).json({
            success: false,
            error: "Failed to explain the label. " + (error?.message || "Unknown error"),
        });
    }
});

module.exports = router;
