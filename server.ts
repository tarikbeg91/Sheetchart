import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  app.post("/api/scan-image", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: "Server GEMINI_API_KEY is not configured." });
        return;
      }

      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== "string") {
        res.status(400).json({ error: "Missing image data." });
        return;
      }

      const prompt = `इस image में furniture pieces की cutting list है।
सभी pieces को निकालो और नीचे दिए format में दो:
चौड़ाई,लंबाई,मात्रा,नाम

नियम:
- हर piece एक अलग line पर
- सिर्फ numbers और comma
- मात्रा नहीं दिखे तो 1 लिखो
- नाम नहीं दिखे तो P-1, P-2 लिखो
- decimal के लिए . use करो
- सिर्फ data, कोई explanation या markdown backticks नहीं

Example:
60,85,2,Door
36,244,4,Side Panel`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: imageBase64,
              },
            },
            { text: prompt },
          ],
        },
      });

      const text = (response.text || "").replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim();
      res.json({ text });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to analyze image";
      console.error("Gemini scan error:", message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
