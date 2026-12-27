import {
  FONT_MONO,
  FONT_SANS,
  THEMES,
  animatedPrismGradient,
  escapeXml,
  formatNumber,
  glowFilter,
  softBlurFilter,
} from "./svg-theme.mjs";

const TWO_PI = Math.PI * 2;

function rotatePoint([x, y, z], ax, ay, az) {
  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;

  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  const cosZ = Math.cos(az);
  const sinZ = Math.sin(az);
  return [x2 * cosZ - y1 * sinZ, x2 * sinZ + y1 * cosZ, z2];
}

function projectPoint([x, y, z], cx, cy, scale, camDist) {
  const factor = scale / (camDist - z);
  return {
    x: cx + x * factor,
    y: cy - y * factor,
    z,
    scale: factor,
  };
}

function faceNormal(a, b, c) {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

/**
 * Generates a true perspective-projected 3D rotating cube wireframe + inner shaded
 * crystal octahedron baked into SMIL keyframes for 60 FPS inside GitHub <img>.
 * Each cube edge is animated as its own <line> to guarantee constant SMIL topology.
 */
export function buildHero3DCore(theme, isDark) {
  const frames = 24;
  const dur = "10s";
  const camDist = 4.6;
  const scale = 230;

  const cubeVerts = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
  ];
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  const octScale = 0.78;
  const octVerts = [
    [0, octScale * 1.25, 0],
    [octScale, 0, 0],
    [0, 0, octScale],
    [-octScale, 0, 0],
    [0, 0, -octScale],
    [0, -octScale * 1.25, 0],
  ];
  const octFaces = [
    { idx: [0, 1, 2], color: theme.cyan },
    { idx: [0, 2, 3], color: theme.violet },
    { idx: [0, 3, 4], color: theme.magenta },
    { idx: [0, 4, 1], color: theme.blue },
    { idx: [5, 2, 1], color: theme.emerald },
    { idx: [5, 3, 2], color: theme.gold },
    { idx: [5, 4, 3], color: theme.magenta },
    { idx: [5, 1, 4], color: theme.cyan },
  ];

  const edgeFrames = Array.from({ length: cubeEdges.length }, () => ({
    x1: [],
    y1: [],
    x2: [],
    y2: [],
    op: [],
    sw: [],
  }));
  const vertexFrames = Array.from({ length: 8 }, () => ({ cx: [], cy: [], r: [], op: [] }));
  const octFaceFrames = Array.from({ length: 8 }, () => ({ pts: [], op: [] }));

  for (let f = 0; f <= frames; f++) {
    // Wrap final frame identically to frame 0 for seamless loop
    const t = f === frames ? 0 : f / frames;
    const ay = t * TWO_PI;
    const ax = 0.52 + Math.sin(t * TWO_PI) * 0.24;
    const az = 0.28 * Math.cos(t * TWO_PI);

    const rotCube = cubeVerts.map((v) => rotatePoint(v, ax, ay, az));
    const projCube = rotCube.map((v) => projectPoint(v, 0, 0, scale, camDist));

    for (let e = 0; e < cubeEdges.length; e++) {
      const [a, b] = cubeEdges[e];
      const pa = projCube[a];
      const pb = projCube[b];
      const midZ = (pa.z + pb.z) * 0.5;
      // Depth normalized roughly 0 (back) .. 1 (front)
      const depthNorm = Math.max(0, Math.min(1, (midZ + 1.5) / 3.0));
      edgeFrames[e].x1.push(pa.x.toFixed(1));
      edgeFrames[e].y1.push(pa.y.toFixed(1));
      edgeFrames[e].x2.push(pb.x.toFixed(1));
      edgeFrames[e].y2.push(pb.y.toFixed(1));
      edgeFrames[e].op.push((0.28 + depthNorm * 0.7).toFixed(2));
      edgeFrames[e].sw.push((1.2 + depthNorm * 1.5).toFixed(2));
    }

    for (let i = 0; i < 8; i++) {
      const p = projCube[i];
      const depthNorm = Math.max(0, Math.min(1, (p.z + 1.75) / 3.5));
      vertexFrames[i].cx.push(p.x.toFixed(1));
      vertexFrames[i].cy.push(p.y.toFixed(1));
      vertexFrames[i].r.push((2.4 + depthNorm * 3.4).toFixed(1));
      vertexFrames[i].op.push((0.35 + depthNorm * 0.65).toFixed(2));
    }

    const octRot = octVerts.map((v) => rotatePoint(v, -ax * 0.85, -ay, az * 1.1));
    const octProj = octRot.map((v) => projectPoint(v, 0, 0, scale, camDist));
    for (let i = 0; i < octFaces.length; i++) {
      const [i0, i1, i2] = octFaces[i].idx;
      const p0 = octProj[i0];
      const p1 = octProj[i1];
      const p2 = octProj[i2];
      octFaceFrames[i].pts.push(
        `${p0.x.toFixed(1)},${p0.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
      );
      const n = faceNormal(octRot[i0], octRot[i1], octRot[i2]);
      const light = Math.max(0, n[0] * -0.35 + n[1] * 0.55 + n[2] * 0.76);
      const opacity =
        n[2] > -0.15
          ? isDark
            ? 0.16 + light * 0.44
            : 0.14 + light * 0.36
          : 0.05;
      octFaceFrames[i].op.push(opacity.toFixed(2));
    }
  }

  const octPolygons = octFaces
    .map(
      (face, i) => `
      <polygon points="${octFaceFrames[i].pts[0]}" fill="${face.color}" fill-opacity="${octFaceFrames[i].op[0]}" stroke="${face.color}" stroke-width="1.2" stroke-opacity="0.72" stroke-linejoin="round">
        <animate attributeName="points" values="${octFaceFrames[i].pts.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="fill-opacity" values="${octFaceFrames[i].op.join(";")}" dur="${dur}" repeatCount="indefinite" />
      </polygon>`
    )
    .join("");

  const edgeColors = [
    theme.cyan, theme.violet, theme.magenta, theme.blue,
    theme.emerald, theme.gold, theme.magenta, theme.cyan,
    theme.cyan, theme.magenta, theme.gold, theme.emerald,
  ];
  const cubeLinesMarkup = edgeFrames
    .map(
      (ef, i) => `
      <line x1="${ef.x1[0]}" y1="${ef.y1[0]}" x2="${ef.x2[0]}" y2="${ef.y2[0]}" stroke="${edgeColors[i]}" stroke-width="${ef.sw[0]}" stroke-opacity="${ef.op[0]}" stroke-linecap="round">
        <animate attributeName="x1" values="${ef.x1.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="y1" values="${ef.y1.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="x2" values="${ef.x2.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="y2" values="${ef.y2.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="${ef.op.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="stroke-width" values="${ef.sw.join(";")}" dur="${dur}" repeatCount="indefinite" />
      </line>`
    )
    .join("");

  const vertexColors = [
    theme.cyan, theme.violet, theme.magenta, theme.gold,
    theme.emerald, theme.cyan, theme.magenta, theme.gold,
  ];
  const verticesMarkup = vertexFrames
    .map(
      (vf, i) => `
      <circle cx="${vf.cx[0]}" cy="${vf.cy[0]}" r="${vf.r[0]}" fill="${vertexColors[i]}" opacity="${vf.op[0]}" filter="url(#neon-glow)">
        <animate attributeName="cx" values="${vf.cx.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="cy" values="${vf.cy.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="r" values="${vf.r.join(";")}" dur="${dur}" repeatCount="indefinite" />
        <animate attributeName="opacity" values="${vf.op.join(";")}" dur="${dur}" repeatCount="indefinite" />
      </circle>`
    )
    .join("");

  return `
    <!-- Counter-Rotating Shaded 3D Holographic Crystal Octahedron -->
    <g filter="${isDark ? "url(#soft-glow)" : ""}">
      ${octPolygons}
    </g>

    <!-- Depth-Shaded 12-Edge Rotating 3D Cube Wireframe -->
    <g filter="${isDark ? "url(#soft-glow)" : ""}">
      ${cubeLinesMarkup}
    </g>

    <!-- Depth-Scaled Glowing 3D Cube Vertices -->
    ${verticesMarkup}

    <!-- Crisp Floating Central Emblem -->
    <g>
      <circle cx="0" cy="0" r="28" fill="${isDark ? "#080D1B" : "#FFFFFF"}" fill-opacity="${isDark ? "0.78" : "0.86"}" stroke="url(#prism-stroke)" stroke-width="1.6" />
      <text x="0" y="-2" text-anchor="middle" fill="url(#prism-title)" font-family="${FONT_MONO}" font-size="14" font-weight="900">&lt;/&gt;</text>
      <text x="0" y="13" text-anchor="middle" fill="${theme.textPrimary}" font-family="${FONT_MONO}" font-size="9.5" font-weight="800" letter-spacing="1.8">PTH</text>
    </g>`;
}

/**
 * Generates a compact true 3D spinning wireframe octahedron with constant 12-edge path topology.
 */
export function buildSpinning3DDiamond(cx, cy, size, strokeRef, glowFilterId = "div-glow", dur = "6s") {
  const frames = 20;
  const verts = [
    [0, 1.35, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
    [0, -1.35, 0],
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ];

  const paths = [];
  for (let f = 0; f <= frames; f++) {
    const t = f === frames ? 0 : f / frames;
    const ay = t * TWO_PI;
    const ax = 0.36;
    const proj = verts.map((v) => projectPoint(rotatePoint(v, ax, ay, 0), cx, cy, size * 4.2, 4.4));
    let d = "";
    for (const [a, b] of edges) {
      d += `M${proj[a].x.toFixed(1)} ${proj[a].y.toFixed(1)}L${proj[b].x.toFixed(1)} ${proj[b].y.toFixed(1)}`;
    }
    paths.push(d);
  }

  return `
    <path d="${paths[0]}" fill="none" stroke="${strokeRef}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" filter="url(#${glowFilterId})">
      <animate attributeName="d" values="${paths.join(";")}" dur="${dur}" repeatCount="indefinite" />
    </path>`;
}

/**
 * Renders a floating 3D shaded isometric cube with distinct Top / Left / Right lighting.
 */
export function renderIsoCube(x, y, size, topColor, leftColor, rightColor, strokeColor, opacity = 0.9) {
  const dx = size * 0.866;
  const dy = size * 0.5;
  const top = `${x},${(y - size).toFixed(1)} ${(x + dx).toFixed(1)},${(y - dy).toFixed(1)} ${x},${y} ${(x - dx).toFixed(1)},${(y - dy).toFixed(1)}`;
  const left = `${(x - dx).toFixed(1)},${(y - dy).toFixed(1)} ${x},${y} ${x},${(y + size).toFixed(1)} ${(x - dx).toFixed(1)},${(y + dy).toFixed(1)}`;
  const right = `${(x + dx).toFixed(1)},${(y - dy).toFixed(1)} ${x},${y} ${x},${(y + size).toFixed(1)} ${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`;
  return `
    <g opacity="${opacity}">
      <polygon points="${top}" fill="${topColor}" stroke="${strokeColor}" stroke-width="0.9" stroke-linejoin="round" />
      <polygon points="${left}" fill="${leftColor}" stroke="${strokeColor}" stroke-width="0.9" stroke-linejoin="round" />
      <polygon points="${right}" fill="${rightColor}" stroke="${strokeColor}" stroke-width="0.9" stroke-linejoin="round" />
    </g>`;
}

/**
 * Renders a receding 3D perspective floor grid with animated depth travel.
 */
export function buildPerspectiveFloor({ width, yTop, yBottom, vanishX, vanishY, lineColor, accentColor, isDark }) {
  const rays = [];
  const rayCount = 15;
  for (let i = 0; i <= rayCount; i++) {
    const bx = -260 + (i / rayCount) * (width + 520);
    const t = (yTop - vanishY) / (yBottom - vanishY);
    const tx = vanishX + (bx - vanishX) * t;
    rays.push(
      `<line x1="${tx.toFixed(1)}" y1="${yTop}" x2="${bx.toFixed(1)}" y2="${yBottom}" stroke="${lineColor}" stroke-width="1.05" />`
    );
  }

  const bands = 6;
  const horzLines = [];
  for (let b = 0; b < bands; b++) {
    const ys = [];
    const ops = [];
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const p = (b / bands + (s / steps) / bands) % 1;
      const eased = p * p;
      const y = yTop + eased * (yBottom - yTop);
      ys.push(y.toFixed(1));
      ops.push((0.06 + eased * (isDark ? 0.58 : 0.42)).toFixed(2));
    }
    horzLines.push(`
      <line x1="0" x2="${width}" y1="${ys[0]}" y2="${ys[0]}" stroke="${accentColor}" stroke-width="1.15" opacity="${ops[0]}">
        <animate attributeName="y1" values="${ys.join(";")}" dur="3.6s" repeatCount="indefinite" />
        <animate attributeName="y2" values="${ys.join(";")}" dur="3.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="${ops.join(";")}" dur="3.6s" repeatCount="indefinite" />
      </line>`);
  }

  return `
    <g opacity="${isDark ? 0.65 : 0.48}">
      <line x1="0" y1="${yTop}" x2="${width}" y2="${yTop}" stroke="${accentColor}" stroke-width="1.4" opacity="0.55" />
      ${rays.join("")}
      ${horzLines.join("")}
    </g>`;
}

/**
 * Renders a 3D extruded multi-layer holographic title so the headline pops forward.
 */
export function render3DExtrudedText({ x, y, text, fontSize, isDark, topFill, depthColor1, depthColor2 }) {
  const layers = [];
  const depthSteps = 6;
  for (let i = depthSteps; i >= 1; i--) {
    const dx = (i * 0.9).toFixed(1);
    const dy = (i * 1.15).toFixed(1);
    const col = i > 3 ? depthColor2 : depthColor1;
    const op = isDark
      ? (0.34 + (depthSteps - i) * 0.08).toFixed(2)
      : (0.16 + (depthSteps - i) * 0.05).toFixed(2);
    layers.push(
      `<text x="${(x + Number(dx)).toFixed(1)}" y="${(y + Number(dy)).toFixed(1)}" fill="${col}" fill-opacity="${op}" font-family="${FONT_SANS}" font-size="${fontSize}" font-weight="900" letter-spacing="-1.2">${escapeXml(text)}</text>`
    );
  }
  layers.push(
    `<text x="${(x - 0.8).toFixed(1)}" y="${(y - 0.8).toFixed(1)}" fill="#FFFFFF" fill-opacity="${isDark ? "0.35" : "0.65"}" font-family="${FONT_SANS}" font-size="${fontSize}" font-weight="900" letter-spacing="-1.2">${escapeXml(text)}</text>`
  );
  layers.push(
    `<text x="${x}" y="${y}" fill="${topFill}" font-family="${FONT_SANS}" font-size="${fontSize}" font-weight="900" letter-spacing="-1.2" filter="${isDark ? "url(#soft-glow)" : ""}">${escapeXml(text)}</text>`
  );
  return layers.join("\n      ");
}

/**
 * Renders a 3D Isometric Neon Contribution Skyline cityscape driven by
 * PhamTriHien's live GitHub contribution calendar (last 20 weeks x 7 days).
 */
export function render3DSkylineSvg(mode, stats) {
  const t = THEMES[mode];
  const isDark = mode === "dark";

  const weeks = (stats.recentWeeks || []).slice(-20);
  const numCols = weeks.length || 20;
  const numRows = 7;

  const stepX = 33;
  const stepY = 8.4;
  const tileHalfW = 27.5;
  const tileHalfH = 7.0;
  const originX = 385.5;
  const originY = 148;

  const iso = (col, row, z = 0) => ({
    x: originX + (col - row) * stepX,
    y: originY + (col + row) * stepY - z,
  });

  let maxCount = 1;
  let windowTotal = 0;
  let activeDays = 0;
  let peakCell = { col: 0, row: 0, count: 0, date: "" };

  for (let c = 0; c < weeks.length; c++) {
    const days = weeks[c].contributionDays || [];
    for (let r = 0; r < days.length; r++) {
      const cnt = days[r].contributionCount || 0;
      windowTotal += cnt;
      if (cnt > 0) activeDays += 1;
      if (cnt > maxCount) maxCount = cnt;
      if (cnt >= peakCell.count) {
        peakCell = { col: c, row: r, count: cnt, date: days[r].date };
      }
    }
  }

  function towerPalette(count) {
    const ratio = count / maxCount;
    if (ratio >= 0.72) {
      return isDark
        ? { top: "#FFE066", left: "#FF9F1C", right: "#B45309" }
        : { top: "#FCD34D", left: "#F59E0B", right: "#B45309" };
    }
    if (ratio >= 0.42) {
      return isDark
        ? { top: "#FF66B5", left: "#EC4899", right: "#9D174D" }
        : { top: "#F472B6", left: "#DB2777", right: "#831843" };
    }
    if (ratio >= 0.18) {
      return isDark
        ? { top: "#C084FC", left: "#8B5CF6", right: "#4C1D95" }
        : { top: "#A78BFA", left: "#7C3AED", right: "#4C1D95" };
    }
    return isDark
      ? { top: "#38F9FF", left: "#06B6D4", right: "#155E75" }
      : { top: "#22D3EE", left: "#0891B2", right: "#164E63" };
  }

  const pad = 0.65;
  const bTop = iso(-pad, -pad, -4);
  const bRight = iso(numCols - 1 + pad, -pad, -4);
  const bBottom = iso(numCols - 1 + pad, numRows - 1 + pad, -4);
  const bLeft = iso(-pad, numRows - 1 + pad, -4);
  const slabThickness = 16;

  const baseplateTop = `${bTop.x.toFixed(1)},${bTop.y.toFixed(1)} ${bRight.x.toFixed(1)},${bRight.y.toFixed(1)} ${bBottom.x.toFixed(1)},${bBottom.y.toFixed(1)} ${bLeft.x.toFixed(1)},${bLeft.y.toFixed(1)}`;
  const baseplateLeft = `${bLeft.x.toFixed(1)},${bLeft.y.toFixed(1)} ${bBottom.x.toFixed(1)},${bBottom.y.toFixed(1)} ${bBottom.x.toFixed(1)},${(bBottom.y + slabThickness).toFixed(1)} ${bLeft.x.toFixed(1)},${(bLeft.y + slabThickness).toFixed(1)}`;
  const baseplateRight = `${bRight.x.toFixed(1)},${bRight.y.toFixed(1)} ${bBottom.x.toFixed(1)},${bBottom.y.toFixed(1)} ${bBottom.x.toFixed(1)},${(bBottom.y + slabThickness).toFixed(1)} ${bRight.x.toFixed(1)},${(bRight.y + slabThickness).toFixed(1)}`;

  const shY = 30;
  const shadowPoly = `${bTop.x.toFixed(1)},${(bTop.y + shY).toFixed(1)} ${bRight.x.toFixed(1)},${(bRight.y + shY).toFixed(1)} ${bBottom.x.toFixed(1)},${(bBottom.y + shY).toFixed(1)} ${bLeft.x.toFixed(1)},${(bLeft.y + shY).toFixed(1)}`;

  const cells = [];
  for (let c = 0; c < weeks.length; c++) {
    const days = weeks[c].contributionDays || [];
    for (let r = 0; r < days.length; r++) {
      cells.push({
        col: c,
        row: r,
        count: days[r].contributionCount || 0,
        date: days[r].date,
        depth: c + r,
      });
    }
  }
  cells.sort((a, b) => a.depth - b.depth || a.col - b.col);

  const emptyFill = isDark ? "#131D36" : "#E5ECF8";
  const emptyStroke = isDark ? "#233258" : "#CBD5E1";

  const towersMarkup = [];
  const beaconsMarkup = [];

  for (const cell of cells) {
    const base = iso(cell.col, cell.row, 0);
    if (cell.count <= 0) {
      const pts = `${base.x.toFixed(1)},${(base.y - tileHalfH).toFixed(1)} ${(base.x + tileHalfW).toFixed(1)},${base.y.toFixed(1)} ${base.x.toFixed(1)},${(base.y + tileHalfH).toFixed(1)} ${(base.x - tileHalfW).toFixed(1)},${base.y.toFixed(1)}`;
      towersMarkup.push(
        `<polygon points="${pts}" fill="${emptyFill}" stroke="${emptyStroke}" stroke-width="0.8" />`
      );
      continue;
    }

    const h = Math.round(12 + Math.sqrt(cell.count / maxCount) * 72);
    const pal = towerPalette(cell.count);
    const bx = base.x;
    const by = base.y;
    const ty = by - h;

    const topPts = `${bx.toFixed(1)},${(ty - tileHalfH).toFixed(1)} ${(bx + tileHalfW).toFixed(1)},${ty.toFixed(1)} ${bx.toFixed(1)},${(ty + tileHalfH).toFixed(1)} ${(bx - tileHalfW).toFixed(1)},${ty.toFixed(1)}`;
    const leftPts = `${(bx - tileHalfW).toFixed(1)},${ty.toFixed(1)} ${bx.toFixed(1)},${(ty + tileHalfH).toFixed(1)} ${bx.toFixed(1)},${(by + tileHalfH).toFixed(1)} ${(bx - tileHalfW).toFixed(1)},${by.toFixed(1)}`;
    const rightPts = `${(bx + tileHalfW).toFixed(1)},${ty.toFixed(1)} ${bx.toFixed(1)},${(ty + tileHalfH).toFixed(1)} ${bx.toFixed(1)},${(by + tileHalfH).toFixed(1)} ${(bx + tileHalfW).toFixed(1)},${by.toFixed(1)}`;

    towersMarkup.push(`
      <g>
        <polygon points="${leftPts}" fill="${pal.left}" stroke="${isDark ? "#080D1B" : "#FFFFFF"}" stroke-width="0.6" stroke-linejoin="round" />
        <polygon points="${rightPts}" fill="${pal.right}" stroke="${isDark ? "#080D1B" : "#FFFFFF"}" stroke-width="0.6" stroke-linejoin="round" />
        <polygon points="${topPts}" fill="${pal.top}" stroke="#FFFFFF" stroke-opacity="${isDark ? "0.45" : "0.6"}" stroke-width="0.7" stroke-linejoin="round" />
      </g>`);

    if (cell.count >= Math.max(8, maxCount * 0.45)) {
      const delay = ((cell.col * 0.37 + cell.row * 0.21) % 3).toFixed(2);
      beaconsMarkup.push(`
        <circle cx="${bx.toFixed(1)}" cy="${(ty - 6).toFixed(1)}" r="2.6" fill="${pal.top}" filter="url(#sky-glow)">
          <animate attributeName="cy" values="${(ty - 4).toFixed(1)};${(ty - 32).toFixed(1)}" dur="2.8s" begin="${delay}s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2.8s" begin="${delay}s" repeatCount="indefinite" />
        </circle>`);
    }
  }

  const peakBase = iso(peakCell.col, peakCell.row, 0);
  const peakH = Math.round(12 + Math.sqrt(Math.max(1, peakCell.count) / maxCount) * 72);
  const peakTopY = peakBase.y - peakH;

  const scanStartA = iso(0, -0.4, 2);
  const scanStartB = iso(0, numRows - 0.6, 2);
  const scanEndA = iso(numCols - 1, -0.4, 2);
  const scanEndB = iso(numCols - 1, numRows - 0.6, 2);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 436" width="1200" height="436" role="img" aria-label="PhamTriHien 3D Isometric Contribution Skyline">
  <defs>
    <clipPath id="sky-clip"><rect x="2" y="2" width="1196" height="432" rx="24" /></clipPath>
    ${animatedPrismGradient("sky-prism", t, { dur: "9s" })}
    ${glowFilter("sky-glow", 3.5)}
    ${softBlurFilter("sky-orb", 46)}
    ${softBlurFilter("sky-shadow-blur", 15)}
    <linearGradient id="sky-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isDark ? "#060B18" : "#FFFFFF"}" />
      <stop offset="50%" stop-color="${isDark ? "#0B1226" : "#F5F7FF"}" />
      <stop offset="100%" stop-color="${isDark ? "#090D1E" : "#FDF4FF"}" />
    </linearGradient>
    <linearGradient id="slab-top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isDark ? "#131E3A" : "#EEF2FF"}" />
      <stop offset="100%" stop-color="${isDark ? "#0D152B" : "#E0E7FF"}" />
    </linearGradient>
    <style>
      .island-hover {
        animation: hover3D 6s ease-in-out infinite;
      }
      @keyframes hover3D {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-6px); }
      }
      .sky-border-beam {
        stroke-dasharray: 240 3010;
        animation: skyOrbit 8.5s linear infinite;
      }
      @keyframes skyOrbit {
        from { stroke-dashoffset: 3250; }
        to { stroke-dashoffset: 0; }
      }
    </style>
  </defs>

  <g clip-path="url(#sky-clip)">
    <rect x="0" y="0" width="1200" height="436" fill="url(#sky-bg)" />

    <g filter="url(#sky-orb)" opacity="${isDark ? 0.34 : 0.18}">
      <circle cx="240" cy="248" r="145" fill="${t.cyan}" />
      <circle cx="620" cy="180" r="155" fill="${t.violet}" />
      <circle cx="965" cy="248" r="150" fill="${t.magenta}" />
      <circle cx="840" cy="115" r="110" fill="${t.gold}" />
    </g>

    ${buildPerspectiveFloor({
      width: 1200,
      yTop: 306,
      yBottom: 436,
      vanishX: 600,
      vanishY: 192,
      lineColor: isDark ? "rgba(0, 245, 255, 0.14)" : "rgba(79, 70, 229, 0.12)",
      accentColor: isDark ? t.cyan : t.violet,
      isDark,
    })}

    <rect x="2" y="2" width="1196" height="4.5" fill="url(#sky-prism)" />

    <text x="32" y="44" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="18" font-weight="900" letter-spacing="0.4">3D ISOMETRIC CONTRIBUTION SKYLINE</text>
    <text x="32" y="65" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11.5">Live 20-week GitHub commit cityscape · Painter&apos;s-depth 3D extrusion</text>

    <g transform="translate(706, 22)">
      <rect x="0" y="0" width="144" height="30" rx="15" fill="${t.bgPill}" stroke="${t.cyan}" stroke-opacity="0.65" stroke-width="1.2" />
      <text x="72" y="19.5" text-anchor="middle" fill="${t.cyan}" font-family="${FONT_MONO}" font-size="11" font-weight="700">20W: ${formatNumber(windowTotal)} ACTS</text>

      <rect x="156" y="0" width="136" height="30" rx="15" fill="${t.bgPill}" stroke="${t.violet}" stroke-opacity="0.65" stroke-width="1.2" />
      <text x="224" y="19.5" text-anchor="middle" fill="${t.violet}" font-family="${FONT_MONO}" font-size="11" font-weight="700">${activeDays} ACTIVE DAYS</text>

      <rect x="304" y="0" width="158" height="30" rx="15" fill="${t.bgPill}" stroke="${t.gold}" stroke-opacity="0.7" stroke-width="1.2" />
      <text x="383" y="19.5" text-anchor="middle" fill="${t.gold}" font-family="${FONT_MONO}" font-size="11" font-weight="700">PEAK TOWER: ${peakCell.count}</text>
    </g>

    <polygon points="${shadowPoly}" fill="${isDark ? "#000000" : "#1E1B4B"}" opacity="${isDark ? 0.55 : 0.14}" filter="url(#sky-shadow-blur)" />

    <g class="island-hover">
      <polygon points="${baseplateLeft}" fill="${isDark ? "#111A33" : "#C7D2FE"}" stroke="${t.cyan}" stroke-opacity="0.45" stroke-width="1.2" />
      <polygon points="${baseplateRight}" fill="${isDark ? "#0A1022" : "#A5B4FC"}" stroke="${t.magenta}" stroke-opacity="0.45" stroke-width="1.2" />
      <polygon points="${baseplateTop}" fill="url(#slab-top)" stroke="url(#sky-prism)" stroke-width="1.8" />

      ${towersMarkup.join("")}

      <line x1="${scanStartA.x.toFixed(1)}" y1="${scanStartA.y.toFixed(1)}" x2="${scanStartB.x.toFixed(1)}" y2="${scanStartB.y.toFixed(1)}" stroke="${t.cyan}" stroke-width="2.5" opacity="0.72" filter="url(#sky-glow)">
        <animate attributeName="x1" values="${scanStartA.x.toFixed(1)};${scanEndA.x.toFixed(1)};${scanStartA.x.toFixed(1)}" dur="7s" repeatCount="indefinite" />
        <animate attributeName="y1" values="${scanStartA.y.toFixed(1)};${scanEndA.y.toFixed(1)};${scanStartA.y.toFixed(1)}" dur="7s" repeatCount="indefinite" />
        <animate attributeName="x2" values="${scanStartB.x.toFixed(1)};${scanEndB.x.toFixed(1)};${scanStartB.x.toFixed(1)}" dur="7s" repeatCount="indefinite" />
        <animate attributeName="y2" values="${scanStartB.y.toFixed(1)};${scanEndB.y.toFixed(1)};${scanStartB.y.toFixed(1)}" dur="7s" repeatCount="indefinite" />
      </line>

      ${peakCell.count > 0 ? `
      <ellipse cx="${peakBase.x.toFixed(1)}" cy="${(peakTopY - 8).toFixed(1)}" rx="20" ry="7" fill="none" stroke="${t.gold}" stroke-width="1.8" filter="url(#sky-glow)">
        <animate attributeName="rx" values="14;26;14" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="ry" values="4;9;4" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.15;0.9" dur="2.6s" repeatCount="indefinite" />
      </ellipse>` : ""}

      ${beaconsMarkup.join("")}
    </g>

    <g transform="translate(32, 414)">
      <text x="0" y="0" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600">INTENSITY TIERS:</text>
      <rect x="118" y="-9" width="12" height="10" rx="2.5" fill="${t.cyan}" />
      <text x="135" y="0" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="10.5">Low</text>
      <rect x="170" y="-9" width="12" height="10" rx="2.5" fill="${t.violet}" />
      <text x="187" y="0" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="10.5">Mid</text>
      <rect x="222" y="-9" width="12" height="10" rx="2.5" fill="${t.magenta}" />
      <text x="239" y="0" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="10.5">High</text>
      <rect x="280" y="-9" width="12" height="10" rx="2.5" fill="${t.gold}" />
      <text x="297" y="0" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="10.5">Peak</text>
    </g>
    <text x="1168" y="414" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5">Live GraphQL 3D Render · ${escapeXml(stats.generatedDateUtc)} UTC</text>
  </g>

  <rect x="2" y="2" width="1196" height="432" rx="24" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <rect x="2" y="2" width="1196" height="432" rx="24" fill="none" stroke="url(#sky-prism)" stroke-width="2.6" class="sky-border-beam" filter="${isDark ? "url(#sky-glow)" : ""}" />
</svg>`;
}
