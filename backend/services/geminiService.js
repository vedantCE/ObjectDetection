const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Analyzes an image using Gemini Vision API.
 * @param {string} imageBase64 - The base64-encoded image string.
 * @param {string} mimeType - The MIME type of the image (e.g., "image/jpeg").
 * @returns {Promise<string>} - The explanation text from Gemini.
 */
async function analyzeImage(imageBase64, mimeType = "image/jpeg") {
  try {
    console.log("[GEMINI] Sending image to Gemini API");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Identify the main object in this image.
Respond ONLY with the object name in Gujarati.
Do not include explanations, punctuation, or extra text.
Example responses: સફરજન, બોટલ, કુરસી`;

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    };

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();
    console.log("[GEMINI] Response received:", text);

    if (!text) {
      throw new Error("Empty response received from Gemini API.");
    }

    return text;
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    throw new Error("Failed to analyze image with Gemini API: " + error.message);
  }
}

/**
 * Explains a label (text only) using Gemini.
 *
 * @param {string} label - Object label from ML Kit (e.g., "bottle")
 * @param {string} [locale] - If "gu-IN", respond in Gujarati; otherwise English.
 * @returns {Promise<string>} - Short child-friendly explanation.
 */
async function explainLabel(label, locale) {
  try {
    console.log("[GEMINI] Explaining label via text prompt:", label);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const isGujarati = String(locale || "").toLowerCase() === "gu-in";

    const prompt = isGujarati
      ? `You are helping a child learn.
Write 1-2 short, simple sentences in Gujarati explaining what a "${label}" is and what it is used for.
No lists, no emojis, no extra formatting.`
      : `You are helping a child learn.
Write 1-2 short, simple sentences in English explaining what a "${label}" is and what it is used for.
No lists, no emojis, no extra formatting.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new Error("Empty response received from Gemini API.");
    }

    return text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    throw new Error("Failed to explain label with Gemini API: " + error.message);
  }
}

module.exports = { analyzeImage, explainLabel };
