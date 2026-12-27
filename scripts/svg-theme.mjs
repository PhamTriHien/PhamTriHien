export const FONT_SANS =
  "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";

export const FONT_MONO =
  "'Cascadia Code', 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const THEMES = {
  dark: {
    name: "dark",
    bgDeep: "#060913",
    bgCard: "#0B1020",
    bgPanel: "#10172B",
    bgInset: "#0D1426",
    bgPill: "#131C33",
    border: "#1F2A48",
    borderSoft: "#18223A",
    textPrimary: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textMuted: "#8B9DC3",
    gridLine: "rgba(148, 163, 184, 0.08)",
    cyan: "#00F5FF",
    blue: "#3B82F6",
    violet: "#A855F7",
    magenta: "#FF2E93",
    coral: "#FF6B4A",
    gold: "#FFB800",
    emerald: "#00FFA3",
    orbOpacity: 0.42,
    waveOpacity1: 0.24,
    waveOpacity2: 0.16,
    starOpacity: 0.85,
    cardShadow: "rgba(0, 0, 0, 0.45)",
    barTrack: "#18223A",
    badgeText: "#F8FAFC",
  },
  light: {
    name: "light",
    bgDeep: "#F8FAFF",
    bgCard: "#FFFFFF",
    bgPanel: "#F3F6FF",
    bgInset: "#EEF2FF",
    bgPill: "#EEF2FF",
    border: "#D8E1F5",
    borderSoft: "#E2E8F8",
    textPrimary: "#0F172A",
    textSecondary: "#334155",
    textMuted: "#64748B",
    gridLine: "rgba(71, 85, 105, 0.09)",
    cyan: "#0891B2",
    blue: "#2563EB",
    violet: "#7C3AED",
    magenta: "#DB2777",
    coral: "#EA580C",
    gold: "#D97706",
    emerald: "#059669",
    orbOpacity: 0.22,
    waveOpacity1: 0.22,
    waveOpacity2: 0.14,
    starOpacity: 0.65,
    cardShadow: "rgba(15, 23, 42, 0.08)",
    barTrack: "#E2E8F0",
    badgeText: "#0F172A",
  },
};

export function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function truncate(text, maxLen) {
  const clean = String(text ?? "").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function formatNumber(num) {
  return new Intl.NumberFormat("en-US").format(Number(num) || 0);
}

export function animatedPrismGradient(id, theme, { x1 = "0%", y1 = "0%", x2 = "100%", y2 = "0%", dur = "10s" } = {}) {
  const c1 = theme.cyan;
  const c2 = theme.violet;
  const c3 = theme.magenta;
  const c4 = theme.gold;
  const c5 = theme.emerald;

  return `
    <linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
      <stop offset="0%" stop-color="${c1}">
        <animate attributeName="stop-color" values="${c1};${c2};${c3};${c4};${c5};${c1}" dur="${dur}" repeatCount="indefinite" />
      </stop>
      <stop offset="35%" stop-color="${c2}">
        <animate attributeName="stop-color" values="${c2};${c3};${c4};${c5};${c1};${c2}" dur="${dur}" repeatCount="indefinite" />
      </stop>
      <stop offset="70%" stop-color="${c3}">
        <animate attributeName="stop-color" values="${c3};${c4};${c5};${c1};${c2};${c3}" dur="${dur}" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="${c4}">
        <animate attributeName="stop-color" values="${c4};${c5};${c1};${c2};${c3};${c4}" dur="${dur}" repeatCount="indefinite" />
      </stop>
    </linearGradient>`;
}

export function glowFilter(id, stdDeviation = 4) {
  return `
    <filter id="${id}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="${stdDeviation}" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>`;
}

export function softBlurFilter(id, stdDeviation = 42) {
  return `
    <filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${stdDeviation}" />
    </filter>`;
}
