import { Router, type IRouter } from "express";
import { GoogleGenAI } from "@google/genai";

const router: IRouter = Router();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
}

router.post("/", async (req, res): Promise<void> => {
  const { rootPath, stats, nodes } = req.body;

  if (!rootPath || !stats || !nodes) {
    res.status(400).json({ error: "Missing required fields" });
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

  const fileList = nodes
    .filter((n: any) => n.nodeType === "file")
    .map((n: any) => `- ${n.path} (${n.language ?? "unknown"}, ${n.linesOfCode} lines)`)
    .join("\n");

  const prompt = `You are a technical writer. Based on this repository structure, generate a professional README.md file.

Repository Stats:
- Total Files: ${stats.totalFiles}
- Total Lines: ${stats.totalLines}
- Total Directories: ${stats.totalDirectories}
- Languages: ${JSON.stringify(stats.languages)}

File Structure:
${fileList}

Generate a complete README.md with:
1. Project title and description
2. Features section
3. Tech stack
4. Project structure
5. Installation instructions
6. Usage instructions

Return only the markdown content, nothing else.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    const readme = response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "Could not generate README.";
    res.json({ readme });
  } catch (err) {
    req.log.error({ err }, "Gemini API error");
    res.status(500).json({ error: "README generation failed. Please try again." });
  }
});

export default router;