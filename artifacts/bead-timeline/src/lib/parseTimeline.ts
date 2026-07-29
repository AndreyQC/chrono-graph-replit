import { eachDayOfInterval, parseISO, format } from "date-fns";

// ── New flat-tree format ────────────────────────────────────────────────────
export interface TreeEntry {
  type: "dir" | "file";
  size?: number;
  mtime?: string;
}

export interface NewRawData {
  generated_at?: string;
  root_dir?: string;
  processing?: {
    raw_layer?: string;
    bronze_layer?: string;
    silver_layer?: string;
    gold_layer?: string;
    input_subdir?: string;
    summary_subdir?: string;
    metrics_subdir?: string;
    chat_subdir?: string;
  };
  tree: Record<string, TreeEntry>;
}

// ── Old nested format (backward compat) ────────────────────────────────────
export interface FileNode {
  path?: string;
  last_modified?: string;
  files?: FileNode[];
  empty_dir?: boolean;
}

export interface OldRawData {
  docovarius?: string;
  path: string;
  files: FileNode[];
}

export type RawData = NewRawData | OldRawData;

// ── Output types ────────────────────────────────────────────────────────────
export interface TimelineFile {
  path: string;
  name: string;
  ext: string;
  isDir: boolean;
  size?: number;   // bytes (new format only)
  mtime?: string;  // ISO datetime (new format only)
  children?: TimelineFile[];
}

export interface LayerData {
  /** Whether this layer exists for the day */
  present: boolean;
  /** Files in this layer (dirs excluded, sys_metric excluded) */
  files: TimelineFile[];
}

export interface TimelineDay {
  date: string;
  active: boolean;
  // Per-layer data (new format)
  gold: LayerData;
  silver: LayerData;
  bronze: LayerData;
  raw: LayerData;
  // Derived flags (convenience)
  hasGold: boolean;
  hasSilver: boolean;
  hasBronze: boolean;
  hasRaw: boolean;
  // Files (old format compat)
  emailFiles: TimelineFile[];
  otherFiles: TimelineFile[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function getExtension(p: string): string {
  const parts = p.split(".");
  if (parts.length < 2) return "";
  return "." + parts[parts.length - 1].toLowerCase();
}

function getName(p: string): string {
  // strip trailing slash, then get last segment
  return p.replace(/\/$/, "").split("/").pop() || p;
}

function mapFileNode(node: FileNode): TimelineFile | null {
  if (node.empty_dir) return null;
  if (!node.path) return null;
  const name = getName(node.path);
  const ext = node.files ? "" : getExtension(node.path);
  const isDir = !!node.files;
  const children = node.files
    ? (node.files.map(mapFileNode).filter(Boolean) as TimelineFile[])
    : undefined;
  return { path: node.path, name, ext, isDir, children };
}

function extractDate(p: string): string | null {
  const m = p.match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
}

function isNewFormat(data: RawData): data is NewRawData {
  return "tree" in data && typeof (data as NewRawData).tree === "object";
}

const EMPTY_LAYER: LayerData = { present: false, files: [] };

// ── New format parser ────────────────────────────────────────────────────────
function parseNewFormat(data: NewRawData): TimelineDay[] {
  const proc = data.processing ?? {};
  const rawLayer = proc.raw_layer ?? "09_raw";
  const bronzeLayer = proc.bronze_layer ?? "07_bronze";
  const silverLayer = proc.silver_layer ?? "05_silver";
  const goldLayer = proc.gold_layer ?? "03_gold";

  // Collect YYYY-MM-DD dates that have a top-level dir entry
  const dateSet = new Set<string>();
  for (const key of Object.keys(data.tree)) {
    const m = key.match(/^(\d{4}-\d{2}-\d{2})\/$/);
    if (m) dateSet.add(m[1]);
  }

  if (dateSet.size === 0) return [];

  // Build a lookup: date → layer → files
  type LayerKey = "gold" | "silver" | "bronze" | "raw";
  const layerNameMap: Record<LayerKey, string> = {
    gold: goldLayer,
    silver: silverLayer,
    bronze: bronzeLayer,
    raw: rawLayer,
  };

  const dayMap = new Map<string, Record<LayerKey, { present: boolean; files: TimelineFile[] }>>();

  for (const date of dateSet) {
    dayMap.set(date, {
      gold: { present: false, files: [] },
      silver: { present: false, files: [] },
      bronze: { present: false, files: [] },
      raw: { present: false, files: [] },
    });
  }

  for (const [key, entry] of Object.entries(data.tree)) {
    // Must start with YYYY-MM-DD/
    const dateMatch = key.match(/^(\d{4}-\d{2}-\d{2})\//);
    if (!dateMatch) continue;
    const date = dateMatch[1];
    const dayEntry = dayMap.get(date);
    if (!dayEntry) continue;

    const rest = key.slice(date.length + 1); // strip "YYYY-MM-DD/"

    // Determine which layer this belongs to
    let layerKey: LayerKey | null = null;
    let layerName = "";
    for (const [lk, ln] of Object.entries(layerNameMap) as [LayerKey, string][]) {
      if (rest.startsWith(ln + "/")) {
        layerKey = lk;
        layerName = ln;
        break;
      }
    }
    if (!layerKey) continue;

    // Mark layer as present
    dayEntry[layerKey].present = true;

    // Collect files only (not dirs), excluding sys_metric paths
    if (entry.type === "file") {
      const relativePath = rest.slice(layerName.length + 1); // strip "07_bronze/"
      // Exclude sys_metric
      if (relativePath.includes("sys_metric")) continue;

      const name = getName(key);
      const ext = getExtension(key);
      dayEntry[layerKey].files.push({
        path: key,
        name,
        ext,
        isDir: false,
        size: entry.size,
        mtime: entry.mtime,
      });
    }
  }

  const sortedDates = Array.from(dateSet).sort();
  const start = parseISO(sortedDates[0]);
  const end = parseISO(sortedDates[sortedDates.length - 1]);

  return eachDayOfInterval({ start, end })
    .map((d) => {
      const dateStr = format(d, "yyyy-MM-dd");
      const entry = dayMap.get(dateStr);
      if (!entry) {
        return {
          date: dateStr,
          active: false,
          gold: EMPTY_LAYER,
          silver: EMPTY_LAYER,
          bronze: EMPTY_LAYER,
          raw: EMPTY_LAYER,
          hasGold: false,
          hasSilver: false,
          hasBronze: false,
          hasRaw: false,
          emailFiles: [],
          otherFiles: [],
        };
      }
      return {
        date: dateStr,
        active: true,
        gold: entry.gold,
        silver: entry.silver,
        bronze: entry.bronze,
        raw: entry.raw,
        hasGold: entry.gold.present,
        hasSilver: entry.silver.present,
        hasBronze: entry.bronze.present,
        hasRaw: entry.raw.present,
        emailFiles: [],
        otherFiles: [],
      };
    })
    .reverse();
}

// ── Old format parser ────────────────────────────────────────────────────────
function parseOldFormat(data: OldRawData): TimelineDay[] {
  const activeDays: Map<
    string,
    { emailFiles: TimelineFile[]; otherFiles: TimelineFile[] }
  > = new Map();

  for (const dayNode of data.files) {
    const date = dayNode.path ? extractDate(dayNode.path) : null;
    if (!date) continue;

    const emailFiles: TimelineFile[] = [];
    const otherFiles: TimelineFile[] = [];

    if (dayNode.files) {
      for (const child of dayNode.files) {
        if (child.empty_dir) continue;
        const childName = child.path ? getName(child.path) : "";
        if (childName === "sys_email" && child.files) {
          for (const f of child.files) {
            const mapped = mapFileNode(f);
            if (mapped) emailFiles.push(mapped);
          }
        } else {
          const mapped = mapFileNode(child);
          if (mapped) otherFiles.push(mapped);
        }
      }
    }

    activeDays.set(date, { emailFiles, otherFiles });
  }

  const sortedDates = Array.from(activeDays.keys()).sort();
  if (sortedDates.length === 0) return [];

  const start = parseISO(sortedDates[0]);
  const end = parseISO(sortedDates[sortedDates.length - 1]);

  return eachDayOfInterval({ start, end })
    .map((d) => {
      const dateStr = format(d, "yyyy-MM-dd");
      const dayData = activeDays.get(dateStr);
      return {
        date: dateStr,
        active: !!dayData,
        gold: EMPTY_LAYER,
        silver: EMPTY_LAYER,
        bronze: EMPTY_LAYER,
        raw: EMPTY_LAYER,
        hasGold: false,
        hasSilver: false,
        hasBronze: false,
        hasRaw: false,
        emailFiles: dayData?.emailFiles ?? [],
        otherFiles: dayData?.otherFiles ?? [],
      };
    })
    .reverse();
}

// ── Public entry point ───────────────────────────────────────────────────────
export function parseTimeline(data: RawData): TimelineDay[] {
  if (isNewFormat(data)) return parseNewFormat(data);
  return parseOldFormat(data as OldRawData);
}
