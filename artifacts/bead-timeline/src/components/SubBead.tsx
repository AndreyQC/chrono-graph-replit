import { motion } from "framer-motion";
import { Mail, FileText, File, Folder, LayoutTemplate } from "lucide-react";
import { TimelineFile } from "../lib/parseTimeline";

interface SubBeadProps {
  file: TimelineFile;
  index: number;
  side: "left" | "right";
  onClick: (file: TimelineFile) => void;
  selected: boolean;
}

function getIcon(file: TimelineFile) {
  if (file.isDir) return <Folder className="w-3.5 h-3.5" />;
  if (file.ext === ".eml") return <Mail className="w-3.5 h-3.5" />;
  if (file.ext === ".md" || file.ext === ".txt") return <FileText className="w-3.5 h-3.5" />;
  if (file.ext === ".pptx") return <LayoutTemplate className="w-3.5 h-3.5" />;
  return <File className="w-3.5 h-3.5" />;
}

function getColor(file: TimelineFile, selected: boolean): string {
  if (selected) return "rgba(99,102,241,0.9)";
  if (file.ext === ".eml") return "rgba(6,182,212,0.7)";
  if (file.ext === ".md") return "rgba(16,185,129,0.7)";
  if (file.ext === ".txt") return "rgba(245,158,11,0.7)";
  if (file.ext === ".pptx") return "rgba(239,68,68,0.7)";
  if (file.isDir) return "rgba(168,85,247,0.7)";
  return "rgba(100,116,139,0.7)";
}

function getTextColor(file: TimelineFile, selected: boolean): string {
  if (selected) return "rgb(199,210,254)";
  if (file.ext === ".eml") return "rgb(103,232,249)";
  if (file.ext === ".md") return "rgb(110,231,183)";
  if (file.ext === ".txt") return "rgb(252,211,77)";
  if (file.ext === ".pptx") return "rgb(252,165,165)";
  if (file.isDir) return "rgb(216,180,254)";
  return "rgb(148,163,184)";
}

export default function SubBead({ file, index, side, onClick, selected }: SubBeadProps) {
  const isRight = side === "right";
  const color = getColor(file, selected);
  const textColor = getTextColor(file, selected);
  const lineLength = 60 + index * 8;

  return (
    <motion.div
      initial={{ opacity: 0, x: isRight ? -20 : 20, scaleX: 0 }}
      animate={{ opacity: 1, x: 0, scaleX: 1 }}
      exit={{ opacity: 0, x: isRight ? -20 : 20, scaleX: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25, ease: "easeOut" }}
      className={`flex items-center gap-0 ${isRight ? "flex-row" : "flex-row-reverse"}`}
      style={{ transformOrigin: isRight ? "left" : "right" }}
    >
      <div
        style={{
          width: lineLength,
          height: 1,
          background: `linear-gradient(${isRight ? "to right" : "to left"}, transparent, ${color})`,
          flexShrink: 0,
        }}
      />

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onClick(file)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-mono cursor-pointer select-none transition-all"
        style={{
          background: selected
            ? "rgba(99,102,241,0.15)"
            : "var(--cg-subbead-bg)",
          border: `1px solid ${color}`,
          color: textColor,
          maxWidth: 180,
          backdropFilter: "blur(8px)",
          boxShadow: selected ? `0 0 12px ${color}` : "none",
        }}
      >
        <span style={{ color, flexShrink: 0 }}>{getIcon(file)}</span>
        <span className="truncate leading-tight" title={file.name}>
          {file.name.length > 24 ? file.name.slice(0, 24) + "…" : file.name}
        </span>
      </motion.button>
    </motion.div>
  );
}
