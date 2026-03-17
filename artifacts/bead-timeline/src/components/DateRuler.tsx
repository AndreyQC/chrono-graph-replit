import { useMemo } from "react";
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from "date-fns";
import { ru } from "date-fns/locale";
import { TimelineDay } from "../lib/parseTimeline";

interface DateRulerProps {
  days: TimelineDay[];
  onScrollToDate: (date: string) => void;
}

export default function DateRuler({ days, onScrollToDate }: DateRulerProps) {
  const activeDays = useMemo(() => days.filter((d) => d.active), [days]);

  const { allDays, activeDateSet, monthBoundaries } = useMemo(() => {
    if (activeDays.length === 0)
      return { allDays: [], activeDateSet: new Set<string>(), monthBoundaries: [] };

    const newestDate = parseISO(activeDays[0].date);
    const oldestDate = parseISO(activeDays[activeDays.length - 1].date);

    const rangeEnd = endOfMonth(newestDate);
    const rangeStart = startOfMonth(oldestDate);

    const allDays = eachDayOfInterval({ start: rangeStart, end: rangeEnd }).reverse();

    const activeDateSet = new Set(activeDays.map((d) => d.date));

    const boundaries: { date: string; label: string; idx: number }[] = [];
    const seen = new Set<string>();
    allDays.forEach((d, i) => {
      const key = format(d, "yyyy-MM");
      if (!seen.has(key)) {
        seen.add(key);
        boundaries.push({
          date: format(d, "yyyy-MM-dd"),
          label: format(d, "LLL", { locale: ru }),
          idx: i,
        });
      }
    });

    return { allDays, activeDateSet, monthBoundaries: boundaries };
  }, [activeDays]);

  if (allDays.length === 0) return null;

  const total = allDays.length - 1;
  const pct = (i: number) => `${(i / total) * 100}%`;

  return (
    <div
      style={{
        width: 36,
        flexShrink: 0,
        position: "relative",
        height: "100%",
        background: "var(--cg-ruler-bg)",
        borderRight: "1px solid var(--cg-ruler-border)",
        overflow: "hidden",
      }}
    >
      {/* main scale line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 22,
          width: 1,
          background: "var(--cg-ruler-line)",
        }}
      />

      {/* day ticks */}
      {allDays.map((d, i) => {
        const dateStr = format(d, "yyyy-MM-dd");
        const isActive = activeDateSet.has(dateStr);
        const tickW = isActive ? 12 : 4;

        return (
          <div
            key={dateStr}
            title={isActive ? dateStr : undefined}
            onClick={() => isActive && onScrollToDate(dateStr)}
            style={{
              position: "absolute",
              top: pct(i),
              left: 22 - tickW,
              width: tickW,
              height: isActive ? 2 : 1,
              marginTop: isActive ? -1 : -0.5,
              background: isActive
                ? "var(--cg-ruler-tick-active)"
                : "var(--cg-ruler-tick-empty)",
              cursor: isActive ? "pointer" : "default",
              borderRadius: 1,
            }}
          />
        );
      })}

      {/* month labels — rotated, on the left of the scale line */}
      {monthBoundaries.map(({ date, label, idx }) => (
        <div
          key={date}
          style={{
            position: "absolute",
            top: pct(idx),
            left: 0,
            width: 18,
            display: "flex",
            justifyContent: "center",
            transform: "translateY(-50%)",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontSize: 7,
              fontFamily: "monospace",
              color: "var(--cg-ruler-month)",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              lineHeight: 1,
              userSelect: "none",
            }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
