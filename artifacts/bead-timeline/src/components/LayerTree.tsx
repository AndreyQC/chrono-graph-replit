import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, FileText, File, LayoutTemplate, ChevronDown, Clock, HardDrive, FolderOpen } from "lucide-react";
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

function shortName(name: string, maxLen = 28): string {
  return name.length > maxLen ? name.slice(0, maxLen) + "…" : name;
}

function formatSize(bytes?: number): string {
  if (bytes == null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatMtime(iso?: string): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    const date = d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
    const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    return `${date}  ${time}`;
  } catch {
    return iso;
  }
}

function shortPath(fullPath: string): string {
  // Show last 2–3 segments for readability
  const parts = fullPath.replace(/\\/g, "/").split("/").filter(Boolean);
  if (parts.length <= 3) return fullPath;
  return "…/" + parts.slice(-3).join("/");
}

export default function LayerTree({ files, color, glow, width }: LayerTreeProps) {
  const [openPath, setOpenPath] = useState<string | null>(null);

  if (files.length === 0) return null;

  const w = width ?? 200;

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
          style={{ width: w, borderLeft: `2px solid ${color}` }}
        >
          {files.map((file, i) => {
            const isOpen = openPath === file.path;
            return (
              <motion.div
                key={file.path}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03, duration: 0.15 }}
              >
                {/* File row — clickable */}
                <button
                  className="flex items-center gap-1.5 w-full px-1.5 py-1 rounded text-xs font-mono text-left select-none transition-all"
                  style={{
                    color,
                    background: isOpen ? `${glow}28` : `${glow}14`,
                    border: `1px solid ${isOpen ? color + "60" : "transparent"}`,
                    cursor: "pointer",
                  }}
                  title={file.path}
                  onClick={() => setOpenPath(isOpen ? null : file.path)}
                >
                  <span style={{ opacity: 0.7, flexShrink: 0 }}>{getIcon(file.ext)}</span>
                  <span className="truncate flex-1">{shortName(file.name)}</span>
                  <ChevronDown
                    className="w-3 h-3 flex-shrink-0 transition-transform"
                    style={{
                      opacity: 0.6,
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </button>

                {/* Properties panel */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      style={{ overflow: "hidden" }}
                    >
                      <div
                        className="flex flex-col gap-1 mt-0.5 mb-1 ml-1 px-2 py-1.5 rounded text-xs font-mono"
                        style={{
                          background: `${glow}10`,
                          border: `1px solid ${color}30`,
                          color: "var(--cg-text-legend)",
                        }}
                      >
                        {/* Path */}
                        <div className="flex items-start gap-1.5">
                          <FolderOpen
                            className="w-3 h-3 flex-shrink-0 mt-0.5"
                            style={{ color, opacity: 0.7 }}
                          />
                          <span
                            className="break-all leading-tight"
                            title={file.path}
                            style={{ fontSize: 9 }}
                          >
                            {shortPath(file.path)}
                          </span>
                        </div>
                        {/* Size */}
                        <div className="flex items-center gap-1.5">
                          <HardDrive
                            className="w-3 h-3 flex-shrink-0"
                            style={{ color, opacity: 0.7 }}
                          />
                          <span style={{ fontSize: 10 }}>{formatSize(file.size)}</span>
                        </div>
                        {/* Mtime */}
                        <div className="flex items-center gap-1.5">
                          <Clock
                            className="w-3 h-3 flex-shrink-0"
                            style={{ color, opacity: 0.7 }}
                          />
                          <span style={{ fontSize: 10 }}>{formatMtime(file.mtime)}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
