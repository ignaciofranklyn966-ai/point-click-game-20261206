// art.js — every picture in the game is pure inline SVG, drawn here.
// 3D look: one-point perspective room shells (vanishing point 640,330),
// dual-source lighting (teal ambient + warm amber key), contact shadows
// under everything, material textures (wood grain, wallpaper, stone,
// fabric), layered characters with real faces, and hotspots that stay
// invisible until hovered. No raster images, no external assets.

import { SCENES } from './story.js';

// Vanishing point for every room shell.
const VP = { x: 640, y: 330 };
// Back wall rect shared by all three rooms.
const BACK = { x: 340, y: 175, w: 600, h: 375 };

const PAL = {
  night: '#0b1d21',
  wall: '#1d2f3d', wallDark: '#16242e', wallSide: '#14222e', wallSide2: '#182a38',
  ceil: '#0e1a24', ceilDark: '#0b141c',
  floor: '#2a211a', floorLight: '#3a2d22', floorDark: '#1e150e',
  woodTop: '#5c3a21', wood: '#4a3226', woodLight: '#6e4f30', woodMid: '#5d4128',
  woodDark: '#2a1508', woodEdge: '#8c5a35',
  cream: '#eadfc8', creamDark: '#d9c9a8', wainscot: '#c9b48a', wainscotRail: '#a68f66',
  amber: '#f2b04e', amberDeep: '#e8a33d', amberLight: '#ffe9b0',
  red: '#a63d40', redDark: '#7a2e30', velvet: '#8e3235', velvetDark: '#6e2629',
  green: '#5a6e5d', greenDark: '#43544a', greenDeep: '#2e3d33',
  navy: '#2c3e50', navyLit: '#31465c', navyDark: '#101820',
  rust: '#8a4b2d', rustDark: '#5d2f1a', ribbon: '#781c1c',
  stone: '#3c4a55', stoneDark: '#2f3d47', stoneDeep: '#1e2429', stoneLit: '#4a5568',
  skin: '#e8c9a0', skinLit: '#f0d4ae', skinShade: '#c99e72',
  hair: '#3a2418', hairDark: '#241610', hairLit: '#5a3a22',
  brass: '#d9a441', steel: '#6b7a86',
  bellDress: '#6b5b73', bellDressDark: '#4a3f52', bellDressLit: '#7d6b85',
  greyHair: '#a8a8a8', greyHairDark: '#7d7d7d',
};

// ------------------------------------------------------------------ shared defs

function defs() {
  return `<defs>
    <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f2b04e" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="#f2b04e" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#f2b04e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe9b0" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#ffe9b0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="poolGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f2b04e" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#f2b04e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignetteGrad" cx="50%" cy="46%" r="72%">
      <stop offset="55%" stop-color="#050a0f" stop-opacity="0"/>
      <stop offset="100%" stop-color="#050a0f" stop-opacity="0.55"/>
    </radialGradient>
    <radialGradient id="hotGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f2b04e" stop-opacity="0.22"/>
      <stop offset="70%" stop-color="#f2b04e" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#f2b04e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coneGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f2b04e" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#f2b04e" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hallLight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f2b04e" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#f2b04e" stop-opacity="0.12"/>
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0e1a24"/><stop offset="100%" stop-color="#24394a"/>
    </linearGradient>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3a2d22"/><stop offset="100%" stop-color="#1e150e"/>
    </linearGradient>
    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#22384a"/><stop offset="100%" stop-color="#14222e"/>
    </linearGradient>
    <linearGradient id="wallGradDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1a2c3a"/><stop offset="100%" stop-color="#101c26"/>
    </linearGradient>
    <linearGradient id="ceilGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b141c"/><stop offset="100%" stop-color="#16242e"/>
    </linearGradient>
    <linearGradient id="woodTopGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7a5230"/><stop offset="100%" stop-color="#4a2e1a"/>
    </linearGradient>
    <linearGradient id="woodFrontGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5d4128"/><stop offset="100%" stop-color="#33200f"/>
    </linearGradient>
    <linearGradient id="coatGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#31465c"/><stop offset="100%" stop-color="#101820"/>
    </linearGradient>
    <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f0d4ae"/><stop offset="100%" stop-color="#c99e72"/>
    </linearGradient>
    <linearGradient id="bellGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7d6b85"/><stop offset="100%" stop-color="#4a3f52"/>
    </linearGradient>
    <radialGradient id="brassGrad" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stop-color="#ffe9b0"/><stop offset="55%" stop-color="#d9a441"/>
      <stop offset="100%" stop-color="#8a6420"/>
    </radialGradient>
    <linearGradient id="steelGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4a5568"/><stop offset="100%" stop-color="#1e2429"/>
    </linearGradient>
    <linearGradient id="steelDoorGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3a4550"/><stop offset="100%" stop-color="#1a2129"/>
    </linearGradient>
    <radialGradient id="velvetGrad" cx="42%" cy="30%" r="80%">
      <stop offset="0%" stop-color="#b04a4d"/><stop offset="100%" stop-color="#6e2629"/>
    </radialGradient>
    <radialGradient id="faceGrad" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="#f4ecd8"/><stop offset="100%" stop-color="#d9c9a8"/>
    </radialGradient>
    <linearGradient id="shadeGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6e8a72"/><stop offset="100%" stop-color="#2e3d33"/>
    </linearGradient>
    <radialGradient id="emberGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffb347"/><stop offset="60%" stop-color="#e86a1c"/>
      <stop offset="100%" stop-color="#7a2e08"/>
    </radialGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="portraitSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2c3e50"/><stop offset="100%" stop-color="#141d29"/>
    </linearGradient>
    <pattern id="woodGrain" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M4,0 Q8,30 4,60 M22,0 Q18,30 22,60 M40,0 Q44,30 40,60 M54,0 Q50,30 54,60" stroke="#241505" stroke-width="1" fill="none" opacity="0.35"/>
      <path d="M12,0 Q14,30 12,60 M32,0 Q30,30 32,60" stroke="#8c5a35" stroke-width="0.8" fill="none" opacity="0.25"/>
    </pattern>
    <pattern id="wallpaper" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M14,4 L24,14 L14,24 L4,14 Z" fill="none" stroke="#0f1a22" stroke-width="1" opacity="0.5"/>
      <circle cx="14" cy="14" r="1.6" fill="#2c4a5c" opacity="0.7"/>
    </pattern>
    <pattern id="fabricWeave" width="9" height="9" patternUnits="userSpaceOnUse">
      <path d="M0,4.5 L9,4.5 M4.5,0 L4.5,9" stroke="#000000" stroke-width="0.7" opacity="0.18"/>
    </pattern>
    <filter id="blur3" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3"/>
    </filter>
    <filter id="blur6" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
    <clipPath id="floorClip">
      <polygon points="0,800 1280,800 940,550 340,550"/>
    </clipPath>
  </defs>`;
}

// ------------------------------------------------------------------ small helpers

// Soft dark ellipse that grounds a prop to the floor. Nothing floats.
function contactShadow(cx, cy, rx, ry, op) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000000" opacity="${op || 0.5}" filter="url(#blur6)"/>`;
}

// Full-scene vignette: transparent centre, dark edges. Never intercepts clicks.
function vignette(strength) {
  return `<rect width="1280" height="800" fill="url(#vignetteGrad)" opacity="${strength || 1}" pointer-events="none"/>`;
}

// Tiny white diamond gleam on metal (safe dial, knobs, keyholes).
function glint(x, y, s) {
  const k = s || 5;
  return `<path class="glint" d="M${x},${y - k} L${x + k * 0.35},${y - k * 0.35} L${x + k},${y} L${x + k * 0.35},${y + k * 0.35} L${x},${y + k} L${x - k * 0.35},${y + k * 0.35} L${x - k},${y} L${x - k * 0.35},${y - k * 0.35} Z" fill="#ffffff" opacity="0.75"/>`;
}

function rainLines(x0, y0, x1, y1, n, seed) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((seed * 37 + i * 53) % (x1 - x0));
    const y = y0 + ((seed * 91 + i * 29) % (y1 - y0));
    const len = 14 + ((i * 7) % 18);
    s += `<line class="rain" x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + len}" stroke="#9db8c8" stroke-width="1.5" opacity="0.5"/>`;
  }
  return s;
}

// ------------------------------------------------------------------ room shell
// One-point perspective: ceiling, floor and both side walls are trapezoids
// receding to the vanishing point; the back wall is a flat rectangle.

function roomShell(c) {
  return `
  <polygon points="0,0 1280,0 940,175 340,175" fill="url(#ceilGrad)"/>
  <polygon points="600,0 680,0 660,175 620,175" fill="${c.beam}" opacity="0.55"/>
  <polygon points="0,0 340,175 340,550 0,800" fill="${c.wallSide}"/>
  <polygon points="1280,0 940,175 940,550 1280,800" fill="${c.wallSide2}"/>
  <rect x="340" y="175" width="600" height="375" fill="${c.wallGrad}"/>
  ${c.stone ? stoneBackWall() : `<rect x="340" y="175" width="600" height="375" fill="url(#wallpaper)" opacity="0.5"/>`}
  <polygon points="0,800 1280,800 940,550 340,550" fill="url(#floorGrad)"/>
  <g clip-path="url(#floorClip)" stroke="#1e150e" stroke-width="2" opacity="0.55">
    <line x1="440" y1="550" x2="213" y2="800"/><line x1="540" y1="550" x2="426" y2="800"/>
    <line x1="640" y1="550" x2="640" y2="800"/><line x1="740" y1="550" x2="854" y2="800"/>
    <line x1="840" y1="550" x2="1067" y2="800"/>
    <line x1="238" y1="625" x2="1042" y2="625"/><line x1="129" y1="705" x2="1151" y2="705"/>
  </g>
  ${c.stone ? '' : `
  <polygon points="0,629 340,470 340,550 0,800" fill="${c.wainscot}"/>
  <polygon points="1280,629 940,470 940,550 1280,800" fill="${c.wainscot}"/>
  <rect x="340" y="470" width="600" height="80" fill="${c.wainscot}"/>
  <line x1="0" y1="629" x2="340" y2="470" stroke="${c.wainscotRail}" stroke-width="3"/>
  <line x1="1280" y1="629" x2="940" y2="470" stroke="${c.wainscotRail}" stroke-width="3"/>
  <line x1="340" y1="470" x2="940" y2="470" stroke="${c.wainscotRail}" stroke-width="3"/>`}
  `;
}

// Irregular stone blocks for the cellar back wall: light top edges,
// dark bottom edges, mortar joints. Deterministic jitter, no randomness.
function stoneBackWall() {
  const rows = [175, 240, 305, 370, 435, 500];
  const tones = ['#3c4a55', '#33414d', '#42525f'];
  let s = '';
  rows.forEach((y, r) => {
    const off = (r % 2) * 60;
    for (let i = -1; i < 6; i++) {
      const x = 340 + off + i * 110 + ((r * 37 + i * 17) % 9) - 4;
      const w = 106;
      const tone = tones[(r * 2 + i + 6) % 3];
      s += `<rect x="${x}" y="${y}" width="${w}" height="63" fill="${tone}"/>`;
      s += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#5a6a78" stroke-width="2" opacity="0.5"/>`;
      s += `<line x1="${x}" y1="${y + 63}" x2="${x + w}" y2="${y + 63}" stroke="#141a20" stroke-width="2" opacity="0.7"/>`;
    }
  });
  return s;
}

// A rug lying on the floor in perspective, with a woven border.
function rug(cx, cy, rx, ry) {
  return `<g>
    <ellipse cx="${cx}" cy="${cy + 6}" rx="${rx}" ry="${ry}" fill="#000000" opacity="0.35" filter="url(#blur6)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#velvetGrad)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#fabricWeave)" opacity="0.6"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.82}" ry="${ry * 0.78}" fill="none" stroke="#eadfc8" stroke-width="2.5" opacity="0.45"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.6}" ry="${ry * 0.55}" fill="none" stroke="#eadfc8" stroke-width="1.5" opacity="0.3"/>
  </g>`;
}

// A door in the near wall, slightly ajar, warm light spilling through.
function nearDoor(x, y, w, h, lit) {
  return `<g>
    <rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 12}" fill="url(#woodFrontGrad)"/>
    <rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 12}" fill="url(#woodGrain)" opacity="0.5"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0d0906"/>
    <polygon points="${x + w * 0.55},${y + 12} ${x + w},${y} ${x + w},${y + h} ${x + w * 0.55},${y + h}" fill="url(#hallLight)" opacity="0.7" pointer-events="none"/>
    <polygon points="${x},${y} ${x + w * 0.55},${y + 12} ${x + w * 0.55},${y + h} ${x},${y + h}" fill="url(#woodFrontGrad)"/>
    <polygon points="${x},${y} ${x + w * 0.55},${y + 12} ${x + w * 0.55},${y + h} ${x},${y + h}" fill="url(#woodGrain)" opacity="0.4"/>
    <rect x="${x + 14}" y="${y + 30}" width="${w * 0.32}" height="70" fill="none" stroke="#241b14" stroke-width="2"/>
    <rect x="${x + 14}" y="${y + 130}" width="${w * 0.32}" height="70" fill="none" stroke="#241b14" stroke-width="2"/>
    <circle cx="${x + w * 0.48}" cy="${y + h * 0.55}" r="6" fill="url(#brassGrad)"/>
    ${glint(x + w * 0.48, y + h * 0.55, 4)}
    <rect x="${x}" y="${y + h - 6}" width="${w}" height="6" fill="#f2b04e" opacity="0.25"/>
  </g>`;
}

// ------------------------------------------------------------------ study

function studyScene() {
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" data-scene="study">
  ${defs()}
  ${roomShell({ beam: '#0b141c', wallSide: PAL.wallSide, wallSide2: PAL.wallSide2, wallGrad: 'url(#wallGrad)', wainscot: PAL.wainscot, wainscotRail: PAL.wainscotRail })}
  ${rug(640, 700, 250, 38)}
  <g>
    ${contactShadow(160, 608, 115, 12, 0.45)}
    <polygon points="250,392 266,404 266,612 250,600" fill="${PAL.stoneDark}"/>
    <rect x="60" y="390" width="190" height="210" fill="url(#steelGrad)"/>
    <line x1="60" y1="460" x2="250" y2="460" stroke="#16242e" stroke-width="2" opacity="0.5"/>
    <line x1="60" y1="530" x2="250" y2="530" stroke="#16242e" stroke-width="2" opacity="0.5"/>
    <line x1="155" y1="390" x2="155" y2="460" stroke="#16242e" stroke-width="2" opacity="0.4"/>
    <polygon points="52,390 250,390 266,404 68,404" fill="url(#woodTopGrad)"/>
    <line x1="52" y1="390" x2="250" y2="390" stroke="#8c5a35" stroke-width="2"/>
    <rect x="88" y="442" width="134" height="148" fill="#0d0906"/>
    <ellipse cx="155" cy="560" rx="62" ry="22" fill="url(#lampGlow)" opacity="0.7" pointer-events="none"/>
    <ellipse cx="130" cy="566" rx="26" ry="8" fill="url(#emberGrad)"/>
    <ellipse cx="168" cy="572" rx="30" ry="9" fill="url(#emberGrad)"/>
    <ellipse cx="198" cy="566" rx="22" ry="7" fill="url(#emberGrad)"/>
    <path d="M150,566 Q146,540 152,528 Q158,542 156,566 Z" fill="#f2b04e" opacity="0.85"/>
    <path d="M180,570 Q176,548 182,536 Q188,550 186,570 Z" fill="#e8a33d" opacity="0.8"/>
    <g>
      <rect x="92" y="368" width="4" height="22" fill="#d9a441"/>
      <path d="M94,368 Q90,356 94,350 Q98,356 94,368 Z" fill="#ffe9b0"/>
      <rect x="212" y="368" width="4" height="22" fill="#d9a441"/>
      <path d="M214,368 Q210,356 214,350 Q218,356 214,368 Z" fill="#ffe9b0"/>
    </g>
  </g>
  <g>
    <polygon points="235,120 243,128 243,290 235,290" fill="${PAL.woodDark}"/>
    <rect x="105" y="120" width="130" height="170" fill="url(#woodTopGrad)"/>
    <rect x="111" y="126" width="118" height="158" fill="none" stroke="#d9a441" stroke-width="2"/>
    <rect x="115" y="130" width="110" height="150" fill="url(#portraitSky)"/>
    <ellipse cx="170" cy="182" rx="15" ry="18" fill="url(#skinGrad)"/>
    <path d="M155,176 Q156,160 170,158 Q184,160 185,176 Q180,164 170,164 Q160,164 155,176 Z" fill="${PAL.hairDark}"/>
    <circle cx="164" cy="180" r="1.4" fill="#241a12"/><circle cx="176" cy="180" r="1.4" fill="#241a12"/>
    <path d="M166,190 Q170,192 174,190" stroke="#8a4a3a" stroke-width="1.4" fill="none"/>
    <path d="M142,280 Q170,232 198,280 Z" fill="#2c3e50"/>
    <path d="M162,252 L170,266 L178,252 L170,244 Z" fill="#eadfc8"/>
    <rect x="150" y="294" width="40" height="9" fill="url(#brassGrad)"/>
  </g>
  <g>
    ${contactShadow(375, 478, 95, 10, 0.45)}
    <polygon points="300,130 450,130 462,116 312,116" fill="url(#woodTopGrad)"/>
    <polygon points="450,130 462,116 462,456 450,470" fill="${PAL.woodDark}"/>
    <rect x="300" y="130" width="150" height="340" fill="url(#woodFrontGrad)"/>
    <rect x="300" y="130" width="150" height="340" fill="url(#woodGrain)" opacity="0.45"/>
    <rect x="300" y="130" width="150" height="340" fill="none" stroke="${PAL.woodLight}" stroke-width="3"/>
    ${shelfBooks(312, 158, 126)}
    <rect x="312" y="212" width="126" height="8" fill="${PAL.woodLight}"/>
    <rect x="312" y="230" width="126" height="56" fill="#7a2e30" stroke="#241b14" stroke-width="2"/>
    <text x="375" y="256" font-family="Georgia, serif" font-size="12" fill="#eadfc8" text-anchor="middle">Crane &amp; Marsh</text>
    <text x="375" y="274" font-family="Georgia, serif" font-size="12" fill="#eadfc8" text-anchor="middle">1947</text>
    <rect x="312" y="292" width="126" height="8" fill="${PAL.woodLight}"/>
    ${shelfBooks(312, 318, 126)}
    <rect x="312" y="372" width="126" height="8" fill="${PAL.woodLight}"/>
    ${shelfBooks(312, 398, 126)}
    <rect x="312" y="452" width="126" height="8" fill="${PAL.woodLight}"/>
  </g>
  <g>
    ${contactShadow(805, 602, 185, 14, 0.5)}
    <polygon points="660,440 950,440 970,466 640,466" fill="url(#woodTopGrad)"/>
    <polygon points="660,440 950,440 970,466 640,466" fill="url(#woodGrain)" opacity="0.4"/>
    <polygon points="970,466 950,440 950,570 970,596" fill="${PAL.woodDark}"/>
    <rect x="640" y="466" width="330" height="130" fill="url(#woodFrontGrad)"/>
    <rect x="640" y="466" width="330" height="130" fill="url(#woodGrain)" opacity="0.35"/>
    <line x1="640" y1="466" x2="970" y2="466" stroke="#8c5a35" stroke-width="2"/>
    <rect x="700" y="480" width="190" height="58" fill="#6e4f30" stroke="#2a211a" stroke-width="2"/>
    <rect x="700" y="480" width="190" height="8" fill="#8c5a35" opacity="0.6"/>
    <circle cx="795" cy="509" r="6" fill="url(#brassGrad)"/>
    ${glint(795, 509, 4)}
    <rect x="700" y="545" width="190" height="45" fill="#5d4128" stroke="#2a211a" stroke-width="2"/>
    <circle cx="795" cy="567" r="5" fill="url(#brassGrad)"/>
    <rect x="700" y="446" width="70" height="14" fill="#eadfc8" opacity="0.92" transform="rotate(-2 735 453)"/>
    <rect x="782" y="448" width="46" height="11" fill="#d9c9a8" transform="rotate(1 805 453)"/>
    <rect x="818" y="446" width="12" height="12" rx="3" fill="#1a1a1a"/>
    <g>
      <rect x="880" y="400" width="10" height="40" fill="#8a6420"/>
      <polygon points="858,400 912,400 898,372 872,372" fill="url(#shadeGrad)"/>
      <line x1="858" y1="400" x2="912" y2="400" stroke="#8fae96" stroke-width="1.5" opacity="0.7"/>
      <circle cx="885" cy="360" r="26" fill="url(#lampGlow)" pointer-events="none"/>
      <circle cx="885" cy="360" r="9" fill="#ffe9b0"/>
      <ellipse cx="885" cy="452" rx="55" ry="8" fill="url(#poolGrad)" pointer-events="none"/>
    </g>
    <polygon points="868,372 902,372 960,600 810,600" fill="url(#coneGrad)" opacity="0.45" pointer-events="none"/>
    <ellipse cx="885" cy="380" rx="260" ry="120" fill="url(#lampGlow)" opacity="0.5" pointer-events="none"/>
  </g>
  <g>
    <rect x="1030" y="130" width="170" height="300" fill="url(#woodTopGrad)"/>
    <rect x="1044" y="144" width="142" height="272" fill="url(#nightSky)"/>
    <line x1="1115" y1="144" x2="1115" y2="416" stroke="#6e4f30" stroke-width="6"/>
    <line x1="1044" y1="280" x2="1186" y2="280" stroke="#6e4f30" stroke-width="6"/>
    ${rainLines(1052, 152, 1178, 408, 14, 3)}
    <circle cx="1082" cy="200" r="28" fill="url(#bulbGlow)" pointer-events="none"/>
    <circle cx="1082" cy="200" r="17" fill="#eadfc8" opacity="0.85"/>
    <path d="M1044,416 L1052,380 L1080,396 L1110,378 L1140,398 L1170,382 L1186,416 Z" fill="#0d1218"/>
    <polygon points="1200,130 1212,138 1212,438 1200,430" fill="${PAL.woodDark}"/>
    ${drape(1000, 108, 36, 340)}
    ${drape(1196, 108, 36, 340)}
    <polygon points="995,108 1237,108 1230,132 1002,132" fill="${PAL.greenDark}"/>
  </g>
  <g>
    ${contactShadow(1120, 642, 80, 10, 0.45)}
    <rect x="1055" y="500" width="130" height="110" rx="18" fill="url(#velvetGrad)"/>
    <rect x="1055" y="500" width="130" height="110" rx="18" fill="url(#fabricWeave)" opacity="0.5"/>
    <path d="M1062,512 Q1120,498 1178,512" stroke="#c96a6d" stroke-width="2" fill="none" opacity="0.6"/>
    <circle cx="1120" cy="545" r="4" fill="#5d1f22"/>
    <rect x="1040" y="560" width="26" height="80" rx="12" fill="url(#velvetGrad)"/>
    <rect x="1164" y="560" width="26" height="80" rx="12" fill="url(#velvetGrad)"/>
    <rect x="1050" y="600" width="140" height="26" rx="10" fill="#7a2e30"/>
    <line x1="1050" y1="604" x2="1190" y2="604" stroke="#c96a6d" stroke-width="1.5" opacity="0.5"/>
    <rect x="1060" y="626" width="10" height="16" fill="${PAL.woodDark}"/>
    <rect x="1170" y="626" width="10" height="16" fill="${PAL.woodDark}"/>
  </g>
  ${nearDoor(560, 560, 160, 240)}
  <g id="mrs-bell-art">${mrsBellArt()}</g>
  ${vignette(1)}
  ${hotspotShapes('study')}
  </svg>`;
}

// One shelf of books: deterministic widths, heights and colours.
function shelfBooks(x, y, w) {
  const cols = ['#7a2e30', '#43544a', '#2c3e50', '#d9c9a8', '#5d4128', '#6e4f30', '#8e3235'];
  const widths = [14, 11, 16, 12, 15, 10, 13, 12, 15, 11];
  let s = '';
  let cx = x;
  let i = 0;
  while (cx < x + w - 12 && i < 10) {
    const bw = widths[i];
    const bh = 34 + ((i * 13 + 7) % 16);
    const col = cols[(i * 3 + 1) % cols.length];
    s += `<rect x="${cx}" y="${y + 52 - bh}" width="${bw}" height="${bh}" fill="${col}" stroke="#1e150e" stroke-width="1"/>`;
    s += `<line x1="${cx}" y1="${y + 52 - bh + 4}" x2="${cx + bw}" y2="${y + 52 - bh + 4}" stroke="#eadfc8" stroke-width="1" opacity="0.3"/>`;
    cx += bw + 1;
    i++;
  }
  // One leaning book at the end of the shelf.
  s += `<polygon points="${cx},${y + 52} ${cx + 12},${y + 8} ${cx + 22},${y + 12} ${cx + 10},${y + 52}" fill="#43544a" stroke="#1e150e" stroke-width="1"/>`;
  return s;
}

// A curtain panel with vertical folds: alternating lit and shadow strips.
function drape(x, y, w, h) {
  const strips = 4;
  const sw = w / strips;
  let s = '';
  for (let i = 0; i < strips; i++) {
    const tone = i % 2 === 0 ? '#5a6e5d' : '#3a4a3e';
    s += `<rect x="${x + i * sw}" y="${y}" width="${sw}" height="${h}" fill="${tone}"/>`;
    s += `<line x1="${x + i * sw}" y1="${y}" x2="${x + i * sw}" y2="${y + h}" stroke="#1e2a22" stroke-width="1.5" opacity="0.6"/>`;
  }
  s += `<path d="M${x},${y + h} Q${x + w / 2},${y + h - 14} ${x + w},${y + h}" fill="none" stroke="#1e2a22" stroke-width="2" opacity="0.5"/>`;
  return `<g>${s}</g>`;
}

// ------------------------------------------------------------------ hallway

function hallwayScene() {
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" data-scene="hallway">
  ${defs()}
  ${roomShell({ beam: '#0b141c', wallSide: '#101c26', wallSide2: '#14222e', wallGrad: 'url(#wallGradDark)', wainscot: '#8a7a5c', wainscotRail: '#6b5d45' })}
  <polygon points="560,550 720,550 900,800 380,800" fill="url(#velvetGrad)"/>
  <polygon points="560,550 720,550 900,800 380,800" fill="url(#fabricWeave)" opacity="0.5"/>
  <polygon points="584,566 696,566 852,776 428,776" fill="none" stroke="#eadfc8" stroke-width="2" opacity="0.4"/>
  <path d="M640,640 L656,660 L640,680 L624,660 Z" fill="none" stroke="#eadfc8" stroke-width="1.5" opacity="0.4"/>
  <g>
    <line x1="380" y1="792" x2="380" y2="800" stroke="#eadfc8" stroke-width="1.5" opacity="0.4"/>
    <line x1="420" y1="792" x2="420" y2="800" stroke="#eadfc8" stroke-width="1.5" opacity="0.4"/>
    <line x1="860" y1="792" x2="860" y2="800" stroke="#eadfc8" stroke-width="1.5" opacity="0.4"/>
    <line x1="900" y1="792" x2="900" y2="800" stroke="#eadfc8" stroke-width="1.5" opacity="0.4"/>
  </g>
  <g>
    ${contactShadow(865, 662, 90, 12, 0.5)}
    <polygon points="785,120 945,120 930,100 800,100" fill="url(#woodTopGrad)"/>
    <circle cx="865" cy="92" r="6" fill="url(#brassGrad)"/>
    ${glint(865, 92, 4)}
    <polygon points="930,120 945,120 945,640 930,660" fill="${PAL.woodDark}"/>
    <rect x="800" y="120" width="130" height="540" fill="url(#woodFrontGrad)"/>
    <rect x="800" y="120" width="130" height="540" fill="url(#woodGrain)" opacity="0.4"/>
    <rect x="800" y="120" width="130" height="540" fill="none" stroke="${PAL.woodLight}" stroke-width="3"/>
    <circle cx="865" cy="280" r="58" fill="url(#faceGrad)"/>
    <circle cx="865" cy="280" r="58" fill="none" stroke="#6e4f30" stroke-width="6"/>
    <circle cx="865" cy="280" r="50" fill="none" stroke="#8a6420" stroke-width="1.5" opacity="0.6"/>
    ${[12, 3, 6, 9].map((n) => {
      const a = ((n % 12) / 12) * Math.PI * 2 - Math.PI / 2;
      const x = 865 + Math.cos(a) * 40; const y = 280 + Math.sin(a) * 40;
      return `<text x="${x}" y="${y + 4}" font-family="Georgia, serif" font-size="13" fill="#3a2d22" text-anchor="middle">${n}</text>`;
    }).join('')}
    ${[1, 2, 4, 5, 7, 8, 10, 11].map((n) => {
      const a = ((n % 12) / 12) * Math.PI * 2 - Math.PI / 2;
      const x1 = 865 + Math.cos(a) * 46; const y1 = 280 + Math.sin(a) * 46;
      const x2 = 865 + Math.cos(a) * 50; const y2 = 280 + Math.sin(a) * 50;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3a2d22" stroke-width="2"/>`;
    }).join('')}
    <line x1="867" y1="282" x2="867" y2="244" stroke="#5d4128" stroke-width="5" stroke-linecap="round" opacity="0.4"/>
    <line class="clock-hand" x1="865" y1="280" x2="865" y2="242" stroke="#3a2d22" stroke-width="5" stroke-linecap="round"/>
    <line x1="867" y1="282" x2="887" y2="302" stroke="#8a6420" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
    <line class="clock-hand" x1="865" y1="280" x2="885" y2="300" stroke="#e8a33d" stroke-width="4" stroke-linecap="round"/>
    <circle cx="865" cy="280" r="5" fill="url(#brassGrad)"/>
    ${glint(865, 280, 4)}
    <rect x="830" y="360" width="70" height="120" fill="url(#glassGrad)"/>
    <rect x="830" y="360" width="70" height="120" fill="none" stroke="${PAL.woodLight}" stroke-width="3"/>
    <polygon points="830,360 900,360 872,420 858,420" fill="#ffffff" opacity="0.05"/>
    <line class="pendulum" x1="865" y1="370" x2="865" y2="440" stroke="#d9c9a8" stroke-width="3"/>
    <circle class="pendulum" cx="865" cy="452" r="14" fill="url(#brassGrad)"/>
    ${glint(865, 452, 4)}
    <rect x="785" y="640" width="160" height="20" fill="${PAL.woodDark}"/>
  </g>
  <g>
    <ellipse cx="740" cy="300" rx="90" ry="60" fill="url(#lampGlow)" opacity="0.5" pointer-events="none"/>
    <ellipse cx="740" cy="640" rx="70" ry="12" fill="url(#poolGrad)" pointer-events="none"/>
    <rect x="734" y="270" width="12" height="26" fill="#8a6420"/>
    <path d="M722,296 L758,296 L748,272 L732,272 Z" fill="url(#shadeGrad)"/>
    <circle cx="740" cy="300" r="10" fill="#ffe9b0"/>
  </g>
  <g>
    ${contactShadow(175, 642, 85, 10, 0.45)}
    <ellipse cx="174" cy="636" rx="46" ry="10" fill="${PAL.woodDark}"/>
    <rect x="168" y="300" width="12" height="340" fill="url(#woodFrontGrad)"/>
    <line x1="168" y1="300" x2="180" y2="300" stroke="#8c5a35" stroke-width="2"/>
    <path d="M174,306 Q150,296 138,308" stroke="#8a6420" stroke-width="3" fill="none"/>
    <circle cx="138" cy="308" r="4" fill="url(#brassGrad)"/>
    <path d="M174,306 Q198,296 210,308" stroke="#8a6420" stroke-width="3" fill="none"/>
    <circle cx="210" cy="308" r="4" fill="url(#brassGrad)"/>
    <ellipse cx="174" cy="312" rx="34" ry="8" fill="${PAL.rust}"/>
    <path d="M146,312 Q144,292 174,290 Q204,292 202,312 Q174,318 146,312 Z" fill="${PAL.rust}"/>
    <path d="M146,312 Q174,318 202,312 L202,306 Q174,300 146,306 Z" fill="${PAL.rustDark}"/>
    <path d="M138,344 Q120,380 128,470 L222,470 Q230,380 212,344 Q174,332 138,344 Z" fill="url(#coatGrad)"/>
    <path d="M138,344 Q120,380 128,470 L222,470 Q230,380 212,344 Q174,332 138,344 Z" fill="url(#fabricWeave)" opacity="0.5"/>
    <line x1="160" y1="350" x2="156" y2="466" stroke="#1e2a3a" stroke-width="2" opacity="0.5"/>
    <line x1="190" y1="350" x2="194" y2="466" stroke="#1e2a3a" stroke-width="2" opacity="0.5"/>
    <circle cx="166" cy="400" r="3" fill="#141d29"/><circle cx="184" cy="400" r="3" fill="#141d29"/>
    <rect x="120" y="330" width="72" height="10" fill="${PAL.woodLight}"/>
    <rect x="120" y="380" width="72" height="10" fill="${PAL.woodLight}"/>
    <rect x="110" y="630" width="92" height="14" fill="${PAL.woodLight}"/>
  </g>
  <g>
    ${contactShadow(495, 532, 85, 8, 0.45)}
    <polygon points="420,430 570,430 582,446 432,446" fill="url(#woodTopGrad)"/>
    <line x1="420" y1="430" x2="570" y2="430" stroke="#8c5a35" stroke-width="2"/>
    <rect x="430" y="446" width="10" height="80" fill="${PAL.woodDark}"/>
    <rect x="550" y="446" width="10" height="80" fill="${PAL.woodDark}"/>
    <rect x="430" y="500" width="130" height="8" fill="${PAL.woodMid}"/>
    <rect x="445" y="380" width="100" height="52" rx="10" fill="#1a1a1a"/>
    <rect x="445" y="380" width="100" height="10" rx="5" fill="#2e2e2e"/>
    <circle cx="470" cy="398" r="14" fill="#eadfc8"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return `<circle cx="${470 + Math.cos(a) * 8}" cy="${398 + Math.sin(a) * 8}" r="1.8" fill="#16242e"/>`;
    }).join('')}
    <circle cx="470" cy="398" r="3" fill="#16242e"/>
    <path d="M452,380 Q450,366 462,366 L528,366 Q540,366 538,380" fill="#1a1a1a"/>
    <path d="M452,380 Q450,366 462,366 L528,366 Q540,366 538,380" fill="none" stroke="#3a3a3a" stroke-width="1.5"/>
    <path d="M545,432 Q556,452 548,470 Q540,452 545,432" fill="none" stroke="#0d0d0d" stroke-width="2"/>
  </g>
  <g>
    <polygon points="390,180 396,186 396,290 390,290" fill="${PAL.woodDark}"/>
    <rect x="300" y="180" width="90" height="110" fill="url(#woodTopGrad)"/>
    <rect x="306" y="186" width="78" height="98" fill="none" stroke="#d9a441" stroke-width="1.5"/>
    <rect x="310" y="190" width="70" height="90" fill="url(#portraitSky)"/>
    <ellipse cx="345" cy="222" rx="11" ry="13" fill="url(#skinGrad)"/>
    <path d="M334,218 Q335,206 345,205 Q355,206 356,218 Q351,210 345,210 Q339,210 334,218 Z" fill="${PAL.hairDark}"/>
    <circle cx="341" cy="220" r="1.1" fill="#241a12"/><circle cx="349" cy="220" r="1.1" fill="#241a12"/>
    <path d="M328,280 Q345,248 362,280 Z" fill="#2c3e50"/>
  </g>
  <g>
    ${contactShadow(1095, 652, 100, 10, 0.5)}
    <polygon points="1180,220 1192,230 1192,660 1180,650" fill="${PAL.woodDark}"/>
    <rect x="1004" y="214" width="182" height="446" fill="url(#woodFrontGrad)"/>
    <rect x="1004" y="214" width="182" height="446" fill="url(#woodGrain)" opacity="0.4"/>
    <rect x="1018" y="228" width="154" height="414" fill="url(#woodFrontGrad)"/>
    <rect x="1030" y="244" width="56" height="150" fill="none" stroke="#241b14" stroke-width="3"/>
    <line x1="1030" y1="244" x2="1086" y2="244" stroke="#8c5a35" stroke-width="1.5" opacity="0.6"/>
    <rect x="1104" y="244" width="56" height="150" fill="none" stroke="#241b14" stroke-width="3"/>
    <line x1="1104" y1="244" x2="1160" y2="244" stroke="#8c5a35" stroke-width="1.5" opacity="0.6"/>
    <rect x="1030" y="420" width="56" height="150" fill="none" stroke="#241b14" stroke-width="3"/>
    <rect x="1104" y="420" width="56" height="150" fill="none" stroke="#241b14" stroke-width="3"/>
    <circle cx="1150" cy="440" r="10" fill="url(#brassGrad)"/>
    ${glint(1150, 440, 4)}
    <circle cx="1150" cy="472" r="5" fill="#14100c"/>
    <path d="M1150,472 L1150,480 M1147,476 L1153,476" stroke="#14100c" stroke-width="2"/>
  </g>
  ${nearDoor(560, 560, 160, 240)}
  <ellipse cx="865" cy="300" rx="200" ry="140" fill="url(#lampGlow)" opacity="0.55" pointer-events="none"/>
  ${vignette(1)}
  ${hotspotShapes('hallway')}
  </svg>`;
}

// ------------------------------------------------------------------ cellar

function cellarScene() {
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" data-scene="cellar">
  ${defs()}
  ${roomShell({ beam: '#0a0f13', wallSide: '#232d36', wallSide2: '#1b232b', wallGrad: 'url(#wallGradDark)', wainscot: '', wainscotRail: '', stone: true })}
  <rect x="340" y="190" width="600" height="18" fill="url(#woodFrontGrad)"/>
  <line x1="340" y1="190" x2="940" y2="190" stroke="#8c5a35" stroke-width="1.5" opacity="0.6"/>
  <g>
    <polygon points="628,170 652,170 760,560 520,560" fill="url(#coneGrad)" opacity="0.45" pointer-events="none"/>
    <ellipse cx="640" cy="560" rx="130" ry="22" fill="url(#poolGrad)" pointer-events="none"/>
  </g>
  <g class="sway">
    <line x1="640" y1="0" x2="640" y2="150" stroke="#0f1a22" stroke-width="4"/>
    <circle cx="640" cy="170" r="90" fill="url(#bulbGlow)" pointer-events="none"/>
    <circle cx="640" cy="170" r="18" fill="#ffe9b0"/>
    <path d="M628,150 L652,150 L646,170 L634,170 Z" fill="#3a3f4a"/>
  </g>
  <g>
    ${contactShadow(640, 522, 130, 12, 0.5)}
    <polygon points="520,300 760,300 772,288 532,288" fill="url(#steelGrad)"/>
    <rect x="520" y="300" width="240" height="220" fill="url(#steelGrad)"/>
    <line x1="520" y1="300" x2="760" y2="300" stroke="#8fa0ac" stroke-width="3" opacity="0.7"/>
    <line x1="520" y1="300" x2="520" y2="520" stroke="#8fa0ac" stroke-width="2" opacity="0.5"/>
    <rect x="540" y="320" width="200" height="180" fill="url(#steelDoorGrad)"/>
    <circle cx="552" cy="332" r="4" fill="#6b7a86"/><circle cx="728" cy="332" r="4" fill="#6b7a86"/>
    <circle cx="552" cy="488" r="4" fill="#6b7a86"/><circle cx="728" cy="488" r="4" fill="#6b7a86"/>
    <g class="safe-contents" opacity="0">
      <rect x="560" y="360" width="90" height="110" fill="#eadfc8" stroke="#8a4b2d" stroke-width="2"/>
      <line x1="560" y1="392" x2="650" y2="392" stroke="#8a4b2d" stroke-width="1" opacity="0.6"/>
      <line x1="560" y1="424" x2="650" y2="424" stroke="#8a4b2d" stroke-width="1" opacity="0.6"/>
      <circle cx="605" cy="440" r="14" fill="#a63d40"/>
      <circle cx="600" cy="435" r="4" fill="#c96a6d"/>
      <circle cx="685" cy="400" r="16" fill="none" stroke="#d9c9a8" stroke-width="3"/>
      <circle cx="685" cy="400" r="6" fill="#a63d40"/>
      <path d="M672,384 Q685,372 698,384" fill="none" stroke="#d9c9a8" stroke-width="2"/>
    </g>
    <g class="safe-dials-art">
      <circle cx="640" cy="410" r="46" fill="#16242e" stroke="#d9c9a8" stroke-width="4"/>
      ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => {
        const r = (a * Math.PI) / 180;
        const x1 = 640 + Math.cos(r) * 38; const y1 = 410 + Math.sin(r) * 38;
        const x2 = 640 + Math.cos(r) * 44; const y2 = 410 + Math.sin(r) * 44;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d9c9a8" stroke-width="2"/>`;
      }).join('')}
      <circle cx="640" cy="410" r="8" fill="url(#brassGrad)"/>
      ${glint(640, 410, 4)}
      <line x1="640" y1="410" x2="640" y2="372" stroke="#eadfc8" stroke-width="5" stroke-linecap="round"/>
    </g>
    <rect x="545" y="330" width="190" height="160" fill="none" stroke="#d9c9a8" stroke-width="1" opacity="0.3"/>
  </g>
  <g>
    ${contactShadow(190, 602, 120, 10, 0.5)}
    <polygon points="80,300 300,300 312,288 92,288" fill="url(#woodTopGrad)"/>
    <polygon points="300,300 312,288 312,588 300,600" fill="${PAL.woodDark}"/>
    <rect x="80" y="300" width="220" height="300" fill="url(#woodFrontGrad)"/>
    <rect x="80" y="300" width="220" height="300" fill="url(#woodGrain)" opacity="0.4"/>
    ${wineRow(96, 322, 6, 0)}
    <rect x="90" y="386" width="200" height="10" fill="${PAL.woodLight}"/>
    ${wineRow(100, 418, 5, 1)}
    <rect x="90" y="482" width="200" height="10" fill="${PAL.woodLight}"/>
    ${wineRow(120, 514, 2, 2)}
    <circle cx="120" cy="330" r="1.5" fill="#eadfc8" opacity="0.3"/>
    <circle cx="200" cy="326" r="1.5" fill="#eadfc8" opacity="0.25"/>
    <circle cx="260" cy="334" r="1.5" fill="#eadfc8" opacity="0.3"/>
  </g>
  <g>
    ${contactShadow(1065, 632, 125, 10, 0.5)}
    <path d="M950,510 Q1065,458 1180,510 L1180,540 L950,540 Z" fill="url(#woodTopGrad)"/>
    <path d="M950,510 Q1065,458 1180,510" fill="none" stroke="#8c5a35" stroke-width="2"/>
    <rect x="950" y="510" width="230" height="120" fill="url(#woodFrontGrad)"/>
    <rect x="950" y="510" width="230" height="120" fill="url(#woodGrain)" opacity="0.4"/>
    <line x1="950" y1="510" x2="1180" y2="510" stroke="#8c5a35" stroke-width="2"/>
    <rect x="1010" y="470" width="14" height="160" fill="url(#steelGrad)"/>
    <rect x="1120" y="470" width="14" height="160" fill="url(#steelGrad)"/>
    <circle cx="1017" cy="500" r="3" fill="#8fa0ac"/><circle cx="1017" cy="600" r="3" fill="#8fa0ac"/>
    <circle cx="1127" cy="500" r="3" fill="#8fa0ac"/><circle cx="1127" cy="600" r="3" fill="#8fa0ac"/>
    <rect x="1052" y="528" width="26" height="18" rx="3" fill="url(#brassGrad)"/>
    ${glint(1065, 537, 4)}
    <path d="M950,560 Q940,580 950,600" fill="none" stroke="#8a6420" stroke-width="3"/>
    <path d="M1180,560 Q1190,580 1180,600" fill="none" stroke="#8a6420" stroke-width="3"/>
  </g>
  <g>
    <polygon points="1150,800 1280,800 1280,300 1220,300 1150,560" fill="#14100c"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const y = 700 - i * 62;
      const x0 = 1150 + i * 8;
      return `<g>
        <polygon points="${x0},${y} ${x0 + 130 - i * 8},${y} ${x0 + 130 - i * 8},${y - 12} ${x0},${y - 12}" fill="#5d4128"/>
        <line x1="${x0}" y1="${y}" x2="${x0 + 130 - i * 8}" y2="${y}" stroke="#8c5a35" stroke-width="1.5" opacity="0.7"/>
        <rect x="${x0}" y="${y}" width="${130 - i * 8}" height="14" fill="#241b14"/>
      </g>`;
    }).join('')}
    <line x1="1160" y1="720" x2="1272" y2="336" stroke="#6e4f30" stroke-width="6" stroke-linecap="round"/>
    <line x1="1196" y1="612" x2="1196" y2="660" stroke="#6e4f30" stroke-width="4"/>
    <line x1="1232" y1="500" x2="1232" y2="548" stroke="#6e4f30" stroke-width="4"/>
    <ellipse cx="1225" cy="320" rx="60" ry="26" fill="url(#lampGlow)" opacity="0.5" pointer-events="none"/>
  </g>
  <g opacity="0.35" stroke="#d9c9a8" stroke-width="1.2" fill="none">
    <path d="M60,60 L120,60 M60,60 L60,120 M60,60 L100,100 M60,60 L105,75"/>
    <path d="M60,60 Q90,90 118,118 M60,60 Q84,84 96,96"/>
    <path d="M1220,60 L1160,60 M1220,60 L1220,120 M1220,60 L1180,100 M1220,60 L1175,75"/>
  </g>
  ${vignette(1.15)}
  ${hotspotShapes('cellar')}
  </svg>`;
}

// One row of wine bottles: dark glass, highlight stripe, cork.
function wineRow(x, y, n, row) {
  const tones = ['#1e3326', '#3a2a1a', '#4a1e20', '#22301f'];
  let s = '';
  for (let i = 0; i < n; i++) {
    const bx = x + i * 34;
    const tone = tones[(i + row * 2) % tones.length];
    const h = 52 + ((i * 7 + row * 11) % 8);
    s += `<g>
      <rect x="${bx + 8}" y="${y}" width="6" height="12" fill="#c9a06a"/>
      <path d="M${bx + 2},${y + 12} L${bx + 22},${y + 12} L${bx + 22},${y + h} Q${bx + 22},${y + h + 4} ${bx + 18},${y + h + 4} L${bx + 6},${y + h + 4} Q${bx + 2},${y + h + 4} ${bx + 2},${y + h} Z" fill="${tone}"/>
      <line x1="${bx + 7}" y1="${y + 16}" x2="${bx + 7}" y2="${y + h}" stroke="#ffffff" stroke-width="2" opacity="0.22"/>
    </g>`;
  }
  return s;
}

// ------------------------------------------------------------------ hotspots
// Hit shapes are invisible: transparent fill, no stroke. On hover the
// shape washes warm amber over the object (CSS), and the cursor changes
// by kind: magnifier for things to inspect, hand for doors and things
// that open. A tiny white glint marks metal objects in the scene art.

export function hotspotShapes(sceneId) {
  const cursorFor = (id) => {
    if (id.indexOf('door') !== -1 || id === 'stairs-up' || id === 'desk-drawer'
      || id === 'grandfather-clock' || id === 'wall-safe' || id === 'telephone') return 'pointer';
    return 'zoom-in';
  };
  return SCENES[sceneId].hotspots.map((h) => {
    const s = h.shape;
    const inner = s.kind === 'rect'
      ? `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="10"/>`
      : `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}"/>`;
    return `<g class="hotspot" data-hs="${h.id}" data-cursor="${cursorFor(h.id)}">${inner}</g>`;
  }).join('');
}

export function drawScene(sceneId) {
  if (sceneId === 'hallway') return hallwayScene();
  if (sceneId === 'cellar') return cellarScene();
  return studyScene();
}

// ------------------------------------------------------------------ characters
// Both characters have real faces: eyes, eyebrows, nose, mouth, hair,
// and lit/shadow shading. Faces are ~30px tall in the scene, so every
// feature is drawn bold (2px+ strokes, no 1px details).

// Nora: ~200 units tall in her own -40..40 / -200..5 box, facing right;
// the engine flips her with scale(-1,1) for left.
export function noraArt() {
  return `<g class="nora-figure">
    <ellipse cx="0" cy="2" rx="30" ry="6" fill="#000000" opacity="0.5" filter="url(#blur3)"/>
    <path d="M-14,-8 L-16,0 L-8,0 L-6,-8 Z" fill="#141d29"/>
    <path d="M8,-8 L6,0 L14,0 L16,-8 Z" fill="#101820"/>
    <rect x="-15" y="-8" width="9" height="4" rx="2" fill="#0d131b"/>
    <rect x="7" y="-8" width="9" height="4" rx="2" fill="#0d131b"/>
    <path d="M-13,-60 L-16,-8 L-6,-8 L-4,-56 Z" fill="#1a2634"/>
    <path d="M13,-60 L16,-8 L6,-8 L4,-56 Z" fill="#141d29"/>
    <path d="M-20,-152 Q-26,-96 -24,-58 L-14,-56 L-12,-100 L14,-100 L16,-56 L26,-58 Q28,-96 22,-152 Q0,-158 -20,-152 Z" fill="url(#coatGrad)"/>
    <path d="M-20,-152 Q-26,-96 -24,-58 L-14,-56 L-12,-100 L14,-100 L16,-56 L26,-58 Q28,-96 22,-152 Q0,-158 -20,-152 Z" fill="url(#fabricWeave)" opacity="0.4"/>
    <line x1="-14" y1="-140" x2="-12" y2="-104" stroke="#0d131b" stroke-width="1.5" opacity="0.5"/>
    <line x1="16" y1="-140" x2="14" y2="-104" stroke="#0d131b" stroke-width="1.5" opacity="0.5"/>
    <line x1="22" y1="-150" x2="26" y2="-60" stroke="#f2b04e" stroke-width="1.6" opacity="0.45"/>
    <path d="M-18,-152 L-6,-128 L-14,-100 L-20,-128 Z" fill="#3a5068"/>
    <path d="M18,-152 L6,-128 L14,-100 L20,-128 Z" fill="#2a3b50"/>
    <path d="M-6,-128 L6,-128 L0,-112 Z" fill="#eadfc8"/>
    <rect x="-16" y="-104" width="32" height="7" fill="#111922"/>
    <rect x="-2" y="-105" width="7" height="9" fill="none" stroke="#d9a441" stroke-width="1.5"/>
    <path d="M-20,-146 L-28,-118 L-20,-110 L-16,-142 Z" fill="#1d2a3a"/>
    <path d="M20,-146 L28,-118 L20,-110 L16,-142 Z" fill="#141d29"/>
    <ellipse cx="-24" cy="-104" rx="4.5" ry="6" fill="url(#skinGrad)"/>
    <ellipse cx="24" cy="-104" rx="4.5" ry="6" fill="url(#skinGrad)"/>
    <path d="M-14,-140 Q-6,-148 8,-144 L8,-136 Q-2,-140 -14,-136 Z" fill="#eadfc8"/>
    <path d="M-14,-140 Q-6,-148 8,-144 L8,-136 Q-2,-140 -14,-136 Z" fill="none" stroke="#c9b48a" stroke-width="1"/>
    <rect x="-6" y="-152" width="12" height="12" fill="url(#skinGrad)"/>
    <ellipse cx="-13" cy="-166" rx="2.2" ry="3.4" fill="url(#skinGrad)"/>
    <ellipse cx="13" cy="-166" rx="2.2" ry="3.4" fill="url(#skinGrad)"/>
    <path d="M-13,-168 Q-14,-184 0,-186 Q14,-184 13,-168 Q13,-154 0,-151 Q-13,-154 -13,-168 Z" fill="url(#skinGrad)"/>
    <path d="M8,-184 Q13,-176 12,-160 Q10,-152 6,-150 Q10,-160 9,-172 Q8,-180 4,-184 Z" fill="#c99e72" opacity="0.55"/>
    <path d="M-14,-170 Q-16,-188 0,-190 Q16,-188 14,-170 Q12,-178 6,-180 Q-2,-182 -8,-179 Q-13,-176 -14,-170 Z" fill="${PAL.hair}"/>
    <path d="M-14,-172 Q-17,-158 -12,-146 L-8,-148 Q-12,-160 -10,-172 Z" fill="${PAL.hair}"/>
    <path d="M14,-172 Q17,-158 12,-146 L8,-148 Q12,-160 10,-172 Z" fill="${PAL.hair}"/>
    <path d="M-12,-176 Q-6,-180 2,-178" stroke="${PAL.hairLit}" stroke-width="1.2" fill="none" opacity="0.7"/>
    <path d="M-27,-178 Q0,-191 25,-182 Q0,-172 -27,-178 Z" fill="${PAL.rust}"/>
    <path d="M-27,-178 Q0,-191 25,-182" stroke="#a86a3a" stroke-width="2" fill="none" opacity="0.7"/>
    <path d="M-14,-182 Q-12,-200 0,-200 Q12,-200 14,-182 Q0,-176 -14,-182 Z" fill="${PAL.rust}"/>
    <path d="M-14,-184 Q0,-178 14,-184 L14,-178 Q0,-172 -14,-178 Z" fill="${PAL.ribbon}"/>
    <path d="M-10,-174 Q-6.5,-176.5 -3,-174" stroke="#241610" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M3,-174 Q6.5,-176.5 10,-174" stroke="#241610" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M-9.5,-169 Q-6.5,-171.5 -3.5,-169 Q-6.5,-166.5 -9.5,-169 Z" fill="#241a12"/>
    <path d="M3.5,-169 Q6.5,-171.5 9.5,-169 Q6.5,-166.5 3.5,-169 Z" fill="#241a12"/>
    <circle cx="-7.5" cy="-169.8" r="0.9" fill="#ffffff"/>
    <circle cx="5.5" cy="-169.8" r="0.9" fill="#ffffff"/>
    <path d="M1,-167 L-0.5,-159.5 L1.5,-158.5" stroke="#b98a5e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M-4,-153 Q0,-150.5 4,-153" stroke="#8a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-9" cy="-159" rx="3" ry="2" fill="#d98a6a" opacity="0.25"/>
  </g>`;
}

export function mrsBellArt() {
  return `<g class="bell-figure" transform="translate(560,620)">
    <ellipse cx="0" cy="2" rx="30" ry="6" fill="#000000" opacity="0.5" filter="url(#blur3)"/>
    <path d="M-20,-142 Q-28,-92 -26,-52 L-16,-50 L-14,-96 L14,-96 L16,-50 L26,-52 Q28,-92 20,-142 Q0,-148 -20,-142 Z" fill="url(#bellGrad)"/>
    <path d="M-20,-142 Q-28,-92 -26,-52 L-16,-50 L-14,-96 L14,-96 L16,-50 L26,-52 Q28,-92 20,-142 Q0,-148 -20,-142 Z" fill="url(#fabricWeave)" opacity="0.4"/>
    <line x1="-12" y1="-132" x2="-10" y2="-98" stroke="#3a3040" stroke-width="1.5" opacity="0.5"/>
    <line x1="14" y1="-132" x2="12" y2="-98" stroke="#3a3040" stroke-width="1.5" opacity="0.5"/>
    <line x1="20" y1="-140" x2="26" y2="-56" stroke="#f2b04e" stroke-width="1.5" opacity="0.35"/>
    <path d="M-18,-142 Q0,-156 18,-142 L14,-116 L-14,-116 Z" fill="#55465e"/>
    <path d="M-16,-140 L16,-140 L20,-84 L12,-10 L-12,-10 L-20,-84 Z" fill="#eadfc8"/>
    <path d="M-16,-140 L16,-140 L20,-84 L12,-10 L-12,-10 L-20,-84 Z" fill="url(#fabricWeave)" opacity="0.4"/>
    <line x1="-16" y1="-96" x2="16" y2="-96" stroke="#c9b48a" stroke-width="2"/>
    <path d="M-16,-96 Q-22,-88 -20,-80" stroke="#c9b48a" stroke-width="1.5" fill="none"/>
    <path d="M16,-96 Q22,-88 20,-80" stroke="#c9b48a" stroke-width="1.5" fill="none"/>
    <rect x="-14" y="-14" width="28" height="7" rx="2" fill="#d9c9a8" opacity="0.9"/>
    <circle cx="0" cy="-124" r="3" fill="url(#brassGrad)"/>
    <path d="M-22,-138 L-28,-112 L-20,-106 L-17,-134 Z" fill="#55465e"/>
    <path d="M22,-138 L28,-112 L20,-106 L17,-134 Z" fill="#4a3f52"/>
    <ellipse cx="-24" cy="-100" rx="4.5" ry="6" fill="url(#skinGrad)"/>
    <ellipse cx="24" cy="-100" rx="4.5" ry="6" fill="url(#skinGrad)"/>
    <rect x="-6" y="-146" width="12" height="10" fill="url(#skinGrad)"/>
    <ellipse cx="-12" cy="-158" rx="2" ry="3.2" fill="url(#skinGrad)"/>
    <ellipse cx="12" cy="-158" rx="2" ry="3.2" fill="url(#skinGrad)"/>
    <ellipse cx="0" cy="-156" rx="13" ry="15" fill="url(#skinGrad)"/>
    <path d="M-9,-144 Q0,-140 9,-144 Q6,-138 0,-138 Q-6,-138 -9,-144 Z" fill="#c99e72" opacity="0.4"/>
    <path d="M-13,-158 Q-14,-174 0,-176 Q14,-174 13,-158 Q11,-166 5,-168 Q-3,-170 -9,-167 Q-12,-164 -13,-158 Z" fill="${PAL.greyHair}"/>
    <circle cx="0" cy="-176" r="8" fill="${PAL.greyHair}"/>
    <path d="M-6,-180 Q0,-184 6,-180" stroke="${PAL.greyHairDark}" stroke-width="1.2" fill="none"/>
    <path d="M-7,-174 Q0,-178 7,-174" stroke="${PAL.greyHairDark}" stroke-width="1" fill="none" opacity="0.7"/>
    <path d="M-13,-160 Q-15,-150 -11,-144 L-8,-146 Q-11,-154 -10,-160 Z" fill="${PAL.greyHair}"/>
    <path d="M13,-160 Q15,-150 11,-144 L8,-146 Q11,-154 10,-160 Z" fill="${PAL.greyHair}"/>
    <line x1="-4" y1="-176" x2="4" y2="-176" stroke="#d9a441" stroke-width="1.5"/>
    <path d="M-10,-166 Q-6,-168.5 -2.5,-166" stroke="#6b5b52" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M2.5,-166 Q6,-168.5 10,-166" stroke="#6b5b52" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M-9,-161 Q-6,-163.5 -3,-161 Q-6,-158.5 -9,-161 Z" fill="#241a12"/>
    <path d="M3,-161 Q6,-163.5 9,-161 Q6,-158.5 3,-161 Z" fill="#241a12"/>
    <circle cx="-7" cy="-161.8" r="0.8" fill="#ffffff"/>
    <circle cx="5" cy="-161.8" r="0.8" fill="#ffffff"/>
    <path d="M-12,-159 L-14,-157 M12,-159 L14,-157" stroke="#b98a5e" stroke-width="1" opacity="0.7"/>
    <path d="M1,-159 L-0.5,-152.5 L1.5,-151.5" stroke="#b98a5e" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M-4,-146 Q0,-143.5 4,-146" stroke="#8a5a4a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <line x1="-9" y1="-150" x2="-9" y2="-146" stroke="#b98a5e" stroke-width="1" opacity="0.5"/>
    <line x1="9" y1="-150" x2="9" y2="-146" stroke="#b98a5e" stroke-width="1" opacity="0.5"/>
  </g>`;
}

// ------------------------------------------------------------------ item icons

export function itemIcon(id) {
  const icons = {
    'brass-key': '<g><circle cx="20" cy="20" r="7" fill="none" stroke="#f2b04e" stroke-width="3"/><line x1="25" y1="25" x2="36" y2="36" stroke="#f2b04e" stroke-width="3"/><line x1="32" y1="32" x2="36" y2="28" stroke="#f2b04e" stroke-width="3"/></g>',
    'burnt-letter': '<g><rect x="10" y="8" width="24" height="28" fill="#eadfc8" stroke="#8a4b2d" stroke-width="2"/><path d="M10 26 L34 26 L30 36 L10 36 Z" fill="#3a2d22"/><line x1="15" y1="15" x2="29" y2="15" stroke="#5d4128" stroke-width="2"/><line x1="15" y1="20" x2="26" y2="20" stroke="#5d4128" stroke-width="2"/></g>',
    'cellar-key': '<g><circle cx="18" cy="18" r="8" fill="none" stroke="#d9c9a8" stroke-width="3"/><line x1="24" y1="24" x2="36" y2="36" stroke="#d9c9a8" stroke-width="3"/><line x1="30" y1="30" x2="35" y2="25" stroke="#d9c9a8" stroke-width="3"/></g>',
    'combo-note': '<g><rect x="12" y="8" width="20" height="28" fill="#eadfc8" stroke="#5d4128" stroke-width="2"/><text x="22" y="26" font-family="Georgia, serif" font-size="11" fill="#5d4128" text-anchor="middle">1947</text></g>',
    'last-will': '<g><rect x="10" y="8" width="24" height="28" fill="#eadfc8" stroke="#8a4b2d" stroke-width="2"/><circle cx="22" cy="30" r="6" fill="#a63d40"/><line x1="15" y1="15" x2="29" y2="15" stroke="#5d4128" stroke-width="2"/><line x1="15" y1="20" x2="29" y2="20" stroke="#5d4128" stroke-width="2"/></g>',
    'silver-locket': '<g><circle cx="22" cy="24" r="12" fill="none" stroke="#d9c9a8" stroke-width="3"/><circle cx="22" cy="24" r="5" fill="#a63d40"/><circle cx="22" cy="8" r="3" fill="none" stroke="#d9c9a8" stroke-width="2"/></g>',
  };
  return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">${icons[id] || ''}</svg>`;
}
