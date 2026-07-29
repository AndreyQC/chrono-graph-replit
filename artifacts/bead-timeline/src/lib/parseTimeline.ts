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
  children?: TimelineFile[];
}

export interface TimelineDay {
  date: string;
  active: boolean;
  // layer flags (new format)
  hasGold: boolean;
  hasSilver: boolean;
  hasBronze: boolean;
  hasRaw: boolean;
  // files (old format / compat)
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
  return p.split("/").pop() || p;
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

// ── New format parser ────────────────────────────────────────────────────────
function parseNewFormat(data: NewRawData): TimelineDay[] {
  const proc = data.processing ?? {};
  const rawLayer = proc.raw_layer ?? "09_raw";
  const bronzeLayer = proc.bronze_layer ?? "07_bronze";
  const silverLayer = proc.silver_layer ?? "05_silver";
  const goldLayer = proc.gold_layer ?? "03_gold";

  // Collect all YYYY-MM-DD dates that have a top-level dir entry
  const dateSet = new Set<string>();
  for (const key of Object.keys(data.tree)) {
    const m = key.match(/^(\d{4}-\d{2}-\d{2})\/$/);
    if (m) dateSet.add(m[1]);
  }

  if (dateSet.size === 0) return [];

  // For each date, detect layers
  const layerMap = new Map<
    string,
    { hasGold: boolean; hasSilver: boolean; hasBronze: boolean; hasRaw: boolean }
  >();

  for (const date of dateSet) {
    const prefix = date + "/";
    let hasGold = false;
    let hasSilver = false;
    let hasBronze = false;
    let hasRaw = false;

    for (const key of Object.keys(data.tree)) {
      if (!key.startsWith(prefix)) continue;
      const rest = key.slice(prefix.length);
      if (rest.startsWith(goldLayer + "/")) hasGold = true;
      if (rest.startsWith(silverLayer + "/")) hasSilver = true;
      if (rest.startsWith(bronzeLayer + "/")) hasBronze = true;
      if (rest.startsWith(rawLayer + "/")) hasRaw = true;
    }

    layerMap.set(date, { hasGold, hasSilver, hasBronze, hasRaw });
  }

  const sortedDates = Array.from(dateSet).sort();
  const start = parseISO(sortedDates[0]);
  const end = parseISO(sortedDates[sortedDates.length - 1]);

  return eachDayOfInterval({ start, end })
    .map((d) => {
      const dateStr = format(d, "yyyy-MM-dd");
      const layers = layerMap.get(dateStr);
      return {
        date: dateStr,
        active: !!layers,
        hasGold: layers?.hasGold ?? false,
        hasSilver: layers?.hasSilver ?? false,
        hasBronze: layers?.hasBronze ?? false,
        hasRaw: layers?.hasRaw ?? false,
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
