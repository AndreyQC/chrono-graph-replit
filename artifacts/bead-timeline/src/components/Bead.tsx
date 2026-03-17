import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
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

export default function Bead({ day, isExpanded, onToggle, onFileSelect, selectedFile }: BeadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const date = parseISO(day.date);
  const dayLabel = format(date, "d");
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

  const glowColor = isExpanded ? "rgba(99,102,241,0.6)" : "rgba(6,182,212,0.4)";
  const beadColor = isExpanded
    ? "linear-gradient(135deg, #6366f1, #818cf8)"
    : "linear-gradient(135deg, #0891b2, #06b6d4)";

  return (
    <div ref={ref} className="relative flex items-start justify-center" style={{ minHeight: 56 }}>
      <div className="flex items-start w-full" style={{ maxWidth: 700 }}>
        <div className="flex flex-col items-end gap-1.5 pt-2" style={{ width: "calc(50% - 24px)" }}>
          <AnimatePresence>
            {isExpanded && day.otherFiles.map((file, i) => (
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

        <div className="flex flex-col items-center" style={{ width: 48, flexShrink: 0 }}>
          <motion.button
            onClick={hasAny ? onToggle : undefined}
            className="relative flex items-center justify-center rounded-full select-none"
            style={{
              width: 36,
              height: 36,
              background: beadColor,
              boxShadow: isExpanded
                ? `0 0 0 4px rgba(99,102,241,0.2), 0 0 20px ${glowColor}`
                : `0 0 0 2px rgba(6,182,212,0.15), 0 0 12px ${glowColor}`,
              cursor: hasAny ? "pointer" : "default",
              zIndex: 10,
            }}
            whileHover={hasAny ? { scale: 1.12 } : {}}
            whileTap={hasAny ? { scale: 0.92 } : {}}
            animate={isExpanded ? { scale: 1.1 } : { scale: 1 }}
          >
            <span
              className="font-mono font-bold"
              style={{ fontSize: 11, color: "white", lineHeight: 1 }}
            >
              {dayLabel}
            </span>

            {isExpanded && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -bottom-1 -right-1 rounded-full"
                style={{
                  width: 12,
                  height: 12,
                  background: "rgba(99,102,241,1)",
                  border: "2px solid var(--cg-bg-page)",
                }}
              />
            )}
          </motion.button>

          <div className="flex flex-col items-center mt-1 gap-0.5">
            <span
              className="font-mono uppercase tracking-widest"
              style={{ fontSize: 8, color: "var(--cg-text-legend)" }}
            >
              {weekDay}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 pt-2" style={{ width: "calc(50% - 24px)" }}>
          <AnimatePresence>
            {isExpanded && day.emailFiles.map((file, i) => (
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
