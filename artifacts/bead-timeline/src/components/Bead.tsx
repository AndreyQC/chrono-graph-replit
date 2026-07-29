import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { parseISO, format } from "date-fns";
import { ru } from "date-fns/locale";
import { TimelineDay, TimelineFile, LayerData } from "../lib/parseTimeline";
import SubBead from "./SubBead";
import LayerTree from "./LayerTree";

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
const DOT_R = 10; // circle diameter
const DOT_GAP = 6; // gap between pill right edge and dots column

// Horizontal center of the dots column relative to the CENTER_W column's left edge.
// Used to align the expanded file tree under the dots.
const DOT_COL_CENTER_X =
  (CENTER_W - HEX_W) / 2 + HEX_W + DOT_GAP + DOT_R / 2; // ≈ 151px
const TREE_W = 200; // width of the expanded file tree
const TREE_ML = DOT_COL_CENTER_X - TREE_W / 2; // marginLeft to center tree under dots

type LayerKey = "gold" | "silver" | "bronze" | "raw";

const LAYERS: {
  key: LayerKey;
  label: string;
  color: string;
  glow: string;
  bg: string;
}[] = [
  {
    key: "gold",
    label: "gold",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.7)",
    bg: "linear-gradient(135deg, #d97706, #f59e0b, #fbbf24)",
  },
  {
    key: "silver",
    label: "silver",
    color: "#94a3b8",
    glow: "rgba(148,163,184,0.6)",
    bg: "linear-gradient(135deg, #64748b, #94a3b8, #cbd5e1)",
  },
  {
    key: "bronze",
    label: "bronze",
    color: "#b45309",
    glow: "rgba(180,83,9,0.6)",
    bg: "linear-gradient(135deg, #92400e, #b45309, #d97706)",
  },
  {
    key: "raw",
    label: "raw",
    color: "#64748b",
    glow: "rgba(100,116,139,0.55)",
    bg: "linear-gradient(135deg, #0f172a, #1e293b, #334155)",
  },
];

export default function Bead({ day, isExpanded, onToggle, onFileSelect, selectedFile }: BeadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [openLayer, setOpenLayer] = useState<LayerKey | null>(null);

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

  const presentLayers = LAYERS.filter((l) => day[l.key].present);

  function handleLayerClick(lk: LayerKey, layerData: LayerData) {
    if (!layerData.files.length) return;
    setOpenLayer((prev) => (prev === lk ? null : lk));
  }

  const openLayerDef = openLayer ? LAYERS.find((l) => l.key === openLayer) : null;
  const openLayerData: LayerData | null = openLayer ? day[openLayer] : null;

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

        {/* center column */}
        <div
          className="flex flex-col items-center"
          style={{ width: CENTER_W, flexShrink: 0 }}
        >
          {/* bead row: pill centered, layer dots absolutely to the right */}
          <div className="relative flex items-center justify-center" style={{ width: HEX_W }}>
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

            {/* Vertical column of layer circles — absolutely to the right of the pill */}
            {presentLayers.length > 0 && (
              <div
                className="absolute flex flex-col gap-1 items-center"
                style={{ left: HEX_W + 6, top: "50%", transform: "translateY(-50%)" }}
              >
                {presentLayers.map((layer, i) => {
                  const layerData: LayerData = day[layer.key];
                  const hasLayerFiles = layerData.files.length > 0;
                  const isOpen = openLayer === layer.key;

                  return (
                    <motion.button
                      key={layer.key}
                      title={`${layer.label}${hasLayerFiles ? ` (${layerData.files.length} файлов)` : ""}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.04, duration: 0.2 }}
                      onClick={hasLayerFiles ? () => handleLayerClick(layer.key, layerData) : undefined}
                      className="relative flex items-center justify-center select-none"
                      style={{
                        width: DOT_R,
                        height: DOT_R,
                        borderRadius: "50%",
                        background: layer.bg,
                        boxShadow: isOpen
                          ? `0 0 7px ${layer.glow}`
                          : `0 0 3px ${layer.glow}`,
                        cursor: hasLayerFiles ? "pointer" : "default",
                        flexShrink: 0,
                        border: isOpen ? `1.5px solid ${layer.color}` : "none",
                      }}
                      whileHover={hasLayerFiles ? { scale: 1.2 } : {}}
                      whileTap={hasLayerFiles ? { scale: 0.9 } : {}}
                    >
                      {hasLayerFiles && (
                        <span
                          style={{
                            fontSize: 8,
                            fontWeight: 700,
                            color: "rgba(255,255,255,0.9)",
                            lineHeight: 1,
                            userSelect: "none",
                          }}
                        >
                          {isOpen ? "−" : "+"}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Layer file tree — centered under the dots column */}
          <AnimatePresence>
            {openLayerDef && openLayerData && openLayerData.files.length > 0 && (
              <div
                key={openLayer!}
                style={{
                  alignSelf: "flex-start",
                  marginLeft: TREE_ML,
                  width: TREE_W,
                }}
              >
                <LayerTree
                  files={openLayerData.files}
                  color={openLayerDef.color}
                  glow={openLayerDef.glow}
                  width={TREE_W}
                />
              </div>
            )}
          </AnimatePresence>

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
