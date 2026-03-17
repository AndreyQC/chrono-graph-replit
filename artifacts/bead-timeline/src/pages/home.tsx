import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Upload, Download, Sun, Moon } from "lucide-react";
import { parseTimeline, RawData } from "../lib/parseTimeline";
import timelineData from "../data/timeline-data";
import Timeline from "../components/Timeline";
import DateRuler from "../components/DateRuler";

export default function Home() {
  const [rawData, setRawData] = useState<RawData>(timelineData);
  const [isDark, setIsDark] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollToDateRef = useRef<((date: string) => void) | null>(null);

  const handleRegisterScrollFn = useCallback((fn: (date: string) => void) => {
    scrollToDateRef.current = fn;
  }, []);

  const days = useMemo(() => parseTimeline(rawData), [rawData]);

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [isDark]);

  function handleLoadClick() {
    setLoadError(null);
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (!parsed.files || !parsed.path) {
          setLoadError("Некорректный формат JSON");
          return;
        }
        setRawData(parsed as RawData);
        setLoadError(null);
      } catch {
        setLoadError("Ошибка парсинга JSON");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleSave() {
    const blob = new Blob([JSON.stringify(rawData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${rawData.path ?? "chrono-graph"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const btnStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 12px",
    borderRadius: 8,
    fontSize: 11,
    fontFamily: "monospace",
    letterSpacing: "0.06em",
    cursor: "pointer",
    border: "1px solid var(--cg-border-header)",
    background: "transparent",
    color: "var(--cg-text-subtitle)",
    transition: "all 0.15s ease",
  };

  return (
    <div className="h-screen w-full overflow-hidden" style={{ background: "var(--cg-bg-page)" }}>
      <header
        className="flex items-center justify-between px-6 py-3 border-b"
        style={{
          borderColor: "var(--cg-border-header)",
          background: "var(--cg-bg-header)",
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
              flexShrink: 0,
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
              style={{ fontSize: 13, color: "var(--cg-text-title)", letterSpacing: "0.12em" }}
            >
              chrono-graph
            </h1>
            <p
              className="font-mono"
              style={{ fontSize: 10, color: "var(--cg-text-subtitle)", letterSpacing: "0.06em" }}
            >
              {rawData.path} · {rawData.docovarius ?? ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-3 mr-3">
            <div className="flex items-center gap-1.5">
              <div
                className="rounded-full"
                style={{ width: 8, height: 8, background: "linear-gradient(135deg, #0891b2, #06b6d4)", boxShadow: "0 0 6px rgba(6,182,212,0.6)", flexShrink: 0 }}
              />
              <span style={{ fontSize: 11, color: "var(--cg-text-legend)", fontFamily: "monospace" }}>активный</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="rounded-full"
                style={{ width: 6, height: 6, background: "var(--cg-bead-empty-bg)", border: "1px solid var(--cg-bead-empty-border)", flexShrink: 0 }}
              />
              <span style={{ fontSize: 11, color: "var(--cg-text-legend)", fontFamily: "monospace" }}>пустой</span>
            </div>
          </div>

          <div
            style={{
              width: 1,
              height: 20,
              background: "var(--cg-border-header)",
              margin: "0 4px",
            }}
          />

          <button
            onClick={handleLoadClick}
            style={btnStyle}
            title="Загрузить JSON"
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--cg-text-title)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(99,102,241,0.5)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--cg-text-subtitle)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--cg-border-header)"; }}
          >
            <Upload size={13} />
            Загрузить
          </button>

          <button
            onClick={handleSave}
            style={btnStyle}
            title="Сохранить JSON"
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--cg-text-title)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(99,102,241,0.5)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--cg-text-subtitle)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--cg-border-header)"; }}
          >
            <Download size={13} />
            Сохранить
          </button>

          <button
            onClick={() => setIsDark(v => !v)}
            style={{ ...btnStyle, padding: "6px 10px" }}
            title={isDark ? "Светлая тема" : "Тёмная тема"}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--cg-text-title)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(99,102,241,0.5)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--cg-text-subtitle)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--cg-border-header)"; }}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </header>

      {loadError && (
        <div
          className="px-6 py-2 text-xs font-mono flex items-center gap-2"
          style={{ background: "rgba(239,68,68,0.1)", borderBottom: "1px solid rgba(239,68,68,0.3)", color: "#f87171" }}
        >
          <span>⚠</span> {loadError}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />

      <div
        style={{
          height: loadError ? "calc(100vh - 95px)" : "calc(100vh - 57px)",
          display: "flex",
          flexDirection: "row",
        }}
      >
        <DateRuler
          days={days}
          onScrollToDate={(date) => scrollToDateRef.current?.(date)}
        />
        <div style={{ flex: 1, minWidth: 0, height: "100%" }}>
          <Timeline days={days} onRegisterScrollFn={handleRegisterScrollFn} />
        </div>
      </div>
    </div>
  );
}
