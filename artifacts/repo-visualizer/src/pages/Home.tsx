import React, { useState } from "react";
import { useAnalyzeRepo, getAnalyzeRepoQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";
import GraphVisualizer from "@/components/Visualizer/GraphVisualizer";

export default function Home() {
  const [repoPath, setRepoPath] = useState("");
  const [submittedPath, setSubmittedPath] = useState("");

  const { data: analysis, isLoading, error } = useAnalyzeRepo(
    { path: submittedPath },
    { query: { enabled: !!submittedPath, queryKey: getAnalyzeRepoQueryKey({ path: submittedPath }) } }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (repoPath.trim()) {
      setSubmittedPath(repoPath.trim());
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden">
      {!submittedPath && !isLoading && !analysis ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
          <div className="max-w-md w-full text-center space-y-2">
            <h1 className="text-3xl font-mono font-bold tracking-tight text-foreground">
              RepoVisualizer
            </h1>
            <p className="text-muted-foreground text-sm font-mono">
              Analyze your codebase architecture.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="w-full max-w-md flex space-x-2">
            <Input
              value={repoPath}
              onChange={(e) => setRepoPath(e.target.value)}
              placeholder="/path/to/your/repo"
              className="font-mono"
            />
            <Button type="submit">
              <Search className="w-4 h-4 mr-2" />
              Analyze
            </Button>
          </form>
        </div>
      ) : (
        <div className="flex flex-col h-full w-full">
          {/* Header */}
          <div className="h-14 border-b border-border flex items-center px-4 justify-between bg-card shrink-0">
            <div className="flex items-center space-x-4">
              <span className="font-mono font-bold">RepoVisualizer</span>
              {submittedPath && (
                <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  {submittedPath}
                </span>
              )}
            </div>
            {analysis?.stats && (
              <div className="flex items-center space-x-4 text-xs font-mono text-muted-foreground">
                <div>Files: <span className="text-foreground">{analysis.stats.totalFiles}</span></div>
                <div>Lines: <span className="text-foreground">{analysis.stats.totalLines}</span></div>
                <div>Dirs: <span className="text-foreground">{analysis.stats.totalDirectories}</span></div>
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex space-x-2">
              <Input
                value={repoPath}
                onChange={(e) => setRepoPath(e.target.value)}
                placeholder="/path/to/your/repo"
                className="font-mono h-8 text-xs w-64"
              />
              <Button type="submit" size="sm" variant="secondary" className="h-8">
                Scan
              </Button>
            </form>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex overflow-hidden relative">
            {isLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 text-muted-foreground bg-background/50 backdrop-blur-sm z-50">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="font-mono text-sm">Analyzing repository...</span>
              </div>
            ) : error ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-background z-50">
                <div className="text-destructive font-mono bg-destructive/10 p-4 rounded border border-destructive/20 max-w-lg text-center">
                  Error analyzing repository: {(error as any)?.message || 'Unknown error'}
                </div>
                <Button variant="outline" onClick={() => setSubmittedPath("")}>Reset</Button>
              </div>
            ) : analysis ? (
              <GraphVisualizer analysis={analysis} />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
