import {
  FONT_MONO,
  FONT_SANS,
  THEMES,
  animatedPrismGradient,
  escapeXml,
  glowFilter,
  softBlurFilter,
} from "./svg-theme.mjs";

export function renderHeroSvg(mode, stats) {
  const t = THEMES[mode];
  const isDark = mode === "dark";
  const topLang = stats.topLanguages[0] || { name: "Rust", percent: 42.8 };
  const contribLabel = `${stats.contributionsLastYear} CONTRIBS / YEAR`;
  const repoLabel = `${stats.publicRepos} PUBLIC REPOS`;
  const rustLabel = `${topLang.name.toUpperCase()} ${topLang.percent.toFixed(1)}%`;

  const starCoords = [
    { x: 96, y: 58, r: 1.8, d: "3.2s", c: t.cyan },
    { x: 242, y: 44, r: 1.5, d: "4.1s", c: t.magenta },
    { x: 420, y: 66, r: 2.0, d: "2.9s", c: t.gold },
    { x: 590, y: 48, r: 1.6, d: "3.7s", c: t.emerald },
    { x: 740, y: 74, r: 2.1, d: "3.4s", c: t.violet },
    { x: 850, y: 42, r: 1.5, d: "4.5s", c: t.cyan },
    { x: 1090, y: 54, r: 1.9, d: "3.1s", c: t.magenta },
    { x: 1135, y: 122, r: 1.7, d: "3.8s", c: t.gold },
    { x: 810, y: 248, r: 1.8, d: "3.3s", c: t.emerald },
    { x: 520, y: 266, r: 1.6, d: "4.0s", c: t.cyan },
    { x: 185, y: 254, r: 1.5, d: "3.6s", c: t.violet },
  ];

  const starsMarkup = starCoords
    .map(
      (s, i) => `
      <circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.c}" opacity="${t.starOpacity}">
        <animate attributeName="opacity" values="0.15;${t.starOpacity};0.15" dur="${s.d}" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite" />
        <animate attributeName="r" values="${(s.r * 0.7).toFixed(1)};${(s.r * 1.35).toFixed(1)};${(s.r * 0.7).toFixed(1)}" dur="${s.d}" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite" />
      </circle>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 340" width="1200" height="340" role="img" aria-label="Pham Tri Hien — Systems, Native Desktop &amp; Cross-Platform Engineer">
  <defs>
    <clipPath id="hero-clip">
      <rect x="2" y="2" width="1196" height="336" rx="26" />
    </clipPath>
    ${animatedPrismGradient("prism-stroke", t, { dur: "9s" })}
    ${animatedPrismGradient("prism-title", t, { dur: "7s" })}
    ${animatedPrismGradient("prism-wave-1", t, { dur: "11s" })}
    ${animatedPrismGradient("prism-wave-2", t, { x1: "100%", y1: "0%", x2: "0%", y2: "0%", dur: "13s" })}
    ${glowFilter("neon-glow", 4)}
    ${glowFilter("soft-glow", 2.2)}
    ${softBlurFilter("orb-blur", 48)}
    <pattern id="cyber-grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="${t.gridLine}" stroke-width="1" />
    </pattern>
    <linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isDark ? "#070B17" : "#FFFFFF"}" />
      <stop offset="50%" stop-color="${isDark ? "#0D1328" : "#F5F7FF"}" />
      <stop offset="100%" stop-color="${isDark ? "#0A0E1F" : "#FDF4FF"}" />
    </linearGradient>
    <linearGradient id="core-fill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isDark ? "#131C38" : "#FFFFFF"}" stop-opacity="0.96" />
      <stop offset="100%" stop-color="${isDark ? "#0B1124" : "#EEF2FF"}" stop-opacity="0.92" />
    </linearGradient>
    <style>
      .laser-border {
        stroke-dasharray: 260 2780;
        animation: orbitBorder 8s linear infinite;
      }
      .laser-border-2 {
        stroke-dasharray: 180 2860;
        animation: orbitBorder 8s linear infinite;
        animation-delay: -4s;
      }
      @keyframes orbitBorder {
        from { stroke-dashoffset: 3040; }
        to { stroke-dashoffset: 0; }
      }
      .wave-slide-1 {
        animation: waveMove1 14s linear infinite;
      }
      .wave-slide-2 {
        animation: waveMove2 19s linear infinite;
      }
      @keyframes waveMove1 {
        from { transform: translateX(0px); }
        to { transform: translateX(-600px); }
      }
      @keyframes waveMove2 {
        from { transform: translateX(-600px); }
        to { transform: translateX(0px); }
      }
      .float-slow {
        animation: floatY 5.5s ease-in-out infinite;
      }
      .float-chip-1 {
        animation: floatY 4.6s ease-in-out infinite;
      }
      .float-chip-2 {
        animation: floatY 5.2s ease-in-out infinite;
        animation-delay: -1.8s;
      }
      .float-chip-3 {
        animation: floatY 4.9s ease-in-out infinite;
        animation-delay: -3.1s;
      }
      @keyframes floatY {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-7px); }
      }
      .pulse-led {
        animation: ledPulse 2.2s ease-in-out infinite;
      }
      @keyframes ledPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }
    </style>
  </defs>

  <g clip-path="url(#hero-clip)">
    <rect x="0" y="0" width="1200" height="340" fill="url(#bg-grad)" />
    <rect x="0" y="0" width="1200" height="340" fill="url(#cyber-grid)" />

    <!-- Animated Aurora Plasma Orbs -->
    <g filter="url(#orb-blur)" opacity="${t.orbOpacity}">
      <circle cx="210" cy="95" r="140" fill="${t.cyan}">
        <animate attributeName="cx" values="180;290;220;180" dur="14s" repeatCount="indefinite" />
        <animate attributeName="cy" values="85;140;70;85" dur="11s" repeatCount="indefinite" />
      </circle>
      <circle cx="560" cy="60" r="150" fill="${t.violet}">
        <animate attributeName="cx" values="520;650;490;520" dur="17s" repeatCount="indefinite" />
        <animate attributeName="cy" values="55;120;45;55" dur="13s" repeatCount="indefinite" />
      </circle>
      <circle cx="965" cy="175" r="155" fill="${t.magenta}">
        <animate attributeName="cx" values="980;890;1020;980" dur="15s" repeatCount="indefinite" />
        <animate attributeName="cy" values="170;110;210;170" dur="12s" repeatCount="indefinite" />
      </circle>
      <circle cx="770" cy="285" r="130" fill="${t.gold}">
        <animate attributeName="cx" values="750;860;690;750" dur="16s" repeatCount="indefinite" />
        <animate attributeName="cy" values="290;240;300;290" dur="14s" repeatCount="indefinite" />
      </circle>
      <circle cx="320" cy="295" r="120" fill="${t.emerald}">
        <animate attributeName="cx" values="300;410;260;300" dur="15s" repeatCount="indefinite" />
      </circle>
    </g>

    <!-- Twinkling Cosmic Particles -->
    ${starsMarkup}

    <!-- Drifting Multi-Layer Neon Waves -->
    <g class="wave-slide-1" opacity="${t.waveOpacity1}">
      <path d="M 0 288 Q 150 250 300 288 T 600 288 T 900 288 T 1200 288 T 1500 288 T 1800 288 L 1800 350 L 0 350 Z" fill="url(#prism-wave-1)" />
    </g>
    <g class="wave-slide-2" opacity="${t.waveOpacity2}">
      <path d="M 0 304 Q 150 272 300 304 T 600 304 T 900 304 T 1200 304 T 1500 304 T 1800 304 L 1800 350 L 0 350 Z" fill="url(#prism-wave-2)" />
    </g>

    <!-- Left Content Column -->
    <g transform="translate(56, 52)">
      <!-- Live Status Pill -->
      <rect x="0" y="0" width="386" height="32" rx="16" fill="${t.bgPill}" stroke="${t.border}" stroke-width="1.2" />
      <circle cx="18" cy="16" r="5" fill="${t.emerald}" filter="url(#soft-glow)" class="pulse-led" />
      <circle cx="18" cy="16" r="9" fill="none" stroke="${t.emerald}" stroke-width="1.2" opacity="0.5">
        <animate attributeName="r" values="5;12;5" dur="2.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.7;0;0.7" dur="2.2s" repeatCount="indefinite" />
      </circle>
      <text x="36" y="20.5" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" letter-spacing="1.1">BUILDING NATIVE &amp; CROSS-PLATFORM SYSTEMS</text>

      <!-- Main Holographic Name -->
      <text x="0" y="102" fill="url(#prism-title)" font-family="${FONT_SANS}" font-size="60" font-weight="900" letter-spacing="-1.2" filter="${isDark ? "url(#soft-glow)" : ""}">PHAM TRI HIEN</text>

      <!-- Subtitle & Handle -->
      <text x="2" y="138" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="20" font-weight="600" letter-spacing="0.2">Systems, Native Desktop &amp; Full-Stack Software Engineer</text>
      <text x="2" y="168" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="13.5" font-weight="500">@PhamTriHien  •  TriHienKun  •  Rust · Flutter · C# · TypeScript · Cloud HA</text>

      <!-- Colorful Glass Highlight Chips -->
      <g transform="translate(0, 194)">
        <g transform="translate(0, 0)">
          <g class="float-chip-1">
            <rect x="0" y="0" width="160" height="36" rx="11" fill="${t.bgPanel}" stroke="${t.cyan}" stroke-opacity="0.65" stroke-width="1.3" />
            <circle cx="17" cy="18" r="4" fill="${t.cyan}" />
            <text x="30" y="22.5" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="700">${escapeXml(rustLabel)}</text>
          </g>
        </g>
        <g transform="translate(174, 0)">
          <g class="float-chip-2">
            <rect x="0" y="0" width="176" height="36" rx="11" fill="${t.bgPanel}" stroke="${t.magenta}" stroke-opacity="0.65" stroke-width="1.3" />
            <circle cx="17" cy="18" r="4" fill="${t.magenta}" />
            <text x="30" y="22.5" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="700">${escapeXml(repoLabel)}</text>
          </g>
        </g>
        <g transform="translate(364, 0)">
          <g class="float-chip-3">
            <rect x="0" y="0" width="196" height="36" rx="11" fill="${t.bgPanel}" stroke="${t.emerald}" stroke-opacity="0.65" stroke-width="1.3" />
            <circle cx="17" cy="18" r="4" fill="${t.emerald}" />
            <text x="30" y="22.5" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="700">${escapeXml(contribLabel)}</text>
          </g>
        </g>
      </g>
    </g>

    <!-- Right 3D Orbital Holographic Emblem -->
    <g transform="translate(975, 168)">
      <g class="float-slow">
        <!-- Outer Dashed Radar Ring -->
        <circle cx="0" cy="0" r="118" fill="none" stroke="url(#prism-stroke)" stroke-width="1.5" stroke-dasharray="6 10" opacity="0.65">
          <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="32s" repeatCount="indefinite" />
        </circle>

        <!-- Orbital Ring 1 -->
        <g transform="rotate(-28)">
          <ellipse cx="0" cy="0" rx="108" ry="40" fill="none" stroke="${t.cyan}" stroke-width="2.2" opacity="0.82" filter="url(#soft-glow)" />
          <circle r="6" fill="${t.cyan}" filter="url(#neon-glow)">
            <animateMotion dur="5.2s" repeatCount="indefinite" path="M -108 0 A 108 40 0 1 1 108 0 A 108 40 0 1 1 -108 0" />
          </circle>
        </g>

        <!-- Orbital Ring 2 -->
        <g transform="rotate(32)">
          <ellipse cx="0" cy="0" rx="108" ry="40" fill="none" stroke="${t.magenta}" stroke-width="2.2" opacity="0.82" filter="url(#soft-glow)" />
          <circle r="5.5" fill="${t.magenta}" filter="url(#neon-glow)">
            <animateMotion dur="6.4s" repeatCount="indefinite" path="M 108 0 A 108 40 0 1 1 -108 0 A 108 40 0 1 1 108 0" />
          </circle>
        </g>

        <!-- Orbital Ring 3 -->
        <g transform="rotate(90)">
          <ellipse cx="0" cy="0" rx="96" ry="34" fill="none" stroke="${t.gold}" stroke-width="1.9" opacity="0.72" />
          <circle r="5" fill="${t.gold}" filter="url(#neon-glow)">
            <animateMotion dur="7.6s" repeatCount="indefinite" path="M -96 0 A 96 34 0 1 1 96 0 A 96 34 0 1 1 -96 0" />
          </circle>
        </g>

        <!-- Central Glowing Hexagon Prism Core -->
        <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" fill="url(#core-fill)" stroke="url(#prism-stroke)" stroke-width="2.8" filter="url(#soft-glow)" />
        <polygon points="0,-42 36,-21 36,21 0,42 -36,21 -36,-21" fill="none" stroke="${t.border}" stroke-width="1.1" opacity="0.85" />
        <text x="0" y="-4" text-anchor="middle" fill="url(#prism-title)" font-family="${FONT_MONO}" font-size="22" font-weight="900">&lt;/&gt;</text>
        <text x="0" y="19" text-anchor="middle" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="800" letter-spacing="2.2">PTH</text>
      </g>
    </g>
  </g>

  <!-- Base Frame + Orbiting Neon Laser Beams -->
  <rect x="2" y="2" width="1196" height="336" rx="26" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <rect x="2" y="2" width="1196" height="336" rx="26" fill="none" stroke="url(#prism-stroke)" stroke-width="3" class="laser-border" filter="url(#soft-glow)" />
  <rect x="2" y="2" width="1196" height="336" rx="26" fill="none" stroke="url(#prism-wave-2)" stroke-width="2.6" class="laser-border-2" filter="url(#soft-glow)" />
</svg>`;
}

export function renderTerminalRibbonSvg(mode) {
  const t = THEMES[mode];
  const isDark = mode === "dark";

  const lines = [
    {
      cmd: "whoami --role",
      out: "Rust Systems & Native GPU Desktop Engineer (egui · wgpu · libmpv)",
      accent: t.cyan,
    },
    {
      cmd: "stack --cross-platform",
      out: "Flutter · Dart · Node.js Express 5 · FastAPI · PostgreSQL · Supabase",
      accent: t.magenta,
    },
    {
      cmd: "focus --craft",
      out: "Zero-Bloat Native Clients (5.6 MB Idle RAM) · AI Gateways · Cloud HA",
      accent: t.emerald,
    },
    {
      cmd: "mission --shipping",
      out: "Turning Electron-heavy workflows into silky 60 FPS native software",
      accent: t.gold,
    },
  ];

  const slideDelays = [0, -12, -8, -4];
  const slideStyles = lines
    .map(
      (_, idx) => `
      .slide-${idx} {
        animation: slideCycle 16s ease-in-out infinite;
        animation-delay: ${slideDelays[idx]}s;
      }`
    )
    .join("");

  const slideGroups = lines
    .map(
      (line, idx) => `
    <g class="slide-${idx}">
      <text x="108" y="37" font-family="${FONT_MONO}" font-size="13.5" font-weight="700">
        <tspan fill="${line.accent}">❯</tspan>
        <tspan fill="${t.textMuted}"> phamtrihien</tspan>
        <tspan fill="${t.violet}"> $</tspan>
        <tspan fill="${t.textPrimary}"> ${escapeXml(line.cmd)}</tspan>
        <tspan fill="${t.textMuted}">  →  </tspan>
        <tspan fill="${line.accent}" font-weight="600">${escapeXml(line.out)}</tspan>
      </text>
    </g>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 62" width="1200" height="62" role="img" aria-label="Interactive role showcase terminal">
  <defs>
    ${animatedPrismGradient("term-prism", t, { dur: "8s" })}
    ${glowFilter("term-glow", 2)}
    <style>
      ${slideStyles}
      @keyframes slideCycle {
        0% { opacity: 1; transform: translateY(0px); }
        21% { opacity: 1; transform: translateY(0px); }
        25% { opacity: 0; transform: translateY(-7px); }
        96% { opacity: 0; transform: translateY(7px); }
        100% { opacity: 1; transform: translateY(0px); }
      }
      .cursor-blink {
        animation: blink 1s steps(2, start) infinite;
      }
      @keyframes blink {
        to { opacity: 0; }
      }
    </style>
  </defs>

  <rect x="2" y="2" width="1196" height="58" rx="16" fill="${isDark ? "#0A1020" : "#FFFFFF"}" stroke="${t.border}" stroke-width="1.4" />
  <rect x="2" y="2" width="1196" height="58" rx="16" fill="none" stroke="url(#term-prism)" stroke-width="1.5" opacity="0.65" />

  <!-- Window Traffic Lights -->
  <circle cx="28" cy="31" r="6" fill="#FF5F56" />
  <circle cx="48" cy="31" r="6" fill="#FFBD2E" />
  <circle cx="68" cy="31" r="6" fill="#27C93F" />
  <line x1="88" y1="16" x2="88" y2="46" stroke="${t.border}" stroke-width="1.2" />

  <!-- Animated Cycling Terminal Prompts -->
  ${slideGroups}

  <!-- Blinking Neon Cursor Pill on Right -->
  <rect x="1152" y="20" width="24" height="22" rx="6" fill="${t.bgPill}" stroke="${t.border}" stroke-width="1" />
  <rect x="1160" y="25" width="8" height="12" rx="2" fill="url(#term-prism)" class="cursor-blink" filter="url(#term-glow)" />
</svg>`;
}

export function renderDividerSvg(mode) {
  const t = THEMES[mode];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 28" width="1200" height="28" role="presentation">
  <defs>
    <linearGradient id="div-prism" gradientUnits="userSpaceOnUse" x1="24" y1="14" x2="1176" y2="14">
      <stop offset="0%" stop-color="${t.cyan}">
        <animate attributeName="stop-color" values="${t.cyan};${t.violet};${t.magenta};${t.gold};${t.emerald};${t.cyan}" dur="6s" repeatCount="indefinite" />
      </stop>
      <stop offset="50%" stop-color="${t.magenta}">
        <animate attributeName="stop-color" values="${t.magenta};${t.gold};${t.emerald};${t.cyan};${t.violet};${t.magenta}" dur="6s" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="${t.gold}">
        <animate attributeName="stop-color" values="${t.gold};${t.emerald};${t.cyan};${t.violet};${t.magenta};${t.gold}" dur="6s" repeatCount="indefinite" />
      </stop>
    </linearGradient>
    ${glowFilter("div-glow", 3)}
    <linearGradient id="div-fade" gradientUnits="userSpaceOnUse" x1="16" y1="14" x2="1184" y2="14">
      <stop offset="0%" stop-color="${t.cyan}" stop-opacity="0" />
      <stop offset="14%" stop-color="${t.cyan}" stop-opacity="0.85" />
      <stop offset="38%" stop-color="${t.violet}" stop-opacity="0.95" />
      <stop offset="50%" stop-color="${t.magenta}" stop-opacity="1" />
      <stop offset="68%" stop-color="${t.gold}" stop-opacity="0.92" />
      <stop offset="86%" stop-color="${t.emerald}" stop-opacity="0.85" />
      <stop offset="100%" stop-color="${t.emerald}" stop-opacity="0" />
    </linearGradient>
    <style>
      .beam {
        stroke-dasharray: 260 1200;
        animation: beamSweep 3.6s linear infinite;
      }
      @keyframes beamSweep {
        from { stroke-dashoffset: 1460; }
        to { stroke-dashoffset: 0; }
      }
    </style>
  </defs>

  <rect x="16" y="12.5" width="1168" height="3" rx="1.5" fill="url(#div-fade)" opacity="0.92" />
  <path d="M 16 14 L 1184 14" fill="none" stroke="url(#div-prism)" stroke-width="3.6" stroke-linecap="round" class="beam" filter="url(#div-glow)" />
  <g transform="translate(600, 14)">
    <polygon points="0,-7.5 7.5,0 0,7.5 -7.5,0" fill="url(#div-prism)" filter="url(#div-glow)">
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="8s" repeatCount="indefinite" />
    </polygon>
  </g>
</svg>`;
}

export function renderFooterSvg(mode) {
  const t = THEMES[mode];
  const isDark = mode === "dark";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 148" width="1200" height="148" role="img" aria-label="Pham Tri Hien footer banner">
  <defs>
    <clipPath id="footer-clip">
      <rect x="2" y="2" width="1196" height="144" rx="22" />
    </clipPath>
    ${animatedPrismGradient("foot-prism", t, { dur: "9s" })}
    ${animatedPrismGradient("foot-prism-rev", t, { x1: "100%", y1: "0%", x2: "0%", y2: "0%", dur: "11s" })}
    ${glowFilter("foot-glow", 3)}
    ${softBlurFilter("foot-orb", 34)}
    <style>
      .fw1 { animation: fwSlide1 12s linear infinite; }
      .fw2 { animation: fwSlide2 16s linear infinite; }
      @keyframes fwSlide1 {
        from { transform: translateX(0px); }
        to { transform: translateX(-600px); }
      }
      @keyframes fwSlide2 {
        from { transform: translateX(-600px); }
        to { transform: translateX(0px); }
      }
    </style>
  </defs>

  <g clip-path="url(#footer-clip)">
    <rect x="0" y="0" width="1200" height="148" fill="${isDark ? "#080D1B" : "#F8FAFF"}" />

    <g filter="url(#foot-orb)" opacity="${isDark ? 0.35 : 0.2}">
      <circle cx="240" cy="110" r="95" fill="${t.cyan}" />
      <circle cx="600" cy="115" r="105" fill="${t.magenta}" />
      <circle cx="960" cy="110" r="95" fill="${t.gold}" />
    </g>

    <g class="fw1" opacity="${isDark ? 0.34 : 0.24}">
      <path d="M 0 88 Q 150 48 300 88 T 600 88 T 900 88 T 1200 88 T 1500 88 T 1800 88 L 1800 156 L 0 156 Z" fill="url(#foot-prism)" />
    </g>
    <g class="fw2" opacity="${isDark ? 0.24 : 0.16}">
      <path d="M 0 102 Q 150 66 300 102 T 600 102 T 900 102 T 1200 102 T 1500 102 T 1800 102 L 1800 156 L 0 156 Z" fill="url(#foot-prism-rev)" />
    </g>

    <text x="600" y="54" text-anchor="middle" fill="url(#foot-prism)" font-family="${FONT_SANS}" font-size="22" font-weight="800" letter-spacing="0.4" filter="${isDark ? "url(#foot-glow)" : ""}">Thanks for stopping by — Let&apos;s build something fast &amp; memorable</text>
    <text x="600" y="84" text-anchor="middle" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="13" font-weight="500">Native Speed  •  Clean Architecture  •  Cross-Platform Craftsmanship  •  @PhamTriHien</text>
  </g>

  <rect x="2" y="2" width="1196" height="144" rx="22" fill="none" stroke="url(#foot-prism)" stroke-width="1.6" opacity="0.7" />
</svg>`;
}
