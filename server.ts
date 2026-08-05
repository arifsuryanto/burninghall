import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Load local environment variables during development
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
        return;
    }
    next();
});
app.use(express.json());

// Initialize Google Gen AI client with key from environments
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

// API Route to learn about any topic using Gemini
app.post('/api/learn', async (req, res) => {
    try {
        const { topic } = req.body;

        if (!topic || typeof topic !== 'string') {
            return res.status(400).json({ error: 'A valid topic must be provided' });
        }

        if (!apiKey) {
            return res.status(500).json({
                error: 'GEMINI_API_KEY is not configured on the server. Please add it to your environment variables / secrets.'
            });
        }

        const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
        let responseText = '';
        let lastError: any = null;

        for (const modelName of modelsToTry) {
            try {
                const response = await ai.models.generateContent({
                    model: modelName,
                    contents: `Please generate a structured archive book detailing knowledge or history about the topic: "${topic}".`,
                    config: {
                        systemInstruction:
                            "You are the High Archivist of the Burning Hall library. " +
                            "Generate a beautiful, immersive, and educational book about the requested topic. " +
                            "Categorize it matching one of the five categories: 'Fiction' (mysterious stories), " +
                            "'Non-Fiction' (technical/practical guides), 'Tactical & History' (battles, strategies, structures), " +
                            "'Science & Mystery' (cosmology, physics, anomalies), or 'Special Archives' (cartography, vaults). " +
                            "Choose an aesthetic hexadecimal cover color.",
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: 'object',
                            properties: {
                                title: { type: 'string', description: 'The stylized, ancient or scientific title of the book' },
                                author: { type: 'string', description: 'The name of the author, e.g. Archivist Vance or Chronicler Thorne' },
                                category: {
                                    type: 'string',
                                    enum: ['Fiction', 'Non-Fiction', 'Tactical & History', 'Science & Mystery', 'Special Archives'],
                                    description: 'The category classification of the book'
                                },
                                coverColor: { type: 'string', description: 'Hexadecimal color code matching the tone of the book' },
                                summary: { type: 'string', description: 'A short 1-2 sentence descriptive teaser summary of the book content' },
                                content: { type: 'string', description: 'Detailed full-length chapter text in markdown format with multiple sections' }
                            },
                            required: ['title', 'author', 'category', 'coverColor', 'summary', 'content']
                        }
                    }
                });

                if (response?.text) {
                    responseText = response.text;
                    break;
                }
            } catch (err) {
                console.warn(`Failed to generate book using ${modelName}:`, err);
                lastError = err;
            }
        }

        if (!responseText) {
            throw lastError || new Error('Failed to generate response from Gemini API');
        }

        const bookData = JSON.parse(responseText);

        // Dynamic generation of floor and wing placement based on category
        let floorIndex: 1 | 2 | 3 = 1;
        let wingName: 'Left' | 'Right' | 'Center Bridge' | 'Mezzanine' = 'Left';

        switch (bookData.category) {
            case 'Fiction':
                floorIndex = 1;
                wingName = 'Left';
                break;
            case 'Non-Fiction':
                floorIndex = 1;
                wingName = 'Right';
                break;
            case 'Tactical & History':
                floorIndex = 2;
                wingName = 'Center Bridge';
                break;
            case 'Science & Mystery':
                floorIndex = 3;
                wingName = 'Mezzanine';
                break;
            case 'Special Archives':
                floorIndex = 3;
                wingName = 'Mezzanine';
                break;
            default:
                floorIndex = 1;
                wingName = 'Left';
        }

        res.json({
            id: `b_custom_${Date.now()}`,
            title: bookData.title,
            author: bookData.author,
            category: bookData.category,
            coverColor: bookData.coverColor.startsWith('#') ? bookData.coverColor : `#${bookData.coverColor}`,
            summary: bookData.summary,
            content: bookData.content,
            floor: floorIndex,
            wing: wingName
        });
    } catch (error: any) {
        console.error('API Error in /api/learn:', error);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
});

// Serve static assets from production build folder
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// Fallback all routes to single page app index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

// Start listening
app.listen(PORT, () => {
    console.log(`Server is running in production mode on port ${PORT}`);
});
