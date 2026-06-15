import fs from "fs";
import path from "path";

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".svn",
  ".hg",
  "dist",
  "build",
  ".next",
  "__pycache__",
  ".pytest_cache",
  "coverage",
  ".nyc_output",
  "vendor",
  ".venv",
  "venv",
  "env",
  "target",
  "out",
  ".cache",
  ".turbo",
]);

const BINARY_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".bmp",
  ".pdf", ".zip", ".tar", ".gz", ".7z", ".rar",
  ".exe", ".dll", ".so", ".dylib",
  ".ttf", ".woff", ".woff2", ".eot",
  ".mp3", ".mp4", ".wav", ".avi", ".mov",
  ".wasm", ".bin", ".pyc", ".class",
]);

const LANGUAGE_MAP: Record<string, string> = {
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".mjs": "JavaScript",
  ".cjs": "JavaScript",
  ".py": "Python",
  ".rb": "Ruby",
  ".go": "Go",
  ".rs": "Rust",
  ".java": "Java",
  ".c": "C",
  ".cpp": "C++",
  ".cc": "C++",
  ".h": "C/C++ Header",
  ".hpp": "C/C++ Header",
  ".cs": "C#",
  ".php": "PHP",
  ".swift": "Swift",
  ".kt": "Kotlin",
  ".css": "CSS",
  ".scss": "SCSS",
  ".sass": "Sass",
  ".html": "HTML",
  ".htm": "HTML",
  ".json": "JSON",
  ".yaml": "YAML",
  ".yml": "YAML",
  ".toml": "TOML",
  ".md": "Markdown",
  ".mdx": "MDX",
  ".sh": "Shell",
  ".bash": "Shell",
  ".zsh": "Shell",
  ".sql": "SQL",
  ".graphql": "GraphQL",
  ".gql": "GraphQL",
  ".vue": "Vue",
  ".svelte": "Svelte",
  ".xml": "XML",
  ".r": "R",
  ".R": "R",
};

export interface FileNode {
  id: string;
  path: string;
  name: string;
  extension: string;
  linesOfCode: number;
  nodeType: "file" | "directory";
  dependencies: string[];
  depth: number;
  language: string | null;
}

export interface FileEdge {
  id: string;
  source: string;
  target: string;
}

export interface RepoStats {
  totalFiles: number;
  totalLines: number;
  totalDirectories: number;
  languages: Record<string, number>;
}

export interface AnalysisResult {
  nodes: FileNode[];
  edges: FileEdge[];
  rootPath: string;
  stats: RepoStats;
}

function extractDependencies(content: string, ext: string, fileDir: string, rootPath: string): string[] {
  const deps: string[] = [];

  try {
    if ([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"].includes(ext)) {
      const importRegex = /(?:import|require)\s*(?:[\w\s{},*]+\s+from\s+)?['"]([^'"]+)['"]/g;
      let match;
      while ((match = importRegex.exec(content)) !== null) {
        const dep = match[1];
        if (dep.startsWith(".")) {
          const resolved = path.resolve(fileDir, dep);
          // FIX 1: normalize to forward slashes
          const relative = path.relative(rootPath, resolved).replace(/\\/g, "/");
          deps.push(relative);
        }
      }
    } else if (ext === ".py") {
      const importRegex = /^(?:from\s+([\w.]+)\s+import|import\s+([\w.]+))/gm;
      let match;
      while ((match = importRegex.exec(content)) !== null) {
        const mod = (match[1] || match[2]).replace(/\./g, "/");
        const candidates = [mod + ".py", mod + "/__init__.py"];
        for (const c of candidates) {
          if (fs.existsSync(path.join(rootPath, c))) {
            deps.push(c);
          }
        }
      }
    } else if ([".c", ".cpp", ".cc", ".h", ".hpp"].includes(ext)) {
      const includeRegex = /#include\s+"([^"]+)"/g;
      let match;
      while ((match = includeRegex.exec(content)) !== null) {
        const dep = match[1];
        const resolved = path.resolve(fileDir, dep);
        // FIX 1 (also for C/C++): normalize to forward slashes
        const relative = path.relative(rootPath, resolved).replace(/\\/g, "/");
        deps.push(relative);
      }
    } else if (ext === ".go") {
      const importRegex = /"([^"]+)"/g;
      let match;
      while ((match = importRegex.exec(content)) !== null) {
        const dep = match[1];
        if (dep.includes("/") && !dep.includes(".")) {
          // skip stdlib/external for now
        }
      }
    }
  } catch {
    // ignore parse errors
  }

  return [...new Set(deps)];
}

function countLines(content: string): number {
  return content.split("\n").length;
}

function slugify(p: string): string {
  return p.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function traverseDir(
  dirPath: string,
  rootPath: string,
  depth: number,
  nodes: FileNode[],
  maxDepth = 8
): void {
  if (depth > maxDepth) return;

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.name.startsWith(".") && entry.name !== ".github") continue;
    if (IGNORED_DIRS.has(entry.name)) continue;

    const fullPath = path.join(dirPath, entry.name);
    // FIX 2: normalize relativePath to forward slashes
    const relativePath = path.relative(rootPath, fullPath).replace(/\\/g, "/");

    if (entry.isDirectory()) {
      nodes.push({
        id: slugify(relativePath),
        path: relativePath,
        name: entry.name,
        extension: "",
        linesOfCode: 0,
        nodeType: "directory",
        dependencies: [],
        depth,
        language: null,
      });
      traverseDir(fullPath, rootPath, depth + 1, nodes, maxDepth);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (BINARY_EXTENSIONS.has(ext)) continue;

      let content = "";
      let linesOfCode = 0;
      try {
        content = fs.readFileSync(fullPath, "utf-8");
        linesOfCode = countLines(content);
      } catch {
        // unreadable file
      }

      const language = LANGUAGE_MAP[ext] ?? null;

      nodes.push({
        id: slugify(relativePath),
        path: relativePath,
        name: entry.name,
        extension: ext,
        linesOfCode,
        nodeType: "file",
        dependencies: [],
        depth,
        language,
      });
    }
  }
}

export function analyzeRepository(repoPath: string): AnalysisResult {
  const rootPath = path.resolve(repoPath);

  const nodes: FileNode[] = [];
  traverseDir(rootPath, rootPath, 0, nodes);

  // FIX 3: normalize paths in pathToId map
  const pathToId = new Map<string, string>();
  for (const node of nodes) {
    const normalPath = node.path.replace(/\\/g, "/");
    pathToId.set(normalPath, node.id);
    const noExt = normalPath.replace(/\.[^.]+$/, "");
    if (!pathToId.has(noExt)) pathToId.set(noExt, node.id);
  }

  // Second pass: resolve dependencies
  const edges: FileEdge[] = [];
  const edgeIds = new Set<string>();

  for (const node of nodes) {
    if (node.nodeType !== "file") continue;
    const ext = node.extension;
    if (!ext) continue;

    let content = "";
    try {
      content = fs.readFileSync(path.join(rootPath, node.path), "utf-8");
    } catch {
      continue;
    }

    const fileDir = path.dirname(path.join(rootPath, node.path));
    const rawDeps = extractDependencies(content, ext, fileDir, rootPath);
      if (rawDeps.length > 0) {
    console.log(`File: ${node.path}, rawDeps:`, rawDeps);
  }

    const resolvedDeps: string[] = [];
    for (const dep of rawDeps) {
      const normalised = dep.replace(/\\/g, "/");
      const candidates = [
        normalised,
        normalised + ".ts",
        normalised + ".tsx",
        normalised + ".js",
        normalised + ".jsx",
        normalised + ".py",
        normalised + "/index.ts",
        normalised + "/index.tsx",
        normalised + "/index.js",
      ];
      for (const c of candidates) {
        const targetId = pathToId.get(c);
        if (targetId && targetId !== node.id) {
          resolvedDeps.push(c);
          const edgeId = `${node.id}__${targetId}`;
          if (!edgeIds.has(edgeId)) {
            edgeIds.add(edgeId);
            edges.push({ id: edgeId, source: node.id, target: targetId });
          }
          break;
        }
      }
    }

    node.dependencies = resolvedDeps;
  }

  // Stats
  const stats: RepoStats = {
    totalFiles: 0,
    totalLines: 0,
    totalDirectories: 0,
    languages: {},
  };

  for (const node of nodes) {
    if (node.nodeType === "file") {
      stats.totalFiles++;
      stats.totalLines += node.linesOfCode;
      if (node.language) {
        stats.languages[node.language] = (stats.languages[node.language] ?? 0) + 1;
      }
    } else {
      stats.totalDirectories++;
    }
  }
  console.log("Total edges found:", edges.length);
  console.log("Sample node paths:", nodes.slice(0, 3).map(n => n.path));
  console.log("PathToId sample:", [...pathToId.entries()].slice(0, 3));
  return { nodes, edges, rootPath, stats };
}