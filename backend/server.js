// Import required modules
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const axios = require('axios');

// Create an Express application
const app = express();
const port = 3000;

// --- IMPORTANT: PASTE YOUR API KEY HERE ---
// Replace this placeholder with your actual Gemini API key.
const GEMINI_API_KEY = "AIzaSyDuOHlYka2F-gQpqBT8YdDH8eIOVRWz6yo";

// Middleware
app.use(cors());
app.use(bodyParser.json());

// API Endpoint for Data Submission
app.post('/submit', (req, res) => {
    const data = req.body;
    console.log('✅ Data received from frontend:');
    console.log(JSON.stringify(data, null, 2));
    res.status(200).json({ 
        message: 'Data received successfully!',
        receivedData: data 
    });
});

// API Endpoint for Translation
app.post('/translate', async (req, res) => {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        console.error("Server Error: Gemini API key not set in server.js.");
        return res.status(500).json({ message: "Server configuration error: API key is missing." });
    }

    const { texts, language } = req.body;
    if (!texts || !language) {
        return res.status(400).json({ message: "Bad request: 'texts' and 'language' are required." });
    }
    
    const prompt = `Translate the JSON values in the following object to ${language}. Do not translate the keys. Respond with ONLY the raw, translated JSON object.\n\nInput:\n${JSON.stringify(texts, null, 2)}\n\nTranslated Output:`;
    
    // CORRECTED: The model has been updated to the latest version.
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${GEMINI_API_KEY}`;
    
    try {
        // CORRECTED: The axios call is simplified as the auth is now in the URL.
        const response = await axios.post(apiUrl, {
            contents: [{ parts: [{ text: prompt }] }]
        });

        const candidate = response.data.candidates[0];
        let translatedText = candidate.content.parts[0].text;
        
        // Clean up the response from the model
        translatedText = translatedText.replace(/```json/g, '').replace(/```/g, '').trim();
        const translatedJson = JSON.parse(translatedText);

        res.status(200).json({ translations: translatedJson });

    } catch (error) {
        console.error("❌ Error calling Gemini API:");
        // Log detailed error information from the API if available
        if (error.response) {
            console.error(JSON.stringify(error.response.data, null, 2));
            res.status(500).json({ message: "Failed to translate text due to an API error.", details: error.response.data });
        } else {
            console.error(error.message);
            res.status(500).json({ message: "Failed to translate text.", details: error.message });
        }
    }
});

// Start the Server
app.listen(port, () => {
    console.log(`🚀 Server listening on http://localhost:${port}`);
});