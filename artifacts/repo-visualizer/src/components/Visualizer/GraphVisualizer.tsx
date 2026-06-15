import React, { useMemo, useState, useCallback, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  Node,
  Edge,
  useNodesState,
  NodeTypes,
} from "reactflow";
import { domToBlob } from "modern-screenshot";
import { AnalysisResult, FileNode } from "@workspace/api-client-react";
import FileNodeItem from "./FileNodeItem";
import NodePanel from "./NodePanel";

const nodeTypes: NodeTypes = {
  fileNode: FileNodeItem,
};

interface GraphVisualizerProps {
  analysis: AnalysisResult;
}

export default function GraphVisualizer({ analysis }: GraphVisualizerProps) {
  const rootPath = analysis.rootPath;
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);

  const initialNodes: Node[] = useMemo(() => {
    return (analysis?.nodes ?? []).map((file, i) => {
      const x = (i % 10) * 200 + (Math.random() * 50);
      const y = file.depth * 150 + (Math.floor(i / 10) * 100);
      return {
        id: file.id,
        type: "fileNode",
        position: { x, y },
        data: file,
      };
    });
  }, [analysis.nodes]);

  const allEdges = useMemo(() => {
    return (analysis?.edges ?? []).map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      animated: true,
      style: { stroke: "#3b82f6", opacity: 0.8 },
    }));
  }, [analysis.edges]);

  const edges = useMemo(() => {
    if (!selectedNodeId) return [];
    return allEdges.filter(
      e => e.source === selectedNodeId || e.target === selectedNodeId
    );
  }, [selectedNodeId, allEdges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);

  useEffect(() => {
    if (!selectedNodeId) {
      setNodes(ns => ns.map(n => ({
        ...n,
        style: { opacity: 1 },
        selected: false,
      })));
      return;
    }

    const connectedIds = new Set<string>();
    connectedIds.add(selectedNodeId);
    edges.forEach(e => {
      connectedIds.add(e.source);
      connectedIds.add(e.target);
    });

    setNodes(ns => ns.map(n => ({
      ...n,
      selected: n.id === selectedNodeId,
      style: {
        opacity: connectedIds.has(n.id) ? 1 : 0.15,
      },
    })));
  }, [selectedNodeId, edges]);

  useEffect(() => {
    if (!search) {
      setNodes(ns => ns.map(n => ({
        ...n,
        style: { ...n.style, opacity: selectedNodeId ? n.style?.opacity : 1 }
      })));
      return;
    }
    setNodes(ns => ns.map(n => ({
      ...n,
      style: {
        opacity: (n.data as FileNode).name.toLowerCase().includes(search.toLowerCase()) ? 1 : 0.1
      }
    })));
  }, [search]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(prev => prev === node.id ? null : node.id);
  }, []);

  const selectedNodeData = useMemo(() => {
    if (!selectedNodeId) return null;
    return analysis.nodes.find((n) => n.id === selectedNodeId) || null;
  }, [selectedNodeId, analysis.nodes]);

  const handleExportImage = async () => {
    setExporting(true);
    try {
      const flowEl = document.querySelector(".react-flow") as HTMLElement;
      if (!flowEl) return;

      const blob = await domToBlob(flowEl, {
        scale: 2,
        quality: 1,
      });

      if (!blob) return;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "repo-graph.png";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="flex-1 relative h-full min-w-0">

        {/* Search Bar */}
        <div className="absolute top-3 left-3 z-10 w-64">
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-1.5 text-xs font-mono rounded border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Export Button */}
        <div className="absolute top-3 right-3 z-10">
          <button
            onClick={handleExportImage}
            disabled={exporting}
            className="px-3 py-1.5 text-xs font-mono rounded border border-border bg-card text-foreground hover:bg-muted transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {exporting ? (
              <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
            )}
            {exporting ? "Exporting..." : "Export PNG"}
          </button>
        </div>

        {!selectedNodeId && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 text-[10px] font-mono text-muted-foreground bg-card border border-border px-3 py-1 rounded-full">
            Click a node to see its connections
          </div>
        )}

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          panOnScroll={true}
          zoomOnScroll={false}
          minZoom={0.1}
          maxZoom={2}
          className="bg-background"
        >
          <Background color="#1e293b" gap={16} />
          <Controls className="bg-card border-border fill-foreground" />
        </ReactFlow>
      </div>

      {selectedNodeData && (
        <NodePanel
          node={selectedNodeData}
          rootPath={rootPath}
          onClose={() => setSelectedNodeId(null)}
          onNodeSelect={(id) => {
            setSelectedNodeId(id);
            setNodes(ns => ns.map(n => ({
              ...n,
              selected: n.id === id,
            })));
          }}
        />
      )}
    </div>
  );
}