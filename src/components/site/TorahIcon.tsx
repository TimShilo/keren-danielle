import { createLucideIcon } from "lucide-react";

/** A Torah scroll (two rollers with the parchment between them) – the "יהדות" icon, drawn in the same style as the lucide icons. */
export const TorahIcon = createLucideIcon("TorahScroll", [
  ["path", { d: "M5 4v16", key: "l" }],
  ["path", { d: "M19 4v16", key: "r" }],
  ["path", { d: "M3 4h4", key: "lt" }],
  ["path", { d: "M17 4h4", key: "rt" }],
  ["path", { d: "M3 20h4", key: "lb" }],
  ["path", { d: "M17 20h4", key: "rb" }],
  ["path", { d: "M8.5 9h7", key: "t1" }],
  ["path", { d: "M8.5 12.5h7", key: "t2" }],
  ["path", { d: "M8.5 16h4", key: "t3" }],
]);
