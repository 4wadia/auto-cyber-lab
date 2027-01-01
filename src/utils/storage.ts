export const LS = {
  roadmap: "acl_roadmap_done_v1",
  notes: "acl_notes_v1",
  tara: "acl_tara_v1",
  bestScore: "acl_best_quiz_v1",
  sr: "acl_sr_v1",
  theme: "acl_theme_v1",
} as const;

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, val: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}

export function safeUrl(url: string): string {
  try {
    const u = new URL(String(url));
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
  } catch {
    return "";
  }
}

export function hex(num: number, width = 2): string {
  return num.toString(16).toUpperCase().padStart(width, "0");
}

export function bytesToHex(arr: number[]): string {
  return arr.map((b) => hex(b & 0xff, 2)).join(" ");
}

export function downloadText(filename: string, content: string, mime = "text/plain"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function calcRisk(impact: number, feasibility: number): number {
  const table: Record<number, Record<number, number>> = {
    1: { 1: 1, 2: 1, 3: 2, 4: 2 },
    2: { 1: 1, 2: 2, 3: 2, 4: 3 },
    3: { 1: 2, 2: 3, 3: 3, 4: 4 },
    4: { 1: 2, 2: 3, 3: 4, 4: 5 },
  };
  return table[impact]?.[feasibility] ?? 1;
}

export function riskBadgeVariant(risk: number): "success" | "warning" | "error" | "neutral" {
  if (risk <= 1) return "success";
  if (risk <= 3) return "warning";
  return "error";
}
