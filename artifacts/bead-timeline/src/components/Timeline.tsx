import { useState, useRef, useEffect, useCallback, useMemo, type ReactNode } from "react";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { motion } from "framer-motion";
import { TimelineDay, TimelineFile } from "../lib/parseTimeline";
import Bead from "./Bead";
import FilePreview from "./FilePreview";

const EMPTY_DAY_HEIGHT = 28;
const COLLAPSE_THRESHOLD = 5;

interface TimelineProps {
  days: TimelineDay[];
  onRegisterScrollFn?: (fn: (date: string) => void) => void;
}

type Segment =
  | { kind: "active"; day: TimelineDay }
  | { kind: "empty"; day: TimelineDay }
  | { kind: "collapsed"; count: number; firstDate: string; lastDate: string };

function buildSegments(days: TimelineDay[]): Segment[] {
  const result: Segment[] = [];
  let i = 0;
  while (i < days.length) {
    if (days[i].active) {
      result.push({ kind: "active", day: days[i] });
      i++;
    } else {
      let j = i;
      while (j < days.length && !days[j].active) j++;
      const count = j - i;
      if (count > COLLAPSE_THRESHOLD) {
        result.push({ kind: "collapsed", count, firstDate: days[i].date, lastDate: days[j - 1].date });
      } else {
        for (let k = i; k < j; k++) {
          result.push({ kind: "empty", day: days[k] });
        }
      }
      i = j;
    }
  }
  return result;
}

export default function Timeline({ days, onRegisterScrollFn }: TimelineProps) {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<TimelineFile | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [stickyHeader, setStickyHeader] = useState<string>("");
  const beadRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const segments = useMemo(() => buildSegments(days), [days]);

  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let current = "";
    beadRefs.current.forEach((el, date) => {
      const rect = el.getBoundingClientRect();
      if (rect.top - containerTop <= 60) {
        current = format(parseISO(date), "LLLL yyyy", { locale: ru });
      }
    });
    setStickyHeader(current);
  }, []);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    const firstActive = days.find((d) => d.active);
    if (firstActive) {
      const el = beadRefs.current.get(firstActive.date);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
    }
  }, [days]);

  useEffect(() => {
    onRegisterScrollFn?.((date: string) => {
      const el = beadRefs.current.get(date);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggle = (date: string) => {
    setExpandedDate((prev) => (prev === date ? null : date));
    setSelectedFile(null);
  };

  const handleFileSelect = (file: TimelineFile) => {
    setSelectedFile((prev) => (prev?.path === file.path ? null : file));
  };

  // Build rendered elements from segments, tracking month boundaries
  const elements: ReactNode[] = [];
  let lastMonthLabel = "";

  segments.forEach((seg, si) => {
    const dateForMonth =
      seg.kind === "collapsed" ? seg.firstDate : seg.day.date;
    const monthLabel = format(parseISO(dateForMonth), "LLLL yyyy", { locale: ru });

    if (monthLabel !== lastMonthLabel) {
      elements.push(
        <div
          key={`month-${monthLabel}-${si}`}
          className="flex justify-center py-4"
          style={{ position: "relative", zIndex: 5 }}
        >
          <div
            className="px-4 py-1 rounded-full font-mono text-xs tracking-widest uppercase"
            style={{
              background: "var(--cg-month-bg)",
              border: "1px solid var(--cg-month-border)",
              color: "var(--cg-month-text)",
            }}
          >
            {monthLabel}
          </div>
        </div>
      );
      lastMonthLabel = monthLabel;
    }

    if (seg.kind === "active") {
      elements.push(
        <div
          key={seg.day.date}
          ref={(el) => {
            if (el) beadRefs.current.set(seg.day.date, el);
            else beadRefs.current.delete(seg.day.date);
          }}
        >
          <Bead
            day={seg.day}
            isExpanded={expandedDate === seg.day.date}
            onToggle={() => handleToggle(seg.day.date)}
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
          />
        </div>
      );
    } else if (seg.kind === "empty") {
      elements.push(
        <div
          key={seg.day.date}
          ref={(el) => {
            if (el) beadRefs.current.set(seg.day.date, el);
            else beadRefs.current.delete(seg.day.date);
          }}
          className="relative flex items-center justify-center"
          style={{ height: EMPTY_DAY_HEIGHT }}
        >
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
    } else {
      // Collapsed run — top dot + 100px bar + bottom dot + count label
      const DOT = 6;
      const BAR_H = 100;
      const ROW_H = EMPTY_DAY_HEIGHT;

      elements.push(
        <div
          key={`collapsed-${seg.firstDate}`}
          className="relative flex flex-col items-center"
        >
          {/* top dot */}
          <div
            className="flex items-center justify-center"
            style={{ height: ROW_H }}
          >
            <div
              className="rounded-full"
              style={{
                width: DOT,
                height: DOT,
                background: "var(--cg-bead-empty-bg)",
                border: "1px solid var(--cg-bead-empty-border)",
              }}
            />
          </div>

          {/* bar + label */}
          <div className="relative flex items-center justify-center" style={{ height: BAR_H }}>
            <motion.div
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              style={{
                width: DOT,
                height: BAR_H,
                borderRadius: 3,
                background: "linear-gradient(to bottom, var(--cg-bead-empty-border), var(--cg-bead-empty-bg), var(--cg-bead-empty-border))",
                transformOrigin: "top",
              }}
            />
            <span
              className="absolute font-mono"
              style={{
                left: "calc(50% + 12px)",
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 9,
                color: "var(--cg-text-legend)",
                letterSpacing: "0.06em",
                whiteSpace: "nowrap",
                opacity: 0.7,
              }}
            >
              {seg.count} дн.
            </span>
          </div>

          {/* bottom dot */}
          <div
            className="flex items-center justify-center"
            style={{ height: ROW_H }}
          >
            <div
              className="rounded-full"
              style={{
                width: DOT,
                height: DOT,
                background: "var(--cg-bead-empty-bg)",
                border: "1px solid var(--cg-bead-empty-border)",
              }}
            />
          </div>
        </div>
      );
    }
  });

  return (
    <div className="flex h-full overflow-hidden" style={{ background: "var(--cg-bg-page)" }}>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto relative"
        style={{
          paddingRight: selectedFile ? 384 : 0,
          transition: "padding-right 0.3s ease",
        }}
      >
        {/* sticky month header */}
        <div className="sticky top-0 z-30 flex justify-center pointer-events-none" style={{ height: 0 }}>
          <motion.div
            animate={{ opacity: stickyHeader ? 1 : 0, y: stickyHeader ? 0 : -8 }}
            className="pointer-events-none mt-4 px-4 py-1.5 rounded-full font-mono text-xs tracking-widest uppercase"
            style={{
              background: "var(--cg-sticky-bg)",
              border: "1px solid var(--cg-sticky-border)",
              color: "var(--cg-sticky-text)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
            }}
          >
            {stickyHeader}
          </motion.div>
        </div>

        <div className="flex flex-col items-center" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <div className="relative w-full" style={{ maxWidth: 700 }}>
            {/* center line */}
            <div
              className="absolute left-1/2 top-0 bottom-0"
              style={{
                width: 1,
                transform: "translateX(-50%)",
                background: `linear-gradient(to bottom, transparent, var(--cg-timeline-line) 5%, var(--cg-timeline-line) 95%, transparent)`,
              }}
            />
            <div className="relative flex flex-col">{elements}</div>
          </div>
        </div>
      </div>

      <FilePreview file={selectedFile} onClose={() => setSelectedFile(null)} />
    </div>
  );
}
