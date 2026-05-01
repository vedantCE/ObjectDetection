const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { analyzeImage } = require("../services/geminiService");

const router = express.Router();

// Configure Multer — store uploads in a temporary "uploads/" folder
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, "..", "uploads");
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    },
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/heic"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPEG, PNG, WebP, and HEIC images are allowed."));
        }
    },
});

/**
 * POST /api/analyze
 * Accepts an uploaded image, converts it to base64, sends to Gemini Vision API,
 * and returns a child-friendly explanation.
 */
router.post("/", upload.single("image"), async (req, res) => {
    try {
        // Validate that a file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "No image file uploaded. Please send an image with the field name 'image'.",
            });
        }

        console.log("📸 [BACKEND] Image received for analysis");
        console.log(`📷 Image received: ${req.file.originalname} (${req.file.size} bytes)`);

        // Read the uploaded file and convert to base64
        const imagePath = req.file.path;
        const imageBuffer = fs.readFileSync(imagePath);
        const imageBase64 = imageBuffer.toString("base64");
        const mimeType = req.file.mimetype;

        console.log("🤖 [GEMINI] Sending image to Gemini API");
        // Send to Gemini Vision API
        const explanation = await analyzeImage(imageBase64, mimeType);
        console.log("✅ [GEMINI] Response received:", explanation);

        // Clean up — delete the uploaded file asynchronously
        await fs.promises.unlink(imagePath).catch(() => {});

        console.log("📤 [BACKEND] Sending detected object to frontend:", explanation);
        console.log("✅ Analysis complete.");

        // Return the explanation
        return res.status(200).json({
            success: true,
            explanation: explanation,
        });
    } catch (error) {
        console.log("❌ [ERROR] Backend Error:", error);
        console.log("❌ [ERROR] Message:", error?.message);
        console.log("❌ [ERROR] Stack:", error?.stack);

        // Clean up uploaded file on error too (async, fire-and-forget)
        if (req.file) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        return res.status(500).json({
            success: false,
            error: "Failed to analyze the image. " + error.message,
        });
    }
});

module.exports = router;
