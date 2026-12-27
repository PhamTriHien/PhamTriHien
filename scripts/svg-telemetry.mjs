import { renderIsoCube } from "./svg-3d.mjs";
import {
  FONT_MONO,
  FONT_SANS,
  THEMES,
  animatedPrismGradient,
  escapeXml,
  formatNumber,
  glowFilter,
  softBlurFilter,
  truncate,
} from "./svg-theme.mjs";

export const FLAGSHIP_PROJECTS = [
  {
    slug: "zalorust",
    repo: "ZaloRust",
    category: "NATIVE DESKTOP",
    tagline: "Pure-Rust native desktop client for Zalo with 5.6 MB idle RAM",
    chips: ["egui · wgpu", "SQLite FTS5", "E2EE · zCloud"],
    accentDark: ["#00F5FF", "#3B82F6"],
    accentLight: ["#0891B2", "#2563EB"],
    icon: "chat",
  },
  {
    slug: "youtuberust",
    repo: "YouTubeRust",
    category: "CROSS-PLATFORM",
    tagline: "Pure-Rust YouTube client for Win, Linux, macOS, Android & iOS",
    chips: ["egui · libmpv", "Dioxus Mobile", "LAN Sync · PiP"],
    accentDark: ["#FF2E93", "#FF6B4A"],
    accentLight: ["#DB2777", "#EA580C"],
    icon: "play",
  },
  {
    slug: "launcher",
    repo: "TriHienKun_Laucher",
    category: "GAMING ENGINE",
    tagline: "Cross-platform Minecraft launcher, modpack & local server runner",
    chips: ["Pure Rust", "Modpack Sync", "Multi-OS"],
    accentDark: ["#00FFA3", "#00D4FF"],
    accentLight: ["#059669", "#0891B2"],
    icon: "cube",
  },
  {
    slug: "movie-platform",
    repo: "movie-platform",
    category: "FULL-STACK",
    tagline: "Cross-platform movie streaming suite with 21 live sources & Vietsub",
    chips: ["Flutter 3", "Express 5 API", "HLS · Widevine"],
    accentDark: ["#A855F7", "#FF2E93"],
    accentLight: ["#7C3AED", "#DB2777"],
    icon: "film",
  },
  {
    slug: "terraria-launcher",
    repo: "TriHienKun_Terraria_Laucher",
    category: "GAME LAUNCHER",
    tagline: "Desktop launcher & server manager for Terraria 1.4.5.8 & tModLoader",
    chips: ["Rust · egui", "tModLoader", "Server Profiles"],
    accentDark: ["#FFB800", "#FF4D8D"],
    accentLight: ["#D97706", "#E11D48"],
    icon: "cube",
  },
  {
    slug: "tool-recorder",
    repo: "ToolRecorderPro",
    category: "DESKTOP TOOL",
    tagline: "DirectX 11 GPU screen recorder with window exclusion & video editor",
    chips: ["C# · DX11", "NVENC · QSV", "Capture Exclude"],
    accentDark: ["#38BDF8", "#C084FC"],
    accentLight: ["#0284C7", "#9333EA"],
    icon: "record",
  },
];

function renderProjectIcon(icon, color) {
  switch (icon) {
    case "chat":
      return `<path d="M12 14h16a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-5 4v-4h-3a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z" fill="none" stroke="${color}" stroke-width="2.1" stroke-linejoin="round" /><circle cx="16.5" cy="21" r="1.5" fill="${color}" /><circle cx="20.5" cy="21" r="1.5" fill="${color}" /><circle cx="24.5" cy="21" r="1.5" fill="${color}" />`;
    case "play":
      return `<rect x="9" y="13" width="22" height="15" rx="4" fill="none" stroke="${color}" stroke-width="2.1" /><polygon points="18,17.2 24.5,20.5 18,23.8" fill="${color}" />`;
    case "cube":
      return `<polygon points="20,10 30,15.5 30,26.5 20,32 10,26.5 10,15.5" fill="none" stroke="${color}" stroke-width="2.1" stroke-linejoin="round" /><polyline points="10,15.5 20,21 30,15.5" fill="none" stroke="${color}" stroke-width="1.9" /><line x1="20" y1="21" x2="20" y2="32" stroke="${color}" stroke-width="1.9" />`;
    case "film":
      return `<rect x="10" y="12" width="20" height="17" rx="3" fill="none" stroke="${color}" stroke-width="2.1" /><line x1="15" y1="12" x2="15" y2="29" stroke="${color}" stroke-width="1.7" /><line x1="25" y1="12" x2="25" y2="29" stroke="${color}" stroke-width="1.7" /><line x1="10" y1="17.5" x2="30" y2="17.5" stroke="${color}" stroke-width="1.5" /><line x1="10" y1="23.5" x2="30" y2="23.5" stroke="${color}" stroke-width="1.5" />`;
    case "record":
      return `<circle cx="20" cy="20.5" r="9.5" fill="none" stroke="${color}" stroke-width="2.1" /><circle cx="20" cy="20.5" r="4.5" fill="${color}" />`;
    default:
      return `<polygon points="20,10 22.8,17.8 30.6,20.5 22.8,23.2 20,31 17.2,23.2 9.4,20.5 17.2,17.8" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" /><circle cx="20" cy="20.5" r="2.2" fill="${color}" />`;
  }
}

export function renderStatsDashboardSvg(mode, stats) {
  const t = THEMES[mode];
  const isDark = mode === "dark";

  const ringRadius = 64;
  const circumference = 2 * Math.PI * ringRadius;
  const scoreRatio = Math.min(0.94, Math.max(0.45, stats.contributionsLastYear / 700));
  const arcOffset = (circumference * (1 - scoreRatio)).toFixed(1);

  const metricCards = [
    { label: "COMMITS (1Y)", value: formatNumber(stats.commitsLastYear), sub: `${formatNumber(stats.contributionsAllTime)} all-time`, accent: t.cyan },
    { label: "ACTIVE STREAK", value: `${stats.currentStreak}d`, sub: `Longest ${stats.longestStreak}d`, accent: t.magenta },
    { label: "PUBLIC REPOS", value: formatNumber(stats.publicRepos), sub: `${stats.originalPublicRepos} original`, accent: t.violet },
    { label: "STARS & FORKS", value: `${formatNumber(stats.totalStars)} ★`, sub: `${formatNumber(stats.totalForks)} forks`, accent: t.gold },
    { label: "30-DAY PULSE", value: formatNumber(stats.contributionsLast30Days), sub: "recent acts", accent: t.emerald },
    { label: "PULL REQUESTS", value: formatNumber(stats.pullRequestsLastYear), sub: "merged / open", accent: t.coral },
  ];

  const metricGridMarkup = metricCards
    .map((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 210 + col * 180;
      const y = 78 + row * 78;
      return `
      <g transform="translate(${x}, ${y})">
        <rect x="0" y="0" width="168" height="66" rx="13" fill="${t.bgPanel}" stroke="${t.borderSoft}" stroke-width="1.2" />
        <line x1="12" y1="1.2" x2="156" y2="1.2" stroke="rgba(255,255,255,${isDark ? "0.22" : "0.75"})" stroke-width="1.2" stroke-linecap="round" />
        <rect x="0" y="12" width="3.5" height="42" rx="1.8" fill="${m.accent}" />
        <text x="15" y="21" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10" font-weight="700" letter-spacing="0.8">${escapeXml(m.label)}</text>
        <text x="15" y="45" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="21" font-weight="800">${escapeXml(m.value)}</text>
        <text x="156" y="45" text-anchor="end" fill="${m.accent}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600">${escapeXml(m.sub)}</text>
      </g>`;
    })
    .join("");

  const top8 = stats.topLanguages.slice(0, 8);
  const topSum = top8.reduce((acc, item) => acc + item.percent, 0) || 100;
  let segCursor = 0;
  const barWidth = 532;

  const segmentsMarkup = top8
    .map((lang) => {
      const w = Math.max(4, (lang.percent / topSum) * barWidth);
      const seg = `<rect x="${segCursor.toFixed(1)}" y="0" width="${(w + 0.8).toFixed(1)}" height="14" fill="${lang.color}" />`;
      segCursor += w;
      return seg;
    })
    .join("");

  const langRowsMarkup = top8
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 28 + col * 274;
      const y = 114 + row * 51;
      const trackW = 254;
      const fillW = Math.max(10, Math.round((Math.min(lang.percent, 100) / 100) * trackW));
      return `
      <g transform="translate(${x}, ${y})">
        <circle cx="6" cy="9" r="4.8" fill="${lang.color}" />
        <text x="19" y="13" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700">${escapeXml(lang.name)}</text>
        <text x="${trackW}" y="13" text-anchor="end" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="12" font-weight="700">${lang.percent.toFixed(1)}%</text>
        <rect x="0" y="23" width="${trackW}" height="8.5" rx="4.25" fill="${t.barTrack}" />
        <rect x="0" y="23" width="${fillW}" height="8.5" rx="4.25" fill="${lang.color}">
          <animate attributeName="opacity" values="0.82;1;0.82" dur="${(3.2 + idx * 0.35).toFixed(2)}s" repeatCount="indefinite" />
        </rect>
        <rect x="2" y="23.8" width="${Math.max(6, fillW - 4)}" height="2.8" rx="1.4" fill="#FFFFFF" opacity="${isDark ? "0.32" : "0.42"}" />
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 338" width="1200" height="338" role="img" aria-label="PhamTriHien live GitHub statistics and top languages dashboard">
  <defs>
    ${animatedPrismGradient("dash-prism", t, { dur: "9s" })}
    ${animatedPrismGradient("dash-ring", t, { x1: "0%", y1: "0%", x2: "100%", y2: "100%", dur: "7s" })}
    ${glowFilter("dash-glow", 3.5)}
    ${softBlurFilter("dash-orb", 42)}
    <clipPath id="left-card-clip"><rect x="2" y="2" width="584" height="334" rx="22" /></clipPath>
    <clipPath id="right-card-clip"><rect x="614" y="2" width="584" height="334" rx="22" /></clipPath>
    <clipPath id="lang-bar-clip"><rect x="0" y="0" width="${barWidth}" height="14" rx="7" /></clipPath>
    <linearGradient id="sheen-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0" />
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.55" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <style>
      .sheen-sweep { animation: sweepX 3.6s ease-in-out infinite; }
      @keyframes sweepX {
        0% { transform: translateX(-120px); }
        100% { transform: translateX(620px); }
      }
      .live-dot { animation: livePulse 2s ease-in-out infinite; }
      @keyframes livePulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }
    </style>
  </defs>

  <!-- LEFT PANEL: LIVE GITHUB TELEMETRY -->
  <g clip-path="url(#left-card-clip)">
    <rect x="2" y="2" width="584" height="334" rx="22" fill="${t.bgCard}" />
    <g filter="url(#dash-orb)" opacity="${isDark ? 0.25 : 0.14}">
      <circle cx="95" cy="240" r="110" fill="${t.cyan}" />
      <circle cx="490" cy="65" r="95" fill="${t.magenta}" />
    </g>
    <rect x="2" y="2" width="584" height="4" fill="url(#dash-prism)" />

    <text x="28" y="42" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="17" font-weight="800" letter-spacing="0.3">LIVE GITHUB TELEMETRY</text>
    <rect x="478" y="22" width="84" height="26" rx="13" fill="${t.bgPill}" stroke="${t.emerald}" stroke-opacity="0.6" stroke-width="1.1" />
    <circle cx="494" cy="35" r="4" fill="${t.emerald}" class="live-dot" />
    <text x="506" y="39" fill="${t.emerald}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700">SYNCED</text>

    <!-- Animated 3D Multi-Axis Gyroscope Contribution Gauge -->
    <g transform="translate(106, 194)">
      <g transform="rotate(-26)">
        <ellipse cx="0" cy="0" rx="86" ry="26" fill="none" stroke="${t.cyan}" stroke-width="1.6" opacity="0.62" filter="${isDark ? "url(#dash-glow)" : ""}" />
        <circle r="3.8" fill="${t.cyan}" filter="url(#dash-glow)">
          <animateMotion dur="4.6s" repeatCount="indefinite" path="M -86 0 A 86 26 0 1 1 86 0 A 86 26 0 1 1 -86 0" />
        </circle>
      </g>
      <g transform="rotate(28)">
        <ellipse cx="0" cy="0" rx="86" ry="26" fill="none" stroke="${t.magenta}" stroke-width="1.6" opacity="0.58" filter="${isDark ? "url(#dash-glow)" : ""}" />
        <circle r="3.5" fill="${t.magenta}" filter="url(#dash-glow)">
          <animateMotion dur="5.8s" repeatCount="indefinite" path="M 86 0 A 86 26 0 1 1 -86 0 A 86 26 0 1 1 86 0" />
        </circle>
      </g>
      <circle cx="0" cy="0" r="78" fill="none" stroke="url(#dash-ring)" stroke-width="1.3" stroke-dasharray="5 8" opacity="0.55">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="26s" repeatCount="indefinite" />
      </circle>
      <circle cx="0" cy="0" r="${ringRadius}" fill="none" stroke="${t.barTrack}" stroke-width="11" />
      <circle cx="0" cy="0" r="${ringRadius}" fill="none" stroke="url(#dash-ring)" stroke-width="11" stroke-linecap="round"
        stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${arcOffset}"
        transform="rotate(-90)" filter="${isDark ? "url(#dash-glow)" : ""}" />
      <circle cx="0" cy="0" r="${ringRadius - 9}" fill="${t.bgCard}" fill-opacity="0.92" stroke="${t.borderSoft}" stroke-width="1" />
      <text x="0" y="4" text-anchor="middle" fill="url(#dash-prism)" font-family="${FONT_SANS}" font-size="31" font-weight="900">${escapeXml(formatNumber(stats.contributionsLastYear))}</text>
      <text x="0" y="24" text-anchor="middle" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10" font-weight="700" letter-spacing="0.9">CONTRIBS / 1Y</text>
    </g>

    ${metricGridMarkup}
  </g>
  <rect x="2" y="2" width="584" height="334" rx="22" fill="none" stroke="${t.border}" stroke-width="1.5" />

  <!-- RIGHT PANEL: TOP LANGUAGES PRISM MATRIX -->
  <g clip-path="url(#right-card-clip)">
    <rect x="614" y="2" width="584" height="334" rx="22" fill="${t.bgCard}" />
    <g filter="url(#dash-orb)" opacity="${isDark ? 0.25 : 0.14}">
      <circle cx="715" cy="70" r="105" fill="${t.violet}" />
      <circle cx="1115" cy="275" r="110" fill="${t.gold}" />
    </g>
    <rect x="614" y="2" width="584" height="4" fill="url(#dash-prism)" />

    <g transform="translate(614, 0)">
      <text x="28" y="42" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="17" font-weight="800" letter-spacing="0.3">TOP LANGUAGES MATRIX</text>
      <rect x="444" y="22" width="114" height="26" rx="13" fill="${t.bgPill}" stroke="${t.violet}" stroke-opacity="0.6" stroke-width="1.1" />
      <text x="501" y="39" text-anchor="middle" fill="${t.violet}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700">${stats.languageCount} LANGUAGES</text>

      <!-- Segmented Rainbow Bar + Glossy Sweep -->
      <g transform="translate(28, 72)" clip-path="url(#lang-bar-clip)">
        <rect x="0" y="0" width="${barWidth}" height="14" fill="${t.barTrack}" />
        ${segmentsMarkup}
        <rect x="0" y="0" width="90" height="14" fill="url(#sheen-grad)" class="sheen-sweep" />
      </g>

      ${langRowsMarkup}
    </g>
  </g>
  <rect x="614" y="2" width="584" height="334" rx="22" fill="none" stroke="${t.border}" stroke-width="1.5" />
</svg>`;
}

function buildSmoothCurvePath(points, minY, maxY) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  const clampY = (y) => Math.max(minY, Math.min(maxY, y));
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function renderActivityWaveSvg(mode, stats) {
  const t = THEMES[mode];
  const isDark = mode === "dark";
  const days = stats.last30Days;

  const left = 64;
  const right = 1158;
  const top = 74;
  const bottom = 194;
  const plotW = right - left;
  const plotH = bottom - top;

  const maxCount = Math.max(4, ...days.map((d) => d.count));
  const yCeiling = Math.ceil(maxCount / 4) * 4;
  const stepX = days.length > 1 ? plotW / (days.length - 1) : plotW;

  const points = days.map((d, i) => ({
    x: left + i * stepX,
    y: bottom - (d.count / yCeiling) * plotH,
    count: d.count,
    date: d.date,
  }));

  // Clamp Bezier overshoot gently by keeping points cleanly inside plot bounds
  const clampedPath = buildSmoothCurvePath(points, top, bottom);
  const areaPath = `${clampedPath} L ${right.toFixed(1)} ${bottom.toFixed(1)} L ${left.toFixed(1)} ${bottom.toFixed(1)} Z`;

  const peak = days.reduce((best, cur) => (cur.count >= best.count ? cur : best), days[0] || { count: 0, date: "" });
  const peakShortDate = peak.date ? peak.date.slice(5) : "";

  const topPeaks = [...points]
    .filter((p) => p.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const dropBeamsMarkup = topPeaks
    .map(
      (p) =>
        `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${bottom}" stroke="${p.date === peak.date ? t.magenta : t.cyan}" stroke-width="${p.date === peak.date ? "2.0" : "1.2"}" stroke-dasharray="3 4" opacity="${isDark ? (p.date === peak.date ? "0.72" : "0.38") : (p.date === peak.date ? "0.62" : "0.32")}" />`
    )
    .join("");

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const gridMarkup = gridLevels
    .map((ratio) => {
      const y = (bottom - ratio * plotH).toFixed(1);
      const val = Math.round(ratio * yCeiling);
      return `
      <line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="${t.gridLine}" stroke-width="1" stroke-dasharray="4 6" />
      <text x="${left - 12}" y="${(Number(y) + 4).toFixed(1)}" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5">${val}</text>`;
    })
    .join("");

  const xLabelsMarkup = points
    .filter((_, i) => i === 0 || i === points.length - 1 || i % 5 === 0)
    .map(
      (p) =>
        `<text x="${p.x.toFixed(1)}" y="${bottom + 20}" text-anchor="middle" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5">${escapeXml(p.date.slice(5))}</text>`
    )
    .join("");

  const nodesMarkup = points
    .map((p) => {
      if (p.count <= 0) return "";
      const isPeak = p.date === peak.date && p.count > 0;
      if (isPeak) {
        return `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="none" stroke="${t.magenta}" stroke-width="1.5" opacity="0.7">
          <animate attributeName="r" values="6;14;6" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.85;0.05;0.85" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <g transform="translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})">
          <polygon points="0,-8.5 7.5,0 0,8.5 -7.5,0" fill="${t.magenta}" stroke="#FFFFFF" stroke-width="1.1" filter="url(#wave-glow)">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="8s" repeatCount="indefinite" />
          </polygon>
          <polygon points="0,-8.5 7.5,0 0,0" fill="#FFFFFF" fill-opacity="0.38" />
        </g>`;
      }
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="${t.cyan}" stroke="${t.bgCard}" stroke-width="1.5" />`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 248" width="1200" height="248" role="img" aria-label="PhamTriHien 30-day GitHub contribution activity pulse wave">
  <defs>
    <clipPath id="act-clip"><rect x="2" y="2" width="1196" height="244" rx="22" /></clipPath>
    <clipPath id="plot-clip"><rect x="${left - 4}" y="${top - 12}" width="${plotW + 8}" height="${plotH + 16}" /></clipPath>
    ${animatedPrismGradient("wave-prism", t, { dur: "8s" })}
    ${glowFilter("wave-glow", 3.5)}
    ${softBlurFilter("wave-orb", 44)}
    <linearGradient id="wave-area" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.cyan}" stop-opacity="${isDark ? 0.36 : 0.28}" />
      <stop offset="55%" stop-color="${t.violet}" stop-opacity="${isDark ? 0.16 : 0.12}" />
      <stop offset="100%" stop-color="${t.magenta}" stop-opacity="0.01" />
    </linearGradient>
    <style>
      .pulse-line {
        stroke-dasharray: 180 1400;
        animation: traceWave 5.5s linear infinite;
      }
      @keyframes traceWave {
        from { stroke-dashoffset: 1580; }
        to { stroke-dashoffset: 0; }
      }
    </style>
  </defs>

  <g clip-path="url(#act-clip)">
    <rect x="2" y="2" width="1196" height="244" rx="22" fill="${t.bgCard}" />
    <g filter="url(#wave-orb)" opacity="${isDark ? 0.2 : 0.12}">
      <circle cx="240" cy="180" r="110" fill="${t.cyan}" />
      <circle cx="640" cy="160" r="120" fill="${t.violet}" />
      <circle cx="1010" cy="175" r="110" fill="${t.magenta}" />
    </g>
    <rect x="2" y="2" width="1196" height="4" fill="url(#wave-prism)" />

    <text x="30" y="42" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="17" font-weight="800" letter-spacing="0.3">30-DAY CONTRIBUTION PULSE</text>

    <rect x="752" y="20" width="170" height="28" rx="14" fill="${t.bgPill}" stroke="${t.cyan}" stroke-opacity="0.6" stroke-width="1.1" />
    <text x="837" y="38.5" text-anchor="middle" fill="${t.cyan}" font-family="${FONT_MONO}" font-size="11.5" font-weight="700">30D TOTAL: ${formatNumber(stats.contributionsLast30Days)}</text>

    <rect x="936" y="20" width="224" height="28" rx="14" fill="${t.bgPill}" stroke="${t.magenta}" stroke-opacity="0.6" stroke-width="1.1" />
    <text x="1048" y="38.5" text-anchor="middle" fill="${t.magenta}" font-family="${FONT_MONO}" font-size="11.5" font-weight="700">PEAK: ${peak.count} (${escapeXml(peakShortDate)})</text>

    ${gridMarkup}

    <g clip-path="url(#plot-clip)">
      ${dropBeamsMarkup}
      <path d="${areaPath}" fill="url(#wave-area)" />
      <!-- 3D Dual-Ribbon Extruded Depth Shadow -->
      <g transform="translate(0, 10)" opacity="0.38">
        <path d="${clampedPath}" fill="none" stroke="${t.magenta}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <path d="${clampedPath}" fill="none" stroke="url(#wave-prism)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" filter="${isDark ? "url(#wave-glow)" : ""}" />
      <path d="${clampedPath}" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="${isDark ? 0.85 : 0.65}" class="pulse-line" />
      ${nodesMarkup}
    </g>

    ${xLabelsMarkup}
    <text x="1158" y="236" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">Synced via GitHub GraphQL · ${escapeXml(stats.generatedDateUtc)} UTC</text>
  </g>
  <rect x="2" y="2" width="1196" height="244" rx="22" fill="none" stroke="${t.border}" stroke-width="1.5" />
</svg>`;
}

export function renderProjectCardSvg(mode, project, repoData) {
  const t = THEMES[mode];
  const isDark = mode === "dark";
  const [c1, c2] = isDark ? project.accentDark : project.accentLight;

  const langName = repoData?.primaryLanguage?.name || "Rust";
  const langColor = repoData?.primaryLanguage?.color || c1;
  const stars = repoData?.stargazerCount ?? 0;
  const forks = repoData?.forkCount ?? 0;
  const updatedLabel = repoData?.pushedAt
    ? new Date(repoData.pushedAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

  let chipX = 24;
  const chipsMarkup = project.chips
    .map((chip) => {
      const w = Math.max(76, Math.round(chip.length * 7.2 + 24));
      const markup = `
      <g transform="translate(${chipX}, 110)">
        <rect x="0" y="0" width="${w}" height="25" rx="8" fill="${t.bgPanel}" stroke="${c1}" stroke-opacity="0.38" stroke-width="1" />
        <text x="${(w / 2).toFixed(1)}" y="16.5" text-anchor="middle" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="11" font-weight="600">${escapeXml(chip)}</text>
      </g>`;
      chipX += w + 10;
      return markup;
    })
    .join("");

  const catWidth = Math.max(108, Math.round(project.category.length * 7.4 + 28));
  const catX = 560 - catWidth;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 584 194" width="584" height="194" role="img" aria-label="${escapeXml(project.repo)} — ${escapeXml(project.tagline)}">
  <defs>
    <clipPath id="card-clip"><rect x="2" y="2" width="580" height="190" rx="20" /></clipPath>
    <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${c1}">
        <animate attributeName="stop-color" values="${c1};${c2};${c1}" dur="6s" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="${c2}">
        <animate attributeName="stop-color" values="${c2};${c1};${c2}" dur="6s" repeatCount="indefinite" />
      </stop>
    </linearGradient>
    ${glowFilter("card-glow", 3)}
    ${softBlurFilter("card-orb", 38)}
    <linearGradient id="card-bevel" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? "0.14" : "0.7"}" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <clipPath id="icon-tile-clip"><rect x="0" y="0" width="40" height="40" rx="12" /></clipPath>
    <style>
      .card-beam {
        stroke-dasharray: 140 1420;
        animation: cardOrbit 7.5s linear infinite;
      }
      @keyframes cardOrbit {
        from { stroke-dashoffset: 1560; }
        to { stroke-dashoffset: 0; }
      }
    </style>
  </defs>

  <g clip-path="url(#card-clip)">
    <rect x="2" y="2" width="580" height="190" rx="20" fill="${t.bgCard}" />
    <g filter="url(#card-orb)" opacity="${isDark ? 0.3 : 0.16}">
      <circle cx="510" cy="36" r="88" fill="${c1}" />
      <circle cx="80" cy="176" r="80" fill="${c2}" />
    </g>

    <!-- Top Animated Gradient Ribbon & 3D Glassmorphic Inner Bevel -->
    <rect x="2" y="2" width="580" height="4.5" fill="url(#accent-grad)" />
    <rect x="2" y="6.5" width="580" height="22" fill="url(#card-bevel)" opacity="0.65" />

    <!-- Subtle Floating 3D Shaded Isometric Accent Cube -->
    ${renderIsoCube(528, 122, 11, c1, c2, isDark ? "#0F172A" : "#E2E8F0", isDark ? "#FFFFFF" : c1, 0.32)}

    <!-- Icon Tile with 3D Glossy Diagonal Reflection -->
    <g transform="translate(24, 24)">
      <rect x="0" y="0" width="40" height="40" rx="12" fill="${t.bgPanel}" stroke="${c1}" stroke-opacity="0.55" stroke-width="1.3" />
      <g clip-path="url(#icon-tile-clip)">
        <polygon points="-4,26 24,-4 36,-4 -4,38" fill="#FFFFFF" opacity="${isDark ? "0.1" : "0.45"}" />
      </g>
      ${renderProjectIcon(project.icon, c1)}
    </g>

    <!-- Repo Title -->
    <text x="78" y="42" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="19.5" font-weight="800" letter-spacing="-0.2">${escapeXml(project.repo)}</text>
    <text x="78" y="61" fill="${c1}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600">github.com/PhamTriHien/${escapeXml(project.repo)}</text>

    <!-- Category Pill -->
    <rect x="${catX}" y="26" width="${catWidth}" height="24" rx="12" fill="${t.bgPill}" stroke="${c2}" stroke-opacity="0.6" stroke-width="1.1" />
    <circle cx="${catX + 12}" cy="38" r="3.4" fill="${c2}">
      <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite" />
    </circle>
    <text x="${catX + 22}" y="42" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="10" font-weight="700" letter-spacing="0.5">${escapeXml(project.category)}</text>

    <!-- Tagline -->
    <text x="24" y="92" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="13.5" font-weight="500">${escapeXml(truncate(project.tagline, 72))}</text>

    <!-- Feature Chips -->
    ${chipsMarkup}

    <!-- Footer Hairline + Live GitHub Metadata -->
    <line x1="24" y1="150" x2="560" y2="150" stroke="${t.borderSoft}" stroke-width="1.1" />
    <circle cx="31" cy="171" r="5" fill="${langColor}" />
    <text x="43" y="175" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="700">${escapeXml(langName)}</text>

    <text x="152" y="175" fill="${t.gold}" font-family="${FONT_MONO}" font-size="12" font-weight="700">★ ${formatNumber(stars)}</text>
    <text x="218" y="175" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="12" font-weight="600">⑂ ${formatNumber(forks)}</text>
    ${updatedLabel ? `<text x="284" y="175" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11.5">Updated ${escapeXml(updatedLabel)}</text>` : ""}

    <text x="560" y="175" text-anchor="end" fill="url(#accent-grad)" font-family="${FONT_MONO}" font-size="12" font-weight="700">Explore →</text>
  </g>

  <rect x="2" y="2" width="580" height="190" rx="20" fill="none" stroke="${t.border}" stroke-width="1.4" />
  <rect x="2" y="2" width="580" height="190" rx="20" fill="none" stroke="url(#accent-grad)" stroke-width="2.2" class="card-beam" filter="${isDark ? "url(#card-glow)" : ""}" />
</svg>`;
}
