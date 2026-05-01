import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';

const BASE_URL = API_BASE_URL;

/**
 * Sends a captured image to the backend for AI analysis.
 * @param {string} photoPath - The local file path of the captured photo.
 * @returns {Promise<string>} - The explanation text from Gemini.
 */
export const analyzeImage = async (photoPath) => {
    try {
        console.log("📡 [API] Preparing image upload");
        console.log("📡 [API] Calling backend:", BASE_URL);
        
        const formData = new FormData();

        formData.append('image', {
            uri: photoPath.startsWith('file://') ? photoPath : `file://${photoPath}`,
            type: 'image/jpeg',
            name: 'captured_photo.jpg',
        });

        const response = await axios.post(`${BASE_URL}/api/analyze`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            timeout: 30000, // 30 second timeout
        });

        console.log("📩 [API] Backend response received");

        if (response.data && response.data.explanation) {
            return response.data.explanation;
        } else {
            throw new Error('Invalid response from server.');
        }
    } catch (error) {
        console.log("❌ [ERROR] API Error:", error);
        console.log("❌ [ERROR] Message:", error?.message);
        
        if (error.response) {
            console.log("❌ [ERROR] Response status:", error.response.status);
            console.log("❌ [ERROR] Response data:", error.response.data);
            throw new Error(error.response.data?.error || 'Server error occurred.');
        } else if (error.request) {
            console.log("❌ [ERROR] Request made but no response received");
            throw new Error(
                'Cannot reach the server. Make sure the backend is running and your IP address is correct.',
            );
        } else {
            throw new Error(error.message || 'Something went wrong.');
        }
    }
};

/**
 * Sends an ML Kit label (text only) to the backend for an AI explanation.
 * Keeps image upload available as a temporary fallback via analyzeImage().
 *
 * @param {object} params
 * @param {string} params.label - Detected label (e.g., "bottle")
 * @param {number} [params.confidence] - ML confidence (0..1)
 * @param {string} [params.locale] - e.g. "gu-IN"
 * @returns {Promise<string>} - Explanation text from Gemini.
 */
export const explainLabel = async ({ label, confidence, locale }) => {
    try {
        console.log("📡 [API] Sending label to backend:", { label, confidence, locale });
        console.log("📡 [API] Calling backend:", BASE_URL);

        const response = await axios.post(
            `${BASE_URL}/api/explain`,
            { label, confidence, locale },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 15000,
            },
        );

        if (response.data && response.data.explanation) {
            return response.data.explanation;
        }

        throw new Error('Invalid response from server.');
    } catch (error) {
        console.log("❌ [ERROR] API Error (explainLabel):", error);
        console.log("❌ [ERROR] Message:", error?.message);

        if (error.response) {
            throw new Error(error.response.data?.error || 'Server error occurred.');
        } else if (error.request) {
            throw new Error(
                'Cannot reach the server. Make sure the backend is running and your IP address is correct.',
            );
        }

        throw new Error(error.message || 'Something went wrong.');
    }
};
