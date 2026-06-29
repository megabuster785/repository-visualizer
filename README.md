# Repository Structure Analysis and Visualization System

A developer tool that scans any local repository and generates an interactive visual map of its files, dependencies, and code complexity metrics. Built to solve the real problem of navigating unfamiliar codebases — instead of clicking through folders blindly, you get a complete dependency graph instantly, with AI-powered explanations for any file on demand.

## Features

- **Interactive Dependency Graph**: Every file in the repository is rendered as a draggable node on an infinite canvas. Clicking any node highlights all files it depends on, extracted directly from import statements via static analysis — no code execution required.
- **AI-Powered File Explanation**: Click any node and hit Explain to get a plain English summary of what that file does, powered by Google Gemini.
- **VS Code Integration**: Open any file directly in VS Code from the UI with a single click, using the native `vscode://` URI scheme.
- **File Content Viewer**: Read the full source code of any file inside the tool without switching to an editor.
- **Search**: Find any file node instantly by name across large repositories.
- **README Generator**: Automatically generates a professional README.md for any scanned repository based on its file structure, languages, and stats.
- **Export Graph**: Export the dependency graph as an image for documentation or team sharing.
- **AI Response Caching**: AI explanations are cached using a content hash per file. The same file is never re-analyzed unless its content changes, keeping API usage minimal.
- **Lines of Code Metric**: Each node displays the LoC count, making it easy to spot bloated files at a glance.
- **Multi-repo Support**: Scan a different repository at any time without restarting — just enter a new path and hit Scan.

## Tech Stack

- **Backend**: Node.js, Express.js, TypeScript
- **Frontend**: React, TypeScript, Vite, React Flow, Shadcn UI, Tailwind CSS
- **AI**: Google Gemini API (`@google/genai`)
- **Package Manager**: pnpm (monorepo with pnpm workspaces)

## Project Structure


├── artifacts/

│   ├── api-server/          # Backend — file traversal, dependency parsing, AI integration

│   │   └── src/

│   │       ├── lib/

│   │       │   ├── analyzer.ts    # Core directory traversal and dependency extraction

│   │       │   └── aiCache.ts     # Content-hash based caching for AI responses

│   │       └── routes/

│   │           ├── analyze.ts     # POST /api/v1/analyze — scans a repo and returns nodes/edges

│   │           ├── explain.ts     # POST /api/v1/explain — returns AI explanation for a file

│   │           ├── readme.ts      # POST /api/v1/readme — generates README from repo stats

│   │           └── health.ts      # GET /api/v1/health — health check

│   ├── repo-visualizer/     # Main frontend — interactive graph visualization

│   └── mockup-sandbox/      # UI component development sandbox

├── lib/

│   ├── api-client-react/    # Auto-generated React API client

│   ├── api-spec/            # OpenAPI specification

│   ├── api-zod/             # Auto-generated Zod validation schemas

│   └── db/                  # Drizzle ORM schema and config

├── start.ps1                # Windows startup script (launches all three servers)

├── pnpm-workspace.yaml

└── tsconfig.base.json
## Prerequisites

- Node.js v18 or higher
- pnpm v8 or higher (`npm install -g pnpm`)
- VS Code (optional, for open-in-editor feature)
- A Google Gemini API key

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd <repository-name>
```

2. Install all dependencies from the root:
```bash
pnpm install
```

3. Build the backend:
```bash
cd artifacts/api-server
pnpm build
cd ../..
```

## Running the Project

### Windows (Recommended)

A single PowerShell script starts all three servers automatically:

```powershell
.\start.ps1
```

This launches:
- Backend API on `http://localhost:3000`
- Mockup Sandbox on `http://localhost:3001`
- Repo Visualizer on `http://localhost:3003`

The browser will open automatically at `http://localhost:3003` after a few seconds.

The script requires a Gemini API key. It is already configured inside `start.ps1`. If you need to use your own key, open `start.ps1` and replace the value of `GEMINI_API_KEY`.

### Manual (Any OS)

Open three separate terminals and run:

Terminal 1 — Backend:
```bash
cd artifacts/api-server
$env:PORT=3000
$env:GEMINI_API_KEY=your_key_here
node --enable-source-maps ./dist/index.mjs
```

Terminal 2 — Mockup Sandbox:
```bash
cd artifacts/mockup-sandbox
$env:PORT=3001
pnpm run dev
```

Terminal 3 — Repo Visualizer:
```bash
cd artifacts/repo-visualizer
$env:PORT=3003
pnpm run dev
```

Then open `http://localhost:3003` in your browser.

## Usage

1. Open `http://localhost:3003`
2. Enter the full local path of any repository on your machine
3. Hit Scan
4. The dependency graph renders — every file is a node, every import relationship is an edge
5. Click any node to highlight its dependencies
6. Use the side panel to view file content, get an AI explanation, or open the file in VS Code
7. Use Search to find a specific file by name
8. Use Generate README to auto-generate documentation for the scanned repo
9. Use Export to save the graph as an image
10. To analyze a different repo, enter a new path and hit Scan again

## Assumptions and Additional Features

**Assumptions:**
- The tool is designed for local repositories only. The path entered must be accessible on the machine running the backend.
- Dependency extraction is done via static analysis of import and require statements. Dynamic imports or runtime-resolved paths may not be captured.
- The tool currently supports TypeScript, JavaScript, and Python import patterns for dependency detection.
- The Gemini API key must be valid and have sufficient quota for AI features to work.

**Additional Features beyond requirements:**
- VS Code integration — open any file directly from the graph UI into your editor
- File content viewer — read source code without leaving the tool
- README generation — auto-generate project documentation from repo stats
- Graph export — save the visualization as an image
- Multi-repo support — switch between repositories without restarting
- AI response caching with content hashing — zero redundant API calls
<img width="1280" height="625" alt="image" src="https://github.com/user-attachments/assets/103a71cd-d0a0-49a2-9f5a-ce0dbc8b616a" />
<img width="1280" height="625" alt="image" src="https://github.com/user-attachments/assets/f079b0b4-f0ee-4053-9c18-47d751eefa68" />
<img width="1279" height="607" alt="image" src="https://github.com/user-attachments/assets/63853272-e2b2-408c-bce3-fc3a52e09404" />
<img width="1271" height="570" alt="image" src="https://github.com/user-attachments/assets/7cf4b2da-41e6-4ffc-97fd-6daa5ae45db4" />










## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/analyze | Scan a repository and return nodes and edges |
| POST | /api/v1/explain | Get AI explanation for a specific file |
| POST | /api/v1/readme | Generate a README for the scanned repository |
| GET | /api/v1/health | Health check | give more dteailed readme file
