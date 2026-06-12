import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { analyzeRepository } from "../lib/analyzer";
import { AnalyzeRepoQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeRepoQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const repoPath = parsed.data.path;

  let resolvedPath: string;
  try {
    resolvedPath = path.resolve(repoPath);
  } catch {
    res.status(400).json({ error: "Invalid path" });
    return;
  }

  if (!fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: `Path not found: ${resolvedPath}` });
    return;
  }

  const stat = fs.statSync(resolvedPath);
  if (!stat.isDirectory()) {
    res.status(400).json({ error: "Path must be a directory" });
    return;
  }

  try {
    const result = analyzeRepository(resolvedPath);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error analyzing repository");
    res.status(500).json({ error: "Failed to analyze repository" });
  }
});

router.get("/file", async (req, res): Promise<void> => {
  const rawPath = req.query["path"];
  if (!rawPath || typeof rawPath !== "string") {
    res.status(400).json({ error: "Missing required query param: path" });
    return;
  }

  let resolvedPath: string;
  try {
    resolvedPath = path.resolve(rawPath);
  } catch {
    res.status(400).json({ error: "Invalid path" });
    return;
  }

  if (!fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: `File not found: ${resolvedPath}` });
    return;
  }

  const stat = fs.statSync(resolvedPath);
  if (stat.isDirectory()) {
    res.status(400).json({ error: "Path is a directory, not a file" });
    return;
  }

  let content: string;
  try {
    content = fs.readFileSync(resolvedPath, "utf-8");
  } catch {
    res.status(400).json({ error: "Could not read file (may be binary)" });
    return;
  }

  const linesOfCode = content.split("\n").length;
  res.json({ path: rawPath, content, linesOfCode });
});

export default router;
