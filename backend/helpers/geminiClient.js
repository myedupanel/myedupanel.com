// File: backend/helpers/geminiClient.js

// 1. Optional SDK import karein
let GoogleGenerativeAI;
try {
    ({ GoogleGenerativeAI } = require('@google/generative-ai'));
} catch (error) {
    console.warn('Gemini SDK not installed. AI features will be disabled. Install @google/generative-ai to enable AI workflow.');
}

// 2. API Key ko Environment Variable se load karein (Secure!)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// 3. Client ka instance banayein
let ai = null;
if (GEMINI_API_KEY && GoogleGenerativeAI) {
    ai = new GoogleGenerativeAI({ apiKey: GEMINI_API_KEY });
} else {
    if (!GEMINI_API_KEY) {
        console.error('CRITICAL: GEMINI_API_KEY is missing. AI features will be disabled.');
    } else {
        console.error('CRITICAL: Google Generative AI SDK not available. Install @google/generative-ai.');
    }
    ai = null;
}

const MODEL_NAME = "gemini-2.5-flash"; // Fast and reliable model

/**
 * AI se response generate karne ka main function.
 * @param {string} prompt - Aapka sawal.
 */
async function generateResponse(prompt) {
    if (!ai) return "AI Service is disabled due to missing API Key.";
    if (!prompt) return "Error: Prompt missing.";
    
    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
        });
        // Sirf clean text response return karein
        return response.text; 

    } catch (error) {
        console.error("❌ Gemini API Call Failed:", error);
        return "Sorry, I couldn't generate a summary right now.";
    }
}

module.exports = { 
    generateResponse 
};