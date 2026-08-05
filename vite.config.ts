import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiMiddlewarePlugin = () => ({
  name: 'gemini-api-middleware',
  configureServer(server: any) {
    server.middlewares.use(async (req: any, res: any, next: any) => {
      if (req.url === '/api/learn' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => {
          body += chunk.toString();
        });

        req.on('end', async () => {
          try {
            const { topic } = JSON.parse(body);
            if (!topic) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Topic is required' }));
              return;
            }

            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'GEMINI_API_KEY is not configured in Vite server environment. Please double-check your .env.local file.' }));
              return;
            }

            const ai = new GoogleGenAI({ apiKey });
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
                        title: { type: 'string' },
                        author: { type: 'string' },
                        category: {
                          type: 'string',
                          enum: ['Fiction', 'Non-Fiction', 'Tactical & History', 'Science & Mystery', 'Special Archives']
                        },
                        coverColor: { type: 'string' },
                        summary: { type: 'string' },
                        content: { type: 'string' }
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
                console.warn(`Failed in Vite server with ${modelName}:`, err);
                lastError = err;
              }
            }

            if (!responseText) {
              throw lastError || new Error('Failed to generate content from Gemini API');
            }

            const bookData = JSON.parse(responseText);

            let floorIndex = 1;
            let wingName = 'Left';
            switch (bookData.category) {
              case 'Fiction': floorIndex = 1; wingName = 'Left'; break;
              case 'Non-Fiction': floorIndex = 1; wingName = 'Right'; break;
              case 'Tactical & History': floorIndex = 2; wingName = 'Center Bridge'; break;
              case 'Science & Mystery': floorIndex = 3; wingName = 'Mezzanine'; break;
              case 'Special Archives': floorIndex = 3; wingName = 'Mezzanine'; break;
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              id: `b_custom_${Date.now()}`,
              title: bookData.title,
              author: bookData.author,
              category: bookData.category,
              coverColor: bookData.coverColor.startsWith('#') ? bookData.coverColor : `#${bookData.coverColor}`,
              summary: bookData.summary,
              content: bookData.content,
              floor: floorIndex,
              wing: wingName
            }));
          } catch (error: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: error.message || 'Internal dev server middleware error' }));
          }
        });
      } else {
        next();
      }
    });
  }
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), apiMiddlewarePlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
