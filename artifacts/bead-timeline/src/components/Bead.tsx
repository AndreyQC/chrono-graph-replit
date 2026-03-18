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
const HEX_CLIP = "polygon(5% 0%, 95% 0%, 100% 50%, 95% 100%, 5% 100%, 0% 50%)";

export default function Bead({ day, isExpanded, onToggle, onFileSelect, selectedFile }: BeadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const date = parseISO(day.date);
  const weekDay = format(date, "EEE", { locale: ru });

  const hasEmail = day.emailFiles.length > 0;
  const hasOther = day.otherFiles.length > 0;
  const hasAny = hasEmail || hasOther;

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

        {/* center — hexagon bead */}
        <div
          className="flex flex-col items-center"
          style={{ width: CENTER_W, flexShrink: 0 }}
        >
          <motion.button
            onClick={hasAny ? onToggle : undefined}
            className="relative flex items-center justify-center select-none"
            style={{
              width: HEX_W,
              height: HEX_H,
              background: beadGradient,
              clipPath: HEX_CLIP,
              cursor: hasAny ? "pointer" : "default",
              zIndex: 10,
              filter: isExpanded
                ? `drop-shadow(0 0 8px ${glowColor})`
                : `drop-shadow(0 0 5px ${glowColor})`,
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
