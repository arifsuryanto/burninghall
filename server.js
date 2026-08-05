var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_genai = require("@google/genai");
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = process.env.PORT || 3e3;
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});
app.use(import_express.default.json());
var apiKey = process.env.GEMINI_API_KEY;
var ai = new import_genai.GoogleGenAI({ apiKey });
app.post("/api/learn", async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ error: "A valid topic must be provided" });
    }
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured on the server. Please add it to your environment variables / secrets."
      });
    }
    const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
    let responseText = "";
    let lastError = null;
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: `Please generate a structured archive book detailing knowledge or history about the topic: "${topic}".`,
          config: {
            systemInstruction: "You are the High Archivist of the Burning Hall library. Generate a beautiful, immersive, and educational book about the requested topic. Categorize it matching one of the five categories: 'Fiction' (mysterious stories), 'Non-Fiction' (technical/practical guides), 'Tactical & History' (battles, strategies, structures), 'Science & Mystery' (cosmology, physics, anomalies), or 'Special Archives' (cartography, vaults). Choose an aesthetic hexadecimal cover color.",
            responseMimeType: "application/json",
            responseSchema: {
              type: "object",
              properties: {
                title: { type: "string", description: "The stylized, ancient or scientific title of the book" },
                author: { type: "string", description: "The name of the author, e.g. Archivist Vance or Chronicler Thorne" },
                category: {
                  type: "string",
                  enum: ["Fiction", "Non-Fiction", "Tactical & History", "Science & Mystery", "Special Archives"],
                  description: "The category classification of the book"
                },
                coverColor: { type: "string", description: "Hexadecimal color code matching the tone of the book" },
                summary: { type: "string", description: "A short 1-2 sentence descriptive teaser summary of the book content" },
                content: { type: "string", description: "Detailed full-length chapter text in markdown format with multiple sections" }
              },
              required: ["title", "author", "category", "coverColor", "summary", "content"]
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
      throw lastError || new Error("Failed to generate response from Gemini API");
    }
    const bookData = JSON.parse(responseText);
    let floorIndex = 1;
    let wingName = "Left";
    switch (bookData.category) {
      case "Fiction":
        floorIndex = 1;
        wingName = "Left";
        break;
      case "Non-Fiction":
        floorIndex = 1;
        wingName = "Right";
        break;
      case "Tactical & History":
        floorIndex = 2;
        wingName = "Center Bridge";
        break;
      case "Science & Mystery":
        floorIndex = 3;
        wingName = "Mezzanine";
        break;
      case "Special Archives":
        floorIndex = 3;
        wingName = "Mezzanine";
        break;
      default:
        floorIndex = 1;
        wingName = "Left";
    }
    res.json({
      id: `b_custom_${Date.now()}`,
      title: bookData.title,
      author: bookData.author,
      category: bookData.category,
      coverColor: bookData.coverColor.startsWith("#") ? bookData.coverColor : `#${bookData.coverColor}`,
      summary: bookData.summary,
      content: bookData.content,
      floor: floorIndex,
      wing: wingName
    });
  } catch (error) {
    console.error("API Error in /api/learn:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});
var distPath = import_path.default.join(__dirname, "dist");
app.use(import_express.default.static(distPath));
app.get("*", (req, res) => {
  res.sendFile(import_path.default.join(distPath, "index.html"));
});
app.listen(PORT, () => {
  console.log(`Server is running in production mode on port ${PORT}`);
});
