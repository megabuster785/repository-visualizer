import { Router, type IRouter } from "express";
import { GoogleGenAI } from "@google/genai";
import { getCached, setCached } from "../lib/aiCache";
import { ExplainFileBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
}

router.post("/explain", async (req, res): Promise<void> => {
  const parsed = ExplainFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { path: filePath, content } = parsed.data;

  if (!content || content.trim().length === 0) {
    res.json({ explanation: "This file appears to be empty.", cached: false, path: filePath });
    return;
  }

  const cached = getCached(filePath, content);
  if (cached) {
    res.json({ explanation: cached, cached: true, path: filePath });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getAiClient();
  } catch (err) {
    req.log.error({ err }, "AI client initialization failed");
    res.status(500).json({ error: "AI service is not configured. Please set GEMINI_API_KEY." });
    return;
  }

  const truncatedContent = content.length > 8000 ? content.slice(0, 8000) + "\n... (truncated)" : content;

  const prompt = `You are a senior software engineer helping teammates understand a codebase.

Analyze this file and explain what it does in 3 clear, simple sentences. Focus on:
1. What this file's purpose is
2. What the main functions/classes/logic do
3. How it fits into a larger system (if apparent)

Be concise, plain English, no jargon. No markdown formatting.

File: ${filePath}

\`\`\`
${truncatedContent}
\`\`\`

Explanation:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    const explanation = response.text?.trim() ?? "Could not generate explanation.";
    setCached(filePath, content, explanation);
    res.json({ explanation, cached: false, path: filePath });
  } catch (err) {
    logger.error({ err }, "Gemini API error");
    res.status(500).json({ error: "AI explanation failed. Please try again." });
  }
});

export default router;
