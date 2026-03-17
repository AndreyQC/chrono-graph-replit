import { useMemo } from "react";
import { parseTimeline } from "../lib/parseTimeline";
import timelineData from "../data/timeline-data";
import Timeline from "../components/Timeline";

export default function Home() {
  const days = useMemo(() => parseTimeline(timelineData), []);

  return (
    <div className="h-screen w-full overflow-hidden" style={{ background: "#0a0f1a" }}>
      <header
        className="flex items-center justify-between px-8 py-4 border-b"
        style={{
          borderColor: "rgba(30,41,59,0.8)",
          background: "rgba(10,15,26,0.95)",
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{
              width: 32,
              height: 32,
              background: "linear-gradient(135deg, #6366f1, #06b6d4)",
              boxShadow: "0 0 12px rgba(99,102,241,0.5)",
            }}
          >
            <svg width="14" height="18" viewBox="0 0 14 18" fill="none">
              <circle cx="7" cy="3" r="2.5" fill="white" />
              <circle cx="7" cy="9" r="3" fill="white" />
              <circle cx="7" cy="15" r="2" fill="white" opacity="0.6" />
              <line x1="7" y1="5.5" x2="7" y2="6" stroke="white" strokeWidth="1" />
              <line x1="7" y1="12" x2="7" y2="13" stroke="white" strokeWidth="1" opacity="0.6" />
            </svg>
          </div>
          <div>
            <h1
              className="font-mono font-bold tracking-widest uppercase"
              style={{ fontSize: 13, color: "rgba(226,232,240,0.95)", letterSpacing: "0.12em" }}
            >
              Vertical Bead Timeline
            </h1>
            <p
              className="font-mono"
              style={{ fontSize: 10, color: "rgba(100,116,139,0.8)", letterSpacing: "0.06em" }}
            >
              07_log · {timelineData.docovarius}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div
              className="rounded-full"
              style={{ width: 8, height: 8, background: "linear-gradient(135deg, #0891b2, #06b6d4)", boxShadow: "0 0 6px rgba(6,182,212,0.6)" }}
            />
            <span style={{ fontSize: 11, color: "rgba(100,116,139,0.8)", fontFamily: "monospace" }}>
              активный день
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="rounded-full"
              style={{ width: 6, height: 6, background: "rgba(30,41,59,0.9)", border: "1px solid rgba(51,65,85,0.6)" }}
            />
            <span style={{ fontSize: 11, color: "rgba(100,116,139,0.8)", fontFamily: "monospace" }}>
              пустой день
            </span>
          </div>
        </div>
      </header>

      <div style={{ height: "calc(100vh - 61px)" }}>
        <Timeline days={days} />
      </div>
    </div>
  );
}
