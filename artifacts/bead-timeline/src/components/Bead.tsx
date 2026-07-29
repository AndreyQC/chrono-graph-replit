import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { parseISO, format } from "date-fns";
import { ru } from "date-fns/locale";
import { TimelineDay, TimelineFile } from "../lib/parseTimeline";
import SubBead from "./SubBead";

interface BeadProps {
  day: TimelineDay;
  isExpanded: boolean;
  onToggle: () => void;
  onFileSelect: (file: TimelineFile) => void;
  selectedFile: TimelineFile | null;
}

const HEX_W = 132;
const HEX_H = 36;
const CENTER_W = 148;

// Layer bead definitions: highest value (gold) → lowest (raw)
const LAYERS = [
  {
    key: "hasGold" as const,
    label: "gold",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.7)",
    bg: "linear-gradient(135deg, #d97706, #f59e0b, #fbbf24)",
  },
  {
    key: "hasSilver" as const,
    label: "silver",
    color: "#94a3b8",
    glow: "rgba(148,163,184,0.6)",
    bg: "linear-gradient(135deg, #64748b, #94a3b8, #cbd5e1)",
  },
  {
    key: "hasBronze" as const,
    label: "bronze",
    color: "#b45309",
    glow: "rgba(180,83,9,0.6)",
    bg: "linear-gradient(135deg, #92400e, #b45309, #d97706)",
  },
  {
    key: "hasRaw" as const,
    label: "raw",
    color: "#475569",
    glow: "rgba(71,85,105,0.6)",
    bg: "linear-gradient(135deg, #0f172a, #1e293b, #334155)",
  },
] as const;

const DOT_SIZE = 10;
const DOT_CLIP = "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)";

export default function Bead({ day, isExpanded, onToggle, onFileSelect, selectedFile }: BeadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const date = parseISO(day.date);
  const weekDay = format(date, "EEE", { locale: ru });

  const hasEmail = day.emailFiles.length > 0;
  const hasOther = day.otherFiles.length > 0;
  const hasFiles = hasEmail || hasOther;
  const hasLayers = day.hasGold || day.hasSilver || day.hasBronze || day.hasRaw;
  const hasAny = hasFiles || hasLayers;

  if (!day.active) {
    return (
      <div className="relative flex items-center justify-center" style={{ height: 28 }}>
        <div
          className="rounded-full"
          style={{
            width: 6,
            height: 6,
            background: "var(--cg-bead-empty-bg)",
            border: "1px solid var(--cg-bead-empty-border)",
          }}
        />
      </div>
    );
  }

  const glowColor = isExpanded ? "rgba(99,102,241,0.7)" : "rgba(6,182,212,0.5)";
  const beadGradient = isExpanded
    ? "linear-gradient(135deg, #4f52d3, #6366f1, #818cf8)"
    : "linear-gradient(135deg, #0891b2, #06b6d4, #22d3ee)";

  const activeLayers = LAYERS.filter((l) => day[l.key]);

  return (
    <div ref={ref} className="relative flex items-start justify-center" style={{ minHeight: 60 }}>
      <div className="flex items-start w-full" style={{ maxWidth: 700 }}>
        {/* left — other files */}
        <div
          className="flex flex-col items-end gap-1.5 pt-2"
          style={{ width: `calc(50% - ${CENTER_W / 2}px)` }}
        >
          <AnimatePresence>
            {isExpanded &&
              day.otherFiles.map((file, i) => (
                <SubBead
                  key={file.path}
                  file={file}
                  index={i}
                  side="left"
                  onClick={onFileSelect}
                  selected={selectedFile?.path === file.path}
                />
              ))}
          </AnimatePresence>
        </div>

        {/* center — hexagon bead + layer dots */}
        <div
          className="flex flex-col items-center"
          style={{ width: CENTER_W, flexShrink: 0 }}
        >
          {/* Bead + vertical layer dots on the right */}
          <div className="flex items-center gap-1.5">
            <motion.button
              onClick={hasAny ? onToggle : undefined}
              className="relative flex items-center justify-center select-none"
              style={{
                width: HEX_W,
                height: HEX_H,
                background: beadGradient,
                borderRadius: 10,
                cursor: hasAny ? "pointer" : "default",
                zIndex: 10,
                boxShadow: isExpanded
                  ? `0 0 12px ${glowColor}`
                  : `0 0 6px ${glowColor}`,
              }}
              whileHover={hasAny ? { scale: 1.06 } : {}}
              whileTap={hasAny ? { scale: 0.94 } : {}}
              animate={isExpanded ? { scale: 1.07 } : { scale: 1 }}
            >
              <span
                className="font-mono font-bold tracking-wider"
                style={{ fontSize: 10, color: "white", letterSpacing: "0.05em" }}
              >
                {day.date}
              </span>

              {isExpanded && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -bottom-1 -right-2 rounded-full"
                  style={{
                    width: 10,
                    height: 10,
                    background: "#6366f1",
                    border: "2px solid var(--cg-bg-page)",
                  }}
                />
              )}
            </motion.button>

            {/* Layer sub-beads — vertical column to the right */}
            {activeLayers.length > 0 && (
              <div className="flex flex-col gap-1">
                {activeLayers.map((layer, i) => (
                  <motion.div
                    key={layer.key}
                    title={layer.label}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.04, duration: 0.2 }}
                    style={{
                      width: DOT_SIZE,
                      height: DOT_SIZE,
                      background: layer.bg,
                      clipPath: DOT_CLIP,
                      filter: `drop-shadow(0 0 3px ${layer.glow})`,
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <span
            className="font-mono uppercase tracking-widest mt-1"
            style={{ fontSize: 8, color: "var(--cg-text-legend)" }}
          >
            {weekDay}
          </span>
        </div>

        {/* right — email files */}
        <div
          className="flex flex-col gap-1.5 pt-2"
          style={{ width: `calc(50% - ${CENTER_W / 2}px)` }}
        >
          <AnimatePresence>
            {isExpanded &&
              day.emailFiles.map((file, i) => (
                <SubBead
                  key={file.path}
                  file={file}
                  index={i}
                  side="right"
                  onClick={onFileSelect}
                  selected={selectedFile?.path === file.path}
                />
              ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
