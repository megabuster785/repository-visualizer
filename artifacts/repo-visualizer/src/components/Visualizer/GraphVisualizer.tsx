import React, { useMemo, useState, useCallback, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  NodeTypes,
} from "reactflow";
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
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Generate initial nodes and edges
  const initialNodes: Node[] = useMemo(() => {
    return analysis.nodes.map((file, i) => {
      // Basic layout algorithm: place directories higher, cluster by depth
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

  const initialEdges: Edge[] = useMemo(() => {
    return analysis.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      animated: true,
      style: { stroke: "hsl(var(--muted-foreground))", opacity: 0.5 },
    }));
  }, [analysis.edges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const selectedNodeData = useMemo(() => {
    if (!selectedNodeId) return null;
    return analysis.nodes.find((n) => n.id === selectedNodeId) || null;
  }, [selectedNodeId, analysis.nodes]);

  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="flex-1 relative h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          className="bg-background"
        >
          <Background color="hsl(var(--muted))" gap={16} />
          <Controls className="bg-card border-border fill-foreground" />
          <MiniMap 
            nodeColor={(node) => {
              const ext = (node.data as FileNode).extension;
              if ((node.data as FileNode).nodeType === 'directory') return 'hsl(var(--muted-foreground))';
              if (ext === '.ts' || ext === '.tsx') return 'hsl(var(--primary))';
              if (ext === '.js' || ext === '.jsx') return '#f59e0b';
              if (ext === '.py') return '#10b981';
              if (ext === '.css') return '#ec4899';
              return 'hsl(var(--muted-foreground))';
            }}
            maskColor="hsl(var(--background) / 0.5)"
            className="bg-card border-border"
          />
        </ReactFlow>
      </div>
      
      {selectedNodeData && (
        <NodePanel 
          node={selectedNodeData} 
          onClose={() => setSelectedNodeId(null)} 
        />
      )}
    </div>
  );
}
