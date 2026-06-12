import React from "react";
import { Handle, Position } from "reactflow";
import { FileNode } from "@workspace/api-client-react";
import { Folder, FileCode2, FileJson, FileText, FileImage } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function FileNodeItem({ data }: { data: FileNode }) {
  const isDirectory = data.nodeType === "directory";
  const ext = data.extension?.toLowerCase();

  // Assign colors based on extension
  let colorClass = "bg-muted text-muted-foreground border-muted-foreground/30";
  let Icon = FileText;

  if (isDirectory) {
    colorClass = "bg-secondary text-secondary-foreground border-secondary-foreground/30";
    Icon = Folder;
  } else if (ext === ".ts" || ext === ".tsx") {
    colorClass = "bg-blue-500/10 text-blue-500 border-blue-500/30";
    Icon = FileCode2;
  } else if (ext === ".js" || ext === ".jsx") {
    colorClass = "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
    Icon = FileCode2;
  } else if (ext === ".py") {
    colorClass = "bg-green-500/10 text-green-500 border-green-500/30";
    Icon = FileCode2;
  } else if (ext === ".css" || ext === ".scss") {
    colorClass = "bg-pink-500/10 text-pink-500 border-pink-500/30";
    Icon = FileCode2;
  } else if (ext === ".json") {
    colorClass = "bg-purple-500/10 text-purple-500 border-purple-500/30";
    Icon = FileJson;
  } else if (ext === ".md" || ext === ".txt") {
    colorClass = "bg-slate-500/10 text-slate-400 border-slate-500/30";
    Icon = FileText;
  }

  return (
    <div className={cn(
      "px-3 py-2 rounded-md border shadow-sm flex items-center space-x-2 min-w-[120px] font-mono text-xs cursor-pointer hover:border-foreground/50 transition-colors backdrop-blur-sm",
      colorClass
    )}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-muted-foreground border-none" />
      
      <Icon className="w-4 h-4 shrink-0" />
      <div className="flex flex-col overflow-hidden">
        <span className="truncate font-semibold">{data.name}</span>
        {!isDirectory && (
          <span className="text-[10px] opacity-70">{data.linesOfCode} LoC</span>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-muted-foreground border-none" />
    </div>
  );
}
