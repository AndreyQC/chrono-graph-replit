import { motion, AnimatePresence } from "framer-motion";
import { Mail, FileText, File, LayoutTemplate } from "lucide-react";
import { TimelineFile } from "../lib/parseTimeline";

interface LayerTreeProps {
  files: TimelineFile[];
  color: string;
  glow: string;
  width?: number;
}

function getIcon(ext: string) {
  if (ext === ".eml") return <Mail className="w-3 h-3" />;
  if (ext === ".md" || ext === ".txt") return <FileText className="w-3 h-3" />;
  if (ext === ".pptx") return <LayoutTemplate className="w-3 h-3" />;
  return <File className="w-3 h-3" />;
}

function shortName(name: string): string {
  return name.length > 32 ? name.slice(0, 32) + "…" : name;
}

export default function LayerTree({ files, color, glow, width }: LayerTreeProps) {
  if (files.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0, y: -4 }}
        animate={{ opacity: 1, height: "auto", y: 0 }}
        exit={{ opacity: 0, height: 0, y: -4 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        style={{ overflow: "hidden" }}
      >
        <div
          className="flex flex-col gap-0.5 mt-1 pl-2 py-1"
          style={{
            width: width ?? 132,
            borderLeft: `2px solid ${color}`,
          }}
        >
          {files.map((file, i) => (
            <motion.div
              key={file.path}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.15 }}
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded text-xs font-mono"
              style={{
                color,
                background: `${glow}18`,
              }}
              title={file.name}
            >
              <span style={{ opacity: 0.7, flexShrink: 0 }}>{getIcon(file.ext)}</span>
              <span className="truncate" style={{ maxWidth: 200 }}>
                {shortName(file.name)}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
