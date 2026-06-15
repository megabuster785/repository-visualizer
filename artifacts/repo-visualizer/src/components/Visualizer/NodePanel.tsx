import React, { useRef, useState } from "react";
import { 
  FileNode, 
  useGetFileContent, 
  useExplainFile,
  getGetFileContentQueryKey 
} from "@workspace/api-client-react";
import { X, Loader2, Sparkles, AlertCircle, Copy, ExternalLink, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface NodePanelProps {
  node: FileNode;
  rootPath: string;
  onClose: () => void;
  onNodeSelect: (nodeId: string) => void;
}

export default function NodePanel({ node, rootPath, onClose, onNodeSelect }: NodePanelProps) {
  const isDirectory = node.nodeType === "directory";
  const absolutePath = `${rootPath}\\${node.path}`.replace(/\//g, "\\");

  const { data: fileContent, isLoading: isLoadingContent, error: contentError } = useGetFileContent(
    { path: absolutePath },
    { 
      query: { 
        enabled: !isDirectory && !!node.path,
        queryKey: getGetFileContentQueryKey({ path: absolutePath }),
        staleTime: Infinity
      } 
    }
  );

  const explainMutation = useExplainFile();
  const mutateFnRef = useRef(explainMutation.mutate);
  mutateFnRef.current = explainMutation.mutate;

  const [showExplanation, setShowExplanation] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleExplain = () => {
    if (!fileContent?.content) return;
    if (showExplanation) {
      setShowExplanation(false);
      return;
    }
    setShowExplanation(true);
    mutateFnRef.current({ 
      data: { 
        path: absolutePath, 
        content: fileContent.content 
      } 
    });
  };

  const handleCopyPath = () => {
    navigator.clipboard.writeText(absolutePath);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenInVSCode = () => {
    window.open(`vscode://file/${absolutePath}`);
  };

  // Breadcrumb from path
  const breadcrumbs = node.path.replace(/\\/g, "/").split("/").filter(Boolean);

  return (
    <div className="w-96 border-l border-border bg-card flex flex-col h-full shrink-0 shadow-xl transition-all duration-300">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0">
        <div className="font-mono text-sm font-semibold truncate pr-2" title={node.path}>
          {node.name}
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Breadcrumb Trail */}
      {breadcrumbs.length > 1 && (
        <div className="px-4 py-2 border-b border-border flex flex-wrap items-center gap-1 font-mono text-[10px] text-muted-foreground bg-muted/30">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span className="text-muted-foreground/50">/</span>}
              <span className={i === breadcrumbs.length - 1 ? "text-foreground font-semibold" : ""}>
                {crumb}
              </span>
            </span>
          ))}
        </div>
      )}

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">

          {/* Meta Info */}
          <div className="space-y-2 font-mono text-xs">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Type</span>
              <span className="col-span-2 text-foreground">{node.nodeType}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Path</span>
              <span className="col-span-2 text-foreground break-all">{node.path}</span>
            </div>
            {!isDirectory && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground">Lines</span>
                  <span className="col-span-2 text-foreground">{node.linesOfCode}</span>
                </div>
                {node.language && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Language</span>
                    <span className="col-span-2 text-foreground">{node.language}</span>
                  </div>
                )}
              </>
            )}

            {/* Copy Path & Open in VS Code */}
            <div className="flex gap-2 pt-2">
              <Button size="sm" variant="outline" className="h-7 text-xs font-mono flex-1" onClick={handleCopyPath}>
                {copied ? <Check className="w-3 h-3 mr-2 text-green-500" /> : <Copy className="w-3 h-3 mr-2" />}
                {copied ? "Copied!" : "Copy Path"}
              </Button>
              {!isDirectory && (
                <Button size="sm" variant="outline" className="h-7 text-xs font-mono flex-1" onClick={handleOpenInVSCode}>
                  <ExternalLink className="w-3 h-3 mr-2" />
                  Open in VS Code
                </Button>
              )}
            </div>
          </div>

          {/* Dependencies */}
          {node.dependencies && node.dependencies.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dependencies</h4>
              <div className="flex flex-col space-y-1">
                {node.dependencies.map((dep, i) => (
                  <div
                    key={i}
                    onClick={() => onNodeSelect(dep.replace(/[^a-zA-Z0-9_-]/g, "_"))}
                    className="font-mono text-[10px] bg-muted px-2 py-1 rounded border border-border truncate cursor-pointer hover:bg-primary/10 hover:border-primary/30 transition-colors"
                    title={dep}
                  >
                    {dep}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Explanation Section */}
          {!isDirectory && fileContent?.content && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Analysis</h4>
                <Button 
                  size="sm" 
                  variant="secondary" 
                  className="h-7 text-xs font-mono"
                  onClick={handleExplain}
                  disabled={explainMutation.isPending}
                >
                  {explainMutation.isPending ? (
                    <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                  ) : showExplanation ? (
                    <X className="w-3 h-3 mr-2" />
                  ) : (
                    <Sparkles className="w-3 h-3 mr-2 text-primary" />
                  )}
                  {showExplanation ? "Hide" : "Explain"}
                </Button>
              </div>

              {showExplanation && explainMutation.data && (
                <div className="p-3 bg-primary/5 border border-primary/20 rounded-md text-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="flex space-x-2">
                      <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span className="font-semibold text-primary">Explanation</span>
                    </div>
                    {explainMutation.data.cached && (
                      <Badge variant="outline" className="text-[10px] h-5">Cached</Badge>
                    )}
                  </div>
                  <div className="text-muted-foreground text-xs leading-relaxed whitespace-pre-wrap font-sans">
                    {explainMutation.data.explanation}
                  </div>
                </div>
              )}

              {explainMutation.error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-xs flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Failed to generate explanation.</span>
                </div>
              )}
            </div>
          )}

          {/* Content Preview */}
          {!isDirectory && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">File Content</h4>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-7 text-xs font-mono"
                  onClick={() => setShowContent(!showContent)}
                >
                  {showContent ? <X className="w-3 h-3 mr-2" /> : <span className="mr-2">{"<>"}</span>}
                  {showContent ? "Hide" : "View"}
                </Button>
              </div>
              {showContent && (
                <>
                  {isLoadingContent ? (
                    <div className="h-32 bg-muted/50 rounded flex items-center justify-center border border-border">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    </div>
                  ) : contentError ? (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-xs">
                      Failed to load content.
                    </div>
                  ) : fileContent ? (
                    <pre className="p-3 bg-[#0d1117] border border-border rounded-md overflow-x-auto text-[10px] font-mono text-gray-300 leading-tight max-h-[400px]">
                      <code>{fileContent.content}</code>
                    </pre>
                  ) : null}
                </>
              )}
            </div>
          )}

        </div>
      </ScrollArea>
    </div>
  );
}