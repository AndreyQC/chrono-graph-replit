import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { motion } from "framer-motion";
import { TimelineDay, TimelineFile } from "../lib/parseTimeline";
import Bead from "./Bead";
import FilePreview from "./FilePreview";

interface TimelineProps {
  days: TimelineDay[];
}

interface MonthGroup {
  label: string;
  startIndex: number;
}

export default function Timeline({ days }: TimelineProps) {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<TimelineFile | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [stickyHeader, setStickyHeader] = useState<string>("");

  const monthGroups: MonthGroup[] = [];
  days.forEach((day, i) => {
    const label = format(parseISO(day.date), "LLLL yyyy", { locale: ru });
    if (monthGroups.length === 0 || monthGroups[monthGroups.length - 1].label !== label) {
      monthGroups.push({ label, startIndex: i });
    }
  });

  const dayRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;

    let currentMonth = "";
    for (let i = 0; i < days.length; i++) {
      const el = dayRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top - containerTop <= 60) {
        currentMonth = format(parseISO(days[i].date), "LLLL yyyy", { locale: ru });
      }
    }
    setStickyHeader(currentMonth);
  }, [days]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    const lastActive = [...days].reverse().find((d) => d.active);
    if (lastActive) {
      const idx = days.findIndex((d) => d.date === lastActive.date);
      const el = dayRefs.current[idx];
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
      }
    }
  }, [days]);

  const handleToggle = (date: string) => {
    setExpandedDate((prev) => (prev === date ? null : date));
    setSelectedFile(null);
  };

  const handleFileSelect = (file: TimelineFile) => {
    setSelectedFile((prev) => (prev?.path === file.path ? null : file));
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0a0f1a" }}>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto relative"
        style={{
          paddingRight: selectedFile ? 384 : 0,
          transition: "padding-right 0.3s ease",
        }}
      >
        <div className="sticky top-0 z-30 flex justify-center pointer-events-none" style={{ height: 0 }}>
          <motion.div
            animate={{ opacity: stickyHeader ? 1 : 0, y: stickyHeader ? 0 : -8 }}
            className="pointer-events-none mt-4 px-4 py-1.5 rounded-full font-mono text-xs tracking-widest uppercase"
            style={{
              background: "rgba(13,17,23,0.92)",
              border: "1px solid rgba(99,102,241,0.3)",
              color: "rgba(199,210,254,0.9)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
            }}
          >
            {stickyHeader}
          </motion.div>
        </div>

        <div className="flex flex-col items-center" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <div className="relative w-full" style={{ maxWidth: 700 }}>
            <div
              className="absolute left-1/2 top-0 bottom-0"
              style={{
                width: 1,
                transform: "translateX(-50%)",
                background: "linear-gradient(to bottom, transparent, rgba(30,41,59,0.9) 5%, rgba(51,65,85,0.5) 50%, rgba(30,41,59,0.9) 95%, transparent)",
              }}
            />

            <div className="relative flex flex-col">
              {(() => {
                const elements: ReactNode[] = [];
                let monthGroupIdx = 0;

                days.forEach((day, i) => {
                  const label = format(parseISO(day.date), "LLLL yyyy", { locale: ru });
                  if (
                    monthGroups[monthGroupIdx] &&
                    monthGroups[monthGroupIdx].startIndex === i
                  ) {
                    elements.push(
                      <div
                        key={`month-${label}`}
                        className="flex justify-center py-4"
                        style={{ position: "relative", zIndex: 5 }}
                      >
                        <div
                          className="px-4 py-1 rounded-full font-mono text-xs tracking-widest uppercase"
                          style={{
                            background: "rgba(13,17,23,0.95)",
                            border: "1px solid rgba(51,65,85,0.6)",
                            color: "rgba(100,116,139,0.9)",
                          }}
                        >
                          {label}
                        </div>
                      </div>
                    );
                    monthGroupIdx++;
                  }

                  elements.push(
                    <div
                      key={day.date}
                      ref={(el) => { dayRefs.current[i] = el; }}
                    >
                      <Bead
                        day={day}
                        isExpanded={expandedDate === day.date}
                        onToggle={() => handleToggle(day.date)}
                        onFileSelect={handleFileSelect}
                        selectedFile={selectedFile}
                      />
                    </div>
                  );
                });

                return elements;
              })()}
            </div>
          </div>
        </div>
      </div>

      <FilePreview file={selectedFile} onClose={() => setSelectedFile(null)} />
    </div>
  );
}
