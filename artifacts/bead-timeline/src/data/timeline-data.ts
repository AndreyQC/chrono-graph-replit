import { RawData } from "../lib/parseTimeline";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore – Vite JSON import
import rawJson from "./timeline-data.json";

const timelineData: RawData = rawJson as RawData;
export default timelineData;
