import { eachDayOfInterval, parseISO, format } from "date-fns";

export interface FileNode {
  path: string;
  last_modified?: string;
  files?: FileNode[];
  empty_dir?: boolean;
}

export interface RawData {
  docovarius?: string;
  path: string;
  files: FileNode[];
}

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
  emailFiles: TimelineFile[];
  otherFiles: TimelineFile[];
}

function getExtension(path: string): string {
  const parts = path.split(".");
  if (parts.length < 2) return "";
  return "." + parts[parts.length - 1].toLowerCase();
}

function getName(path: string): string {
  return path.split("/").pop() || path;
}

function mapFileNode(node: FileNode): TimelineFile | null {
  if (node.empty_dir) return null;
  const name = getName(node.path);
  const ext = node.files ? "" : getExtension(node.path);
  const isDir = !!node.files;

  const children = node.files
    ? (node.files
        .map(mapFileNode)
        .filter(Boolean) as TimelineFile[])
    : undefined;

  return { path: node.path, name, ext, isDir, children };
}

function extractDateFromPath(path: string): string | null {
  const match = path.match(/(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

export function parseTimeline(data: RawData): TimelineDay[] {
  const activeDays: Map<string, { emailFiles: TimelineFile[]; otherFiles: TimelineFile[] }> = new Map();

  for (const dayNode of data.files) {
    const date = extractDateFromPath(dayNode.path);
    if (!date) continue;

    const emailFiles: TimelineFile[] = [];
    const otherFiles: TimelineFile[] = [];

    if (dayNode.files) {
      for (const child of dayNode.files) {
        if (child.empty_dir) continue;
        const childName = getName(child.path);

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

  const allDays = eachDayOfInterval({ start, end });

  return allDays.map((d) => {
    const dateStr = format(d, "yyyy-MM-dd");
    const dayData = activeDays.get(dateStr);

    return {
      date: dateStr,
      active: !!dayData,
      emailFiles: dayData?.emailFiles ?? [],
      otherFiles: dayData?.otherFiles ?? [],
    };
  }).reverse();
}
