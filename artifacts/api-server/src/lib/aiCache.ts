import crypto from "crypto";

interface CacheEntry {
  explanation: string;
  contentHash: string;
  createdAt: number;
}

const cache = new Map<string, CacheEntry>();

const TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function hash(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export function getCached(filePath: string, content: string): string | null {
  const entry = cache.get(filePath);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > TTL_MS) {
    cache.delete(filePath);
    return null;
  }
  const currentHash = hash(content);
  if (entry.contentHash !== currentHash) {
    cache.delete(filePath);
    return null;
  }
  return entry.explanation;
}

export function setCached(filePath: string, content: string, explanation: string): void {
  cache.set(filePath, {
    explanation,
    contentHash: hash(content),
    createdAt: Date.now(),
  });
}
