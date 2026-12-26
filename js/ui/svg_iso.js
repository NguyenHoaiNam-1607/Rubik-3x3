// Shared Isometric 3D SVG Diagram Renderer (depends on js/core/cube_engine.js)
const COLOR_MAP = {
  w: '#f8fafc', y: '#facc15', r: '#ef4444',
  o: '#f97316', g: '#22c55e', b: '#2563eb', n: '#94a3b8'
};

let svgIdCounter = 0;
 // Draw crisp isometric 3x3 Rubik cube SVG
function createIsoCubeSVG(U, F, R, overlaySVG = '') {
  const uid = ++svgIdCounter;
  const cx = 130, cy = 88, s = 26;
  const dx = s * 0.866, dy = s * 0.5;
  let polys = '';
   // Top face U: (row r, col c)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = cx + (c - r) * dx;
      const y = cy + (c + r - 6) * dy;
      const p = `${x},${y} ${x + dx},${y + dy} ${x},${y + 2 * dy} ${x - dx},${y + dy}`;
      const col = COLOR_MAP[U[r * 3 + c]] || '#94a3b8';
      polys += `<polygon points="${p}" fill="${col}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>`;
    }
  }
  // Left-front face F
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = cx - 3 * dx + c * dx;
      const y = cy + (c + 2 * r - 3) * dy;
      const p = `${x},${y} ${x + dx},${y + dy} ${x + dx},${y + dy + s} ${x},${y + s}`;
      const col = COLOR_MAP[F[r * 3 + c]] || '#94a3b8';
      polys += `<polygon points="${p}" fill="${col}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>`;
    }
  }
  // Right face R
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = cx + c * dx;
      const y = cy + (2 * r - c) * dy;
      const p = `${x},${y} ${x + dx},${y - dy} ${x + dx},${y - dy + s} ${x},${y + s}`;
      const col = COLOR_MAP[R[r * 3 + c]] || '#94a3b8';
      polys += `<polygon points="${p}" fill="${col}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>`;
    }
  }
  const scopedOverlay = overlaySVG
    .replace(/url\(#arrowDark\)/g, `url(#arrowDark-${uid})`)
    .replace(/url\(#arrowBlue\)/g, `url(#arrowBlue-${uid})`)
    .replace(/<path\b([^>]*?)\s+marker-end="url\(#arrow(?:Dark|Blue)-\d+\)"([^>]*?)\/>/g, (full, a, b) => {
      const dMatch = full.match(/\bd="([^"]+)"/);
      const halo = dMatch
        ? `<path d="${dMatch[1]}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>`
        : '';
      const boosted = full
        .replace(/stroke="#1d4ed8"/g, 'stroke="#7c3aed"')
        .replace(/stroke-width="2\.5"/g, 'stroke-width="3.2"')
        .replace(/stroke-width="3(\.5)?"/g, 'stroke-width="3.8"')
        .replace(/fill="none"/, 'fill="none" stroke-linecap="round" stroke-linejoin="round"');
      return halo + boosted;
    });
   return `<svg width="260" height="190" viewBox="0 0 260 190" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arrowDark-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#0f172a" stroke="#ffffff" stroke-width="1" stroke-linejoin="round"/>
      </marker>
      <marker id="arrowBlue-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#7c3aed" stroke="#ffffff" stroke-width="1" stroke-linejoin="round"/>
      </marker>
    </defs>
    ${polys}
    ${scopedOverlay}
  </svg>`;
}
 function renderIntroSVGs() {
  // Section 1: 3 piece types on 3x3 isometric cubes
  document.getElementById('svg-sec1-center').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'y', 'n', 'n', 'n', 'n'],
    ['n', 'n', 'n', 'n', 'r', 'n', 'n', 'n', 'n'],
    ['n', 'n', 'n', 'n', 'g', 'n', 'n', 'n', 'n'],
    `<rect x="8" y="12" width="62" height="22" rx="6" fill="#0f172a"/>
     <text x="39" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">6 TÂM</text>`
  );
   document.getElementById('svg-sec1-edge').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'y', 'n'],
    ['n', 'r', 'n', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'],
    `<rect x="8" y="12" width="70" height="22" rx="6" fill="#0f172a"/>
     <text x="43" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">12 CẠNH</text>`
  );
   document.getElementById('svg-sec1-corner').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'y'],
    ['n', 'n', 'r', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['g', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'],
    `<rect x="8" y="12" width="64" height="22" rx="6" fill="#0f172a"/>
     <text x="40" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">8 GÓC</text>`
  );
   // Section 1: Standard rotation notation for all 6 faces (U, D, R, L, F, B)
  document.getElementById('svg-not-u').innerHTML = createIsoCubeSVG(
    ['y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y'],
    ['r', 'r', 'r', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['g', 'g', 'g', 'n', 'n', 'n', 'n', 'n', 'n'],
    `<path d="M 96 46 Q 130 24 164 46" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 96 56 Q 130 74 164 56" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <rect x="114" y="2" width="32" height="20" rx="5" fill="#0f172a"/>
     <text x="130" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">U</text>
     <rect x="114" y="70" width="32" height="20" rx="5" fill="#334155"/>
     <text x="130" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">U'</text>`
  );
   document.getElementById('svg-not-d').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['n', 'n', 'n', 'n', 'n', 'n', 'r', 'r', 'r'],
    ['n', 'n', 'n', 'n', 'n', 'n', 'g', 'g', 'g'],
    `<path d="M 84 150 Q 130 176 176 150" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 176 132 Q 130 156 84 132" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <rect x="114" y="166" width="32" height="20" rx="5" fill="#0f172a"/>
     <text x="130" y="180" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">D</text>
     <rect x="114" y="114" width="32" height="20" rx="5" fill="#334155"/>
     <text x="130" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">D'</text>`
  );
   document.getElementById('svg-not-r').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'y', 'n', 'n', 'y', 'n', 'n', 'y'],
    ['n', 'n', 'r', 'n', 'n', 'r', 'n', 'n', 'r'],
    ['g', 'g', 'g', 'g', 'g', 'g', 'g', 'g', 'g'],
    `<path d="M 146 136 Q 150 88 182 80" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 184 106 Q 166 138 144 146" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <rect x="198" y="64" width="32" height="20" rx="5" fill="#0f172a"/>
     <text x="214" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">R</text>
     <rect x="198" y="114" width="32" height="20" rx="5" fill="#334155"/>
     <text x="214" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">R'</text>`
  );
   document.getElementById('svg-not-l').innerHTML = createIsoCubeSVG(
    ['y', 'n', 'n', 'y', 'n', 'n', 'y', 'n', 'n'],
    ['r', 'n', 'n', 'r', 'n', 'n', 'r', 'n', 'n'],
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'],
    `<path d="M 82 46 Q 72 68 74 114" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 52 114 Q 50 72 66 44" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <rect x="20" y="98" width="28" height="20" rx="5" fill="#0f172a"/>
     <text x="34" y="112" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">L</text>
     <rect x="20" y="42" width="28" height="20" rx="5" fill="#334155"/>
     <text x="34" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">L'</text>`
  );
   document.getElementById('svg-not-f').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'n', 'n', 'y', 'y', 'y'],
    ['r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'],
    ['g', 'n', 'n', 'g', 'n', 'n', 'g', 'n', 'n'],
    `<path d="M 74 78 Q 108 86 116 122" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 110 138 Q 76 126 70 92" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <rect x="24" y="70" width="28" height="20" rx="5" fill="#0f172a"/>
     <text x="38" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">F</text>
     <rect x="24" y="118" width="28" height="20" rx="5" fill="#334155"/>
     <text x="38" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">F'</text>`
  );
   document.getElementById('svg-not-b').innerHTML = createIsoCubeSVG(
    ['y', 'y', 'y', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['n', 'n', 'g', 'n', 'n', 'g', 'n', 'n', 'g'],
    `<path d="M 186 58 Q 170 28 136 16" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 142 6 Q 178 18 198 48" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <rect x="200" y="14" width="28" height="20" rx="5" fill="#0f172a"/>
     <text x="214" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">B</text>
     <rect x="200" y="48" width="28" height="20" rx="5" fill="#334155"/>
     <text x="214" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">B'</text>`
  );
   // Section 3: Commutator [A, B] and Victim piece on 3x3 isometric cubes
  document.getElementById('svg-sec2-comm').innerHTML = createIsoCubeSVG(
    ['y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'r'],
    ['n', 'n', 'y', 'n', 'n', 'n', 'n', 'n', 'n'],
    ['g', 'g', 'g', 'n', 'n', 'g', 'n', 'n', 'g'],
    `<path d="M 96 46 Q 130 26 164 46" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <path d="M 148 136 Q 152 92 182 82" fill="none" stroke="#0f172a" stroke-width="3" marker-end="url(#arrowDark)"/>
     <rect x="8" y="12" width="76" height="22" rx="6" fill="#0f172a"/>
     <text x="46" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">Giao [A, B]</text>`
  );
   document.getElementById('svg-sec2-victim').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'y'],
    ['n', 'n', 'g', 'n', 'n', 'n', 'r', 'r', 'n'],
    ['r', 'n', 'n', 'n', 'n', 'n', 'n', 'g', 'g'],
    `<path d="M 130 78 Q 98 64 78 46" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="4,3" marker-end="url(#arrowBlue)"/>
     <path d="M 148 136 Q 152 92 182 82" fill="none" stroke="#0f172a" stroke-width="3" marker-end="url(#arrowDark)"/>
     <rect x="8" y="12" width="84" height="22" rx="6" fill="#0f172a"/>
     <text x="50" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">Giấu trước!</text>`
  );
   // Helper: render isometric cube directly from 54-sticker simulator state
  const isoFromState = (s, overlay = '') =>
    createIsoCubeSVG(s.slice(0, 9), s.slice(18, 27), s.slice(9, 18), overlay);
  const runMoves = (s, moves) => moves.reduce((acc, m) => stepMove(acc, m), s);
   // Section 3 Example 1: Sexy Move [R, U] = R U R' U' (exact states via stepMove)
  const ex1_0 = Array(54).fill('n');
  ex1_0[4] = 'y'; ex1_0[22] = 'r'; ex1_0[13] = 'g';
  ex1_0[24] = 'r'; ex1_0[25] = 'r'; ex1_0[16] = 'g'; ex1_0[17] = 'g';
  ex1_0[8] = 'w'; ex1_0[20] = 'g'; ex1_0[9] = 'r'; // target corner at U-F-R (valid W-R-G orientation)
  ex1_0[6] = 'b'; ex1_0[18] = 'o'; // reference corner on U-F-L to make U/U' visible
  const ex1_1 = stepMove(ex1_0, 'R');
  const ex1_2 = stepMove(ex1_1, 'U');
  const ex1_3 = stepMove(ex1_2, "R'");
  const ex1_4 = stepMove(ex1_3, "U'");
   document.getElementById('svg-ex1-1').innerHTML = isoFromState(ex1_0,
    `<path d="M 146 136 Q 150 88 182 80" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="192" y="70" width="44" height="22" rx="6" fill="#0f172a"/>
     <text x="214" y="85" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">1. R</text>`
  );
  document.getElementById('svg-ex1-2').innerHTML = isoFromState(ex1_1,
    `<path d="M 96 46 Q 130 24 164 46" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="12" y="12" width="46" height="22" rx="6" fill="#0f172a"/>
     <text x="35" y="27" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">2. U</text>`
  );
  document.getElementById('svg-ex1-3').innerHTML = isoFromState(ex1_2,
    `<path d="M 182 80 Q 150 88 146 136" fill="none" stroke="#0f172a" stroke-width="3.5" marker-end="url(#arrowDark)"/>
     <rect x="192" y="106" width="48" height="22" rx="6" fill="#0f172a"/>
     <text x="216" y="121" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">3. R'</text>`
  );
  document.getElementById('svg-ex1-4').innerHTML = isoFromState(ex1_3,
    `<path d="M 96 56 Q 130 74 164 56" fill="none" stroke="#0f172a" stroke-width="3.5" marker-end="url(#arrowDark)"/>
     <rect x="12" y="12" width="48" height="22" rx="6" fill="#0f172a"/>
     <text x="36" y="27" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">4. U'</text>`
  );
   // Section 3 Example 2: Victim Piece D -> R' -> D' (exact states via stepMove)
  const ex2_0 = Array(54).fill('n');
  ex2_0[4] = 'y'; ex2_0[22] = 'r'; ex2_0[13] = 'g';
  ex2_0[16] = 'g'; ex2_0[32] = 'w'; // solved white-blue at R-D
  ex2_0[23] = 'w'; ex2_0[12] = 'r'; // white-red waiting at F-R
  const ex2_1 = stepMove(ex2_0, 'D');
  const ex2_2 = stepMove(ex2_1, "R'");
   document.getElementById('svg-ex2-1').innerHTML = isoFromState(ex2_0,
    `<path d="M 84 150 Q 130 176 176 150" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="108" y="166" width="44" height="20" rx="5" fill="#0f172a"/>
     <text x="130" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">1. D</text>`
  );
  document.getElementById('svg-ex2-2').innerHTML = isoFromState(ex2_1,
    `<path d="M 182 80 Q 150 88 146 136" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="192" y="106" width="48" height="22" rx="6" fill="#0f172a"/>
     <text x="216" y="121" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">2. R'</text>`
  );
  document.getElementById('svg-ex2-3').innerHTML = isoFromState(ex2_2,
    `<path d="M 176 150 Q 130 176 84 150" fill="none" stroke="#0f172a" stroke-width="3.5" marker-end="url(#arrowDark)"/>
     <rect x="106" y="166" width="48" height="20" rx="5" fill="#0f172a"/>
     <text x="130" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">3. D'</text>`
  );
   // Section 3 Example 3: Second layer U R U' R' U' F' U F (exact states via stepMove)
  const ex3_0 = [...SOLVED];
  for (let i = 0; i < 9; i++) if (i !== 4) ex3_0[i] = 'n';
  for (let i = 9; i < 12; i++) ex3_0[i] = 'n';
  for (let i = 18; i < 21; i++) ex3_0[i] = 'n';
  for (let i = 36; i < 39; i++) ex3_0[i] = 'n';
  for (let i = 45; i < 48; i++) ex3_0[i] = 'n';
  ex3_0[23] = 'n'; ex3_0[12] = 'n';
  ex3_0[7] = 'g'; ex3_0[19] = 'r';
  const ex3_1 = stepMove(ex3_0, 'U');
  const ex3_2 = runMoves(ex3_1, ['R', "U'", "R'"]);
   document.getElementById('svg-ex3-1').innerHTML = isoFromState(ex3_0,
    `<path d="M 96 46 Q 130 24 164 46" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="12" y="12" width="46" height="22" rx="6" fill="#0f172a"/>
     <text x="35" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">1. U</text>`
  );
  document.getElementById('svg-ex3-2').innerHTML = isoFromState(ex3_1,
    `<path d="M 146 136 Q 150 88 182 80" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="172" y="12" width="76" height="22" rx="6" fill="#0f172a"/>
     <text x="210" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">2. R U' R'</text>`
  );
  document.getElementById('svg-ex3-3').innerHTML = isoFromState(ex3_2,
    `<path d="M 110 138 Q 76 126 70 92" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="12" y="144" width="96" height="22" rx="6" fill="#0f172a"/>
     <text x="60" y="159" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fef08a">3. U' F' U F</text>`
  );
}
 function renderStepSVGs() {
  // Step 1: White cross (U yellow center, F red center + matched white-red edge on top ready to flip 180)
  document.getElementById('svg-step-1').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'y', 'n', 'n', 'w', 'n'],
    ['n', 'r', 'n', 'n', 'r', 'n', 'n', 'r', 'n'],
    ['n', 'n', 'n', 'n', 'g', 'n', 'n', 'n', 'n'],
    `<path d="M 96 68 Q 74 105 94 140" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="38" y="92" width="44" height="22" rx="6" fill="#0f172a"/>
     <text x="60" y="107" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">F2</text>`
  );
   // Step 2: First layer corner waiting above slot (White U -> F=g, R=r)
  document.getElementById('svg-step-2').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'y', 'n', 'n', 'n', 'w'],
    ['n', 'n', 'g', 'n', 'r', 'n', 'r', 'r', 'n'],
    ['r', 'n', 'n', 'n', 'g', 'n', 'n', 'g', 'g'],
    `<path d="M 134 78 Q 160 112 135 142" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="164" y="96" width="84" height="24" rx="6" fill="#0f172a"/>
     <text x="206" y="112" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">R U R' U'</text>`
  );
   // Step 3 Right: Second layer edge aligned on F (red-green) going to right slot
  document.getElementById('svg-step-3-right').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'y', 'n', 'n', 'g', 'n'],
    ['n', 'r', 'n', 'n', 'r', 'n', 'r', 'r', 'r'],
    ['n', 'n', 'n', 'n', 'g', 'g', 'g', 'g', 'g'],
    `<path d="M 110 66 Q 82 54 68 38" fill="none" stroke="#0f172a" stroke-width="3" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <path d="M 122 86 Q 134 102 146 108" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="12" y="16" width="56" height="22" rx="6" fill="#0f172a"/>
     <text x="40" y="31" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">Đẩy U</text>`
  );
   // Step 3 Left: Second layer edge aligned on F (red-blue) going to left slot
  document.getElementById('svg-step-3-left').innerHTML = createIsoCubeSVG(
    ['n', 'n', 'n', 'n', 'y', 'n', 'n', 'b', 'n'],
    ['n', 'r', 'n', 'n', 'r', 'n', 'r', 'r', 'r'],
    ['n', 'n', 'n', 'n', 'g', 'g', 'g', 'g', 'g'],
    `<path d="M 122 62 Q 152 50 172 36" fill="none" stroke="#0f172a" stroke-width="3" stroke-dasharray="4,3" marker-end="url(#arrowDark)"/>
     <path d="M 100 84 Q 82 96 68 106" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/>
     <rect x="176" y="16" width="60" height="22" rx="6" fill="#0f172a"/>
     <text x="206" y="31" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">Đẩy U'</text>`
  );
   // Step 4: Last layer yellow cross + valid twisted Y-R-G corner at UFR (U=g, F=y, R=r)
  document.getElementById('svg-step-4').innerHTML = createIsoCubeSVG(
    ['n', 'y', 'n', 'y', 'y', 'y', 'n', 'y', 'g'],
    ['r', 'r', 'y', 'r', 'r', 'r', 'r', 'r', 'r'],
    ['r', 'g', 'g', 'g', 'g', 'g', 'g', 'g', 'g'],
    `<path d="M 132 76 A 16 16 0 1 1 148 92" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrowBlue)"/>
     <rect x="164" y="64" width="84" height="24" rx="6" fill="#0f172a"/>
     <text x="206" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">R' D' R D</text>`
  );
}

function renderCurriculumIsoSVGs() {
  const setHtml = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };
  const faceWith = (color, selected = []) =>
    Array.from({ length: 9 }, (_, index) => index === 4 || selected.includes(index) ? color : 'n');
  const runMoves = (state, moves) => moves.reduce((current, move) => stepMove(current, move), state);
  const movesFromText = text => text.trim().split(/\s+/).filter(Boolean);
  const cubeFromState = state =>
    createIsoCubeSVG(state.slice(0, 9), state.slice(18, 27), state.slice(9, 18));
  const renderExampleStates = (id, stages) => setHtml(id, `
    <div class="svg-pair method-stage-grid example-stage-grid">
      ${stages.map(stage => `<div class="diagram">${cubeFromState(stage.state)}<strong>${stage.title}</strong>${stage.note ? `<span class="small">${stage.note}</span>` : ''}</div>`).join('')}
    </div>`);
  const methodStageGrid = stages => `
    <div class="svg-pair method-stage-grid">
      ${stages.map(stage => `<div class="diagram">${createIsoCubeSVG(stage.U, stage.F, stage.R)}<strong>${stage.title}</strong><span class="small">${stage.note}</span></div>`).join('')}
    </div>`;

  // 1. Ba loại mảnh (Center / Edge / Corner)
  setHtml('curr-svg-pieces', `
    <div class="svg-pair" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','n'],
        ['n','n','n','n','r','n','n','n','n'],
        ['n','n','n','n','g','n','n','n','n'],
        '<rect x="6" y="4" width="76" height="22" rx="6" fill="#0f172a"/><text x="44" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">Tâm (1 màu)</text>'
      )}<strong>Center · Cố định</strong><span class="small">Xác định màu từng mặt</span></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','y','n'],
        ['n','r','n','n','r','n','n','n','n'],
        ['n','n','n','n','g','n','n','n','n'],
        '<rect x="6" y="4" width="76" height="22" rx="6" fill="#0f172a"/><text x="44" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">Cạnh (2 màu)</text>'
      )}<strong>Edge · 2 màu</strong><span class="small">Nằm giữa 2 tâm</span></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','y'],
        ['n','n','r','n','r','n','n','n','n'],
        ['g','n','n','n','g','n','n','n','n'],
        '<rect x="6" y="4" width="76" height="22" rx="6" fill="#0f172a"/><text x="44" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">Góc (3 màu)</text>'
      )}<strong>Corner · 3 màu</strong><span class="small">Giao điểm 3 mặt</span></div>
    </div>`);

  // 2. Ký hiệu xoay R, R', R2
  setHtml('curr-svg-notation', `
    <div class="svg-pair" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
      <div class="diagram">${createIsoCubeSVG(
        ['y','y','r','y','y','r','y','y','r'],
        ['r','r','w','r','r','w','r','r','w'],
        ['g','g','g','g','g','g','g','g','g'],
        '<path d="M 150 112 Q 166 86 152 62" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="174" y="68" width="54" height="24" rx="6" fill="#0f172a"/><text x="201" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">R (90°)</text>'
      )}<strong>R · Thuận chiều</strong><span class="small">Đẩy cột phải F lên U</span></div>
      <div class="diagram">${createIsoCubeSVG(
        ['y','y','o','y','y','o','y','y','o'],
        ['r','r','y','r','r','y','r','r','y'],
        ['g','g','g','g','g','g','g','g','g'],
        '<path d="M 152 62 Q 166 86 150 112" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="174" y="68" width="54" height="24" rx="6" fill="#0f172a"/><text x="201" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">R&#39; (-90°)</text>'
      )}<strong>R' · Ngược chiều</strong><span class="small">Kéo cột phải U xuống F</span></div>
      <div class="diagram">${createIsoCubeSVG(
        ['y','y','w','y','y','w','y','y','w'],
        ['r','r','o','r','r','o','r','r','o'],
        ['g','g','g','g','g','g','g','g','g'],
        '<path d="M 150 114 Q 170 86 150 58" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="174" y="68" width="58" height="24" rx="6" fill="#0f172a"/><text x="203" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#fef08a">R2 (180°)</text>'
      )}<strong>R2 · Xoay nửa vòng</strong><span class="small">Đảo cột phải U ↔ D</span></div>
    </div>`);

  // 3. White Cross Đúng vs Sai
  setHtml('curr-svg-cross', `
    <div class="svg-pair">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','n'],
        ['n','n','n','n','r','n','n','r','n'],
        ['n','n','n','n','g','n','n','g','n'],
        '<rect x="6" y="4" width="102" height="22" rx="6" fill="#15803d"/><text x="57" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">✓ Khớp 4 tâm bên</text>'
      )}<strong>White Cross ĐÚNG</strong><span class="small">Cạnh Đỏ khớp tâm Đỏ, Xanh khớp Xanh</span><button type="button" class="demo-btn" data-preset="curr-cross" data-moves="" data-highlight="4,13,22,31,40,49,28,25,32,16,34,52,30,43" data-method="lbl" data-title="Bước 1 · Dấu cộng trắng đúng">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','n'],
        ['n','n','n','n','r','n','n','b','n'],
        ['n','n','n','n','g','n','n','r','n'],
        '<rect x="6" y="4" width="102" height="22" rx="6" fill="#b91c1c"/><text x="57" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">✗ Lệch tâm bên</text>'
      )}<strong>White Cross SAI</strong><span class="small">Đáy đã có chữ thập Trắng nhưng cạnh bên lệch</span><button type="button" class="demo-btn" data-preset="curr-cross-misaligned" data-moves="D'" data-highlight="4,13,22,31,40,49,28,25,32,16,34,52,30,43" data-method="lbl" data-title="Bước 1 · Căn cạnh trắng theo tâm">Demo</button></div>
    </div>`);

  // 4. 3 hướng sticker trắng góc UFR + chèn xuống DFR (đúng hướng tuần hoàn W-R-G)
  setHtml('curr-svg-corners', `
    <div class="svg-pair" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','g'],
        ['n','n','r','n','r','n','r','r','n'],
        ['w','n','n','n','g','n','n','g','g'],
        '<path d="M 146 134 Q 146 86 184 74" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="150" y="10" width="84" height="22" rx="6" fill="#0f172a"/><text x="192" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">1× R U R&#39; U&#39;</text>'
      )}<strong>Trắng hướng Phải (R)</strong><span class="small">Tối ưu: R U R'</span><button type="button" class="demo-btn" data-preset="curr-corner-right" data-moves="R,U,R',U'" data-method="lbl" data-title="Bước 2 · Góc Trắng hướng Phải">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','w'],
        ['n','n','g','n','r','n','r','r','n'],
        ['r','n','n','n','g','n','n','g','g'],
        '<path d="M 146 134 Q 146 86 184 74" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="150" y="10" width="84" height="22" rx="6" fill="#0f172a"/><text x="192" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">3× R U R&#39; U&#39;</text>'
      )}<strong>Trắng hướng Lên (U)</strong><span class="small">Tối ưu: R U2 R' U' R U R'</span><button type="button" class="demo-btn" data-preset="curr-corner-up" data-moves="R,U,R',U',R,U,R',U',R,U,R',U'" data-method="lbl" data-title="Bước 2 · Góc Trắng hướng Lên">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','r'],
        ['n','n','w','n','r','n','r','r','n'],
        ['g','n','n','n','g','n','n','g','g'],
        '<path d="M 96 46 Q 130 24 164 46" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="150" y="10" width="84" height="22" rx="6" fill="#0f172a"/><text x="192" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">5× R U R&#39; U&#39;</text>'
      )}<strong>Trắng hướng Trước (F)</strong><span class="small">Tối ưu: U R U' R'</span><button type="button" class="demo-btn" data-preset="curr-corner-front" data-moves="R,U,R',U',R,U,R',U',R,U,R',U',R,U,R',U',R,U,R',U'" data-method="lbl" data-title="Bước 2 · Góc Trắng hướng Trước">Demo</button></div>
    </div>`);

  // 5. Tầng giữa: Sang phải & Sang trái
  setHtml('curr-svg-middle', `
    <div class="svg-pair">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','g','n'],
        ['n','r','n','n','r','n','r','r','r'],
        ['n','n','n','n','g','n','g','g','g'],
        '<path d="M 102 68 Q 140 78 138 112" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="148" y="42" width="86" height="22" rx="6" fill="#0f172a"/><text x="191" y="57" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fef08a">Đẩy U → chèn Phải</text>'
      )}<strong>Đi sang PHẢI (FR)</strong><span class="small">U R U' R' U' F' U F</span><button type="button" class="demo-btn" data-preset="curr-middle-right" data-moves="U,R,U',R',U',F',U,F" data-method="lbl" data-title="Bước 3 · Chèn cạnh sang Phải">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','b','n'],
        ['n','r','n','n','r','n','r','r','r'],
        ['n','n','n','n','g','g','g','g','g'],
        '<path d="M 102 74 Q 72 88 68 118" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="10" y="42" width="86" height="22" rx="6" fill="#0f172a"/><text x="53" y="57" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fef08a">Đẩy U&#39; → chèn Trái</text>'
      )}<strong>Đi sang TRÁI (FL)</strong><span class="small">U' L' U L U F U' F'</span><button type="button" class="demo-btn" data-preset="curr-middle-left" data-moves="U',L',U,L,U,F,U',F'" data-method="lbl" data-title="Bước 3 · Chèn cạnh sang Trái">Demo</button></div>
    </div>`);

  const middleFlipMoves = ['R', 'U', 'U', "R'", 'U', 'R', 'U2', "R'", 'U', "F'", "U'", 'F'];
  const middleFlipBefore = runMoves([...SOLVED], invertMoveList(middleFlipMoves));
  const middleFlipAfter = runMoves(middleFlipBefore, middleFlipMoves);
  setHtml('curr-svg-middle-flipped', `
    <div class="svg-pair method-stage-grid">
      <div class="diagram">${cubeFromState(middleFlipBefore)}<strong>Trước · Cạnh FR bị đảo màu</strong><span class="small">Trạng thái đầy đủ; xanh ở mặt trước và đỏ ở mặt phải, ngược với tâm hai mặt.</span><button type="button" class="demo-btn" data-preset="curr-middle-flipped" data-moves="${middleFlipMoves.join(',')}" data-method="lbl" data-title="Middle Layer · Sửa cạnh FR bị đảo màu">Demo</button></div>
      <div class="diagram">${cubeFromState(middleFlipAfter)}<strong>Sau · Cạnh FR đúng hướng và vị trí</strong><span class="small">Cạnh được sửa theo đúng công thức đã nêu.</span></div>
    </div>`);

  // 6. Yellow Cross (Bước 4)
  setHtml('curr-svg-oll', `
    <div class="svg-pair" style="grid-template-columns:repeat(auto-fit,minmax(175px,1fr));">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','n'],
        ['n','y','n','n','r','n','n','n','n'],
        ['n','y','n','n','g','n','n','n','n']
      )}<strong>1. Dot (Chấm)</strong><span class="small">Chạy F R U R' U' F'</span><button type="button" class="demo-btn" data-preset="curr-oll-dot" data-moves="F,R,U,R',U',F'" data-highlight="4,13,22,31,40,49,1,3,5,7,10,19,37,46" data-method="cfop" data-title="Bước 4 · Yellow Cross — Dot">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','y','n','y','y','n','n','n','n'],
        ['n','y','n','n','r','n','n','n','n'],
        ['n','y','n','n','g','n','n','n','n']
      )}<strong>2. Chữ L (9h–12h)</strong><span class="small">Đặt ở sau-trái</span><button type="button" class="demo-btn" data-preset="curr-oll-l" data-moves="F,R,U,R',U',F'" data-highlight="4,13,22,31,40,49,1,3,5,7,10,19,37,46" data-method="cfop" data-title="Bước 4 · Yellow Cross — chữ L">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','y','y','y','n','n','n'],
        ['n','y','n','n','r','n','n','n','n'],
        ['n','g','n','n','g','n','n','n','n']
      )}<strong>3. Đường thẳng</strong><span class="small">Đặt nằm ngang 9h–3h</span><button type="button" class="demo-btn" data-preset="curr-oll-line" data-moves="F,R,U,R',U',F'" data-highlight="4,13,22,31,40,49,1,3,5,7,10,19,37,46" data-method="cfop" data-title="Bước 4 · Yellow Cross — đường thẳng">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','y','n','y','y','y','n','y','n'],
        ['n','r','n','n','r','n','n','n','n'],
        ['n','g','n','n','g','n','n','n','n']
      )}<strong>4. Hoàn thành dấu thập</strong><span class="small">Dừng khi bốn cạnh vàng hướng lên U</span><button type="button" class="demo-btn" data-preset="curr-oll-cross" data-moves="" data-highlight="4,13,22,31,40,49,1,3,5,7,10,19,37,46" data-method="cfop" data-title="Bước 4 · Yellow Cross — hoàn thành">Demo</button></div>
    </div>`);

  setHtml('curr-svg-oll-twist', `
    <div class="svg-pair" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','g'],
        ['n','n','y','n','r','n','n','n','n'],
        ['r','n','n','n','g','n','n','n','n'],
        '<path d="M 146 134 Q 146 86 184 74" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="150" y="10" width="84" height="22" rx="6" fill="#0f172a"/><text x="192" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#fef08a">R&#39; D&#39; R D</text>'
      )}<strong>4a. Lật góc vàng tại UFR</strong><span class="small">Lặp R' D' R D đến khi sticker vàng hướng lên U</span><button type="button" class="demo-btn" data-preset="curr-oll-corner-twist" data-moves="R',D',R,D,R',D',R,D,R',D',R,D,R',D',R,D" data-highlight="4,13,22,8,9,20" data-method="lbl" data-title="Bước 4a · Định hướng góc vàng tại UFR">Demo</button></div>
    </div>`);

  const ollCornerCases = [
    { id: 'sune', title: 'Sune · OLL 27', moves: movesFromText("R U R' U R U2 R'") },
    { id: 'anti-sune', title: 'Anti-Sune · OLL 26', moves: movesFromText("R U2 R' U' R U' R'") },
    { id: 'h', title: 'H · OLL 21', moves: movesFromText("R U R' U R U' R' U R U2 R'") },
    { id: 'pi', title: 'Pi · OLL 22', moves: movesFromText("R U2 R2 U' R2 U' R2 U2 R") },
    { id: 'u', title: 'U · OLL 23', moves: movesFromText("R2 D R' U2 R D' R' U2 R'") },
    { id: 't', title: 'T · OLL 24', moves: movesFromText("L F R' F' L' F R F'") },
    { id: 'bowtie', title: 'Bowtie · OLL 25', moves: movesFromText("F R' F' L F R F' L'") }
  ];
  setHtml('curr-svg-oll-cases', `
    <div class="grid">
      ${ollCornerCases.map(example => {
        const before = runMoves([...SOLVED], invertMoveList(example.moves));
        return `<div class="diagram">${cubeFromState(before)}<strong>${example.title}</strong><span class="small">Trạng thái ban đầu · F2L và dấu cộng vàng đã xong</span><button type="button" class="demo-btn" data-preset="curr-example-oll-${example.id}" data-moves="${example.moves.join(',')}" data-method="cfop" data-title="OLL góc · ${example.title}">Demo</button></div>`;
      }).join('')}
    </div>`);

  const pllCornerMoves = ['U', "R'", 'F', "R'", 'B2', 'R', "F'", "R'", 'B2', 'R2', "U'"];
  const pllCornerBefore = runMoves([...SOLVED], invertMoveList(pllCornerMoves));
  renderExampleStates('curr-svg-pll-corners', [
    { state: pllCornerBefore, title: 'Trước · UFR là góc đúng', note: 'Mặt U vàng, cạnh đã đúng; ba góc còn lại cần hoán vị.' },
    { state: runMoves(pllCornerBefore, pllCornerMoves), title: 'Sau · Ba góc vào vị trí', note: 'UFR giữ nguyên; khối trở về trạng thái hoàn chỉnh.' }
  ]);
  const pllYMoves = movesFromText("F R U' R' U' R U R' F' R U R' U' R' F R F'");
  const pllYBefore = runMoves([...SOLVED], invertMoveList(pllYMoves));
  renderExampleStates('curr-example-pll-y', [
    { state: pllYBefore, title: 'Trước · Không có cặp headlights', note: 'Trạng thái Y-perm; các sticker vàng đã hướng đúng.' },
    { state: runMoves(pllYBefore, pllYMoves), title: 'Sau · Hoán vị hoàn tất', note: 'Y-perm đưa khối về trạng thái giải.' }
  ]);
  setHtml('curr-svg-pll', `
    <div class="svg-pair">
      ${[
        {
          id: 'curr-pll-ua',
          title: 'Ua-perm',
          moves: ['R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2'],
          note: 'Xoay vòng ba cạnh theo một chiều.'
        },
        {
          id: 'curr-pll-ub',
          title: 'Ub-perm',
          moves: ['R2', 'U', 'R', 'U', "R'", "U'", "R'", "U'", "R'", 'U', "R'"],
          note: 'Xoay vòng ba cạnh theo chiều ngược lại.'
        },
        {
          id: 'curr-pll-ua-case3',
          title: 'Case 3 · Ua + U + Ua + U′',
          moves: ['R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2', 'U', 'R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2', "U'"],
          note: 'Trạng thái ban đầu cho hai lượt Ua có căn U.'
        },
        {
          id: 'curr-pll-ua-case4',
          title: 'Case 4 · Ua + U′ + Ua + U',
          moves: ['R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2', "U'", 'R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2', 'U'],
          note: 'Trạng thái ban đầu cho setup U′ và hai lượt Ua.'
        }
      ].map(example => {
        const before = runMoves([...SOLVED], invertMoveList(example.moves));
        return `<div class="diagram">${cubeFromState(before)}<strong>${example.title}</strong><span class="small">${example.note}</span><button type="button" class="demo-btn" data-preset="${example.id}" data-moves="${example.moves.join(',')}" data-method="cfop" data-title="PLL · ${example.title}">Demo</button></div>`;
      }).join('')}
    </div>`);

  const example1Moves = ['R', 'U2', "R'", "U'", 'R', 'U', "R'"];
  const example1Before = runMoves([...SOLVED], invertMoveList(example1Moves));
  renderExampleStates('curr-example-1', [
    { state: example1Before, title: 'Trước · Góc trắng ở UFR', note: 'Góc Trắng–Đỏ–Xanh lá; sticker trắng hướng lên.' },
    { state: runMoves(example1Before, example1Moves), title: 'Sau · Góc vào DFR', note: 'Chuỗi 7 nước đúng với scramble mẫu.' }
  ]);

  const suneMoves = ['R', 'U', "R'", 'U', 'R', 'U2', "R'"];
  const suneBefore = runMoves([...SOLVED], invertMoveList(suneMoves));
  renderExampleStates('curr-example-sune', [
    { state: suneBefore, title: 'Trước · Một góc vàng hướng lên', note: 'F2L và dấu thập được giữ nguyên.' },
    { state: runMoves(suneBefore, suneMoves), title: 'Sau · Mặt U toàn vàng', note: 'Sune hoàn thành định hướng góc.' }
  ]);

  const tPermMoves = ['R', 'U', "R'", "U'", "R'", 'F', 'R2', "U'", "R'", "U'", 'R', 'U', "R'", "F'"];
  const tPermBefore = runMoves([...SOLVED], invertMoveList(tPermMoves));
  renderExampleStates('curr-example-pll-t', [
    { state: tPermBefore, title: 'Trước · T-perm', note: 'Tầng trên đã định hướng; hai góc và hai cạnh cần đổi.' },
    { state: runMoves(tPermBefore, tPermMoves), title: 'Sau · Tầng cuối hoàn chỉnh', note: 'T-perm khớp đúng chuỗi được ghi trong ví dụ.' }
  ]);

  renderExampleStates('curr-example-lbl', [{
    state: runMoves([...SOLVED], movesFromText("R U F' L2 D B'")),
    title: 'Trạng thái scramble LBL',
    note: 'Đây là trạng thái bắt đầu của demo giải 7 giai đoạn.'
  }]);
  renderExampleStates('curr-example-cfop', [{
    state: runMoves([...SOLVED], movesFromText("R U2 F' L D' R2 B U'")),
    title: 'Trạng thái scramble CFOP',
    note: 'Trạng thái minh họa khớp với scramble mẫu bên trên.'
  }]);

  const eollMoves = ['F', 'U', 'R', "U'", "R'", "F'"];
  const example2SuneMoves = ['R', 'U', "R'", 'U', 'R', 'U2', "R'"];
  const uaMoves = ['R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2'];
  const example2Moves = [...eollMoves, ...example2SuneMoves, ...uaMoves];
  let example2State = runMoves([...SOLVED], invertMoveList(example2Moves));
  const example2Stages = [{
    state: example2State,
    title: 'Bắt đầu · L-case và F2L xong',
    note: 'Hai cạnh vàng kề nhau tạo chữ L ở sau-trái.'
  }];
  example2State = runMoves(example2State, eollMoves);
  example2Stages.push({
    state: example2State,
    title: '1 · Yellow Cross',
    note: 'Sau F U R U′ R′ F′, một góc vàng hướng lên ở UFL.'
  });
  example2State = runMoves(example2State, example2SuneMoves);
  example2Stages.push({
    state: example2State,
    title: '2 · OLL hoàn tất',
    note: 'Sune làm mặt U toàn vàng.'
  });
  example2State = runMoves(example2State, uaMoves);
  example2Stages.push({
    state: example2State,
    title: '3 · PLL hoàn tất',
    note: 'Ua-perm đưa ba cạnh cuối về đúng chỗ.'
  });
  renderExampleStates('curr-example-2', example2Stages);

  renderExampleStates('curr-example-3', [{
    state: runMoves([...SOLVED], movesFromText("R U R' F' U2 L' U L")),
    title: 'Scramble White Cross',
    note: 'Quan sát vị trí bốn cạnh trắng trước khi căn theo tâm.'
  }]);

  const rouxLseMoves = ["M'", 'U', 'M', "U'"];
  const rouxBefore = runMoves([...SOLVED], invertMoveList(rouxLseMoves));
  renderExampleStates('curr-example-roux', [
    { state: rouxBefore, title: 'Trước · LSE', note: 'Trạng thái đầy đủ để quan sát chuyển động M và U.' },
    { state: runMoves(rouxBefore, rouxLseMoves), title: 'Sau · M/U', note: 'Chuỗi demo đưa trạng thái mẫu về hoàn chỉnh.' }
  ]);
  renderExampleStates('curr-example-zz', [{
    state: runMoves([...SOLVED], movesFromText("R U2 R' U' L' U2 L U R U' R'")),
    title: 'Trạng thái ví dụ ZZ',
    note: 'Minh họa khối đầy đủ theo scramble trong nút demo.'
  }]);
  renderExampleStates('curr-example-petrus', [{
    state: runMoves([...SOLVED], movesFromText("U R U' R' F' U' F U2")),
    title: 'Trạng thái ví dụ Petrus',
    note: 'Minh họa khối đầy đủ theo scramble trong nút demo.'
  }]);
  renderExampleStates('curr-example-error-a', [{
    state: runMoves([...SOLVED], movesFromText("R' D' R D R' D' R D U D' R' D R D' R' D R U'")),
    title: 'Lỗi A · Dừng giữa chuỗi',
    note: 'Trạng thái trước khi hoàn tất quy trình lật góc.'
  }]);
  renderExampleStates('curr-example-error-b', [{
    state: runMoves([...SOLVED], movesFromText("U R U' R' U' F' U F U2 U R U' R' U' F' U F")),
    title: 'Lỗi B · Cạnh chèn sai khe',
    note: 'Trạng thái minh họa cạnh bị đưa vào nhầm vị trí.'
  }]);

  // 8. CFOP F2L cặp góc-cạnh (tính chính xác từ trạng thái solved bằng nghịch đảo công thức)
  const f2lPairMoves = ['U', 'R', "U'", "R'"];
  const f2lPairBefore = runMoves([...SOLVED], invertMoveList(f2lPairMoves));
  const f2lFrontMoves = ["U'", "F'", 'U', 'F'];
  const f2lFrontBefore = runMoves([...SOLVED], invertMoveList(f2lFrontMoves));
  setHtml('curr-svg-f2l', `
    <div class="svg-pair">
      <div class="diagram">${createIsoCubeSVG(
        f2lPairBefore.slice(0, 9),
        f2lPairBefore.slice(18, 27),
        f2lPairBefore.slice(9, 18),
        '<path d="M 162 72 Q 154 96 144 122" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="6" y="6" width="118" height="22" rx="6" fill="#0f172a"/><text x="65" y="21" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fef08a">Ghép sẵn cạnh R</text>'
      )}<strong>Chèn cặp F2L bên phải (FR)</strong><span class="small">U R U' R' · Góc UFR + cạnh UR</span><button type="button" class="demo-btn" data-preset="curr-f2l-pair" data-moves="U,R,U',R'" data-method="cfop" data-title="CFOP · Chèn cặp F2L bên phải (U R U' R')">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        f2lFrontBefore.slice(0, 9),
        f2lFrontBefore.slice(18, 27),
        f2lFrontBefore.slice(9, 18),
        '<path d="M 98 72 Q 112 96 122 122" fill="none" stroke="#1d4ed8" stroke-width="3.5" marker-end="url(#arrowBlue)"/><rect x="6" y="6" width="118" height="22" rx="6" fill="#0f172a"/><text x="65" y="21" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fef08a">Ghép sẵn cạnh F</text>'
      )}<strong>Chèn cặp F2L mặt trước (FR)</strong><span class="small">U' F' U F · Góc UFR + cạnh UF</span><button type="button" class="demo-btn" data-preset="curr-f2l-slot" data-moves="U',F',U,F" data-method="cfop" data-title="CFOP · Chèn cặp F2L mặt trước (U' F' U F)">Demo</button></div>
    </div>`);

  // 9. Lỗi C (Section 15): Cross đúng mặt trắng nhưng lệch tâm bên
  setHtml('curr-svg-err-cross', `
    <div class="svg-pair">
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','n'],
        ['n','n','n','n','r','n','n','b','n'],
        ['n','n','n','n','g','n','n','r','n'],
        '<path d="M 176 136 Q 130 162 84 136" fill="none" stroke="#b91c1c" stroke-width="3.5" marker-end="url(#arrowDark)"/><rect x="6" y="6" width="108" height="22" rx="6" fill="#b91c1c"/><text x="60" y="21" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">✗ Lệch → D&#39;</text>'
      )}<strong>Trước khi căn</strong><span class="small">Dấu cộng trắng còn lệch tâm bên</span><button type="button" class="demo-btn" data-preset="curr-cross-misaligned" data-moves="D'" data-highlight="4,13,22,31,40,49,28,25,32,16,34,52,30,43" data-method="lbl" data-title="Lỗi Cross · Trước khi căn tâm">Demo</button></div>
      <div class="diagram">${createIsoCubeSVG(
        ['n','n','n','n','y','n','n','n','n'],
        ['n','n','n','n','r','n','n','r','n'],
        ['n','n','n','n','g','n','n','g','n'],
        '<rect x="6" y="6" width="108" height="22" rx="6" fill="#15803d"/><text x="60" y="21" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">✓ Cạnh khớp tâm</text>'
      )}<strong>Sau khi căn</strong><span class="small">Cạnh trắng trùng màu tâm ở các mặt bên</span><button type="button" class="demo-btn" data-preset="curr-cross" data-moves="" data-highlight="4,13,22,31,40,49,28,25,32,16,34,52,30,43" data-method="lbl" data-title="Lỗi Cross · Sau khi căn tâm">Demo</button></div>
    </div>`);

  setHtml('curr-svg-roux', methodStageGrid([
    {
      U: faceWith('y', [6, 7]),
      F: faceWith('r', [0, 1, 3, 6, 7]),
      R: faceWith('g'),
      title: 'First Block · 1×2×3',
      note: 'Khối trái: hai cột mặt trước.'
    },
    {
      U: faceWith('y', [6, 7, 8]),
      F: faceWith('r', [0, 1, 2, 3, 5, 6, 7, 8]),
      R: faceWith('g', [0, 3, 6]),
      title: 'Second Block · 1×2×3',
      note: 'Mở rộng đối diện, giữ block đầu.'
    },
    {
      U: faceWith('y', [0, 1, 2, 3, 5, 6, 7, 8]),
      F: faceWith('r', [0, 2]),
      R: faceWith('g', [0, 2]),
      title: 'CMLL',
      note: 'Bốn góc tầng cuối đúng hướng/vị trí.'
    },
    {
      U: faceWith('y', [0, 1, 2, 3, 5, 6, 7, 8]),
      F: faceWith('r', [0, 1, 2, 3, 5, 6, 7, 8]),
      R: faceWith('g', [0, 1, 2, 3, 5, 6, 7, 8]),
      title: 'LSE · 6 cạnh cuối',
      note: 'Dùng M/M′ và U để hoàn tất.'
    }
  ]));

  setHtml('curr-svg-zz', methodStageGrid([
    {
      U: faceWith('y', [1, 7]),
      F: faceWith('r', [1]),
      R: faceWith('g'),
      title: 'EOLine',
      note: 'Định hướng cạnh; đặt hai cạnh line đối diện.'
    },
    {
      U: faceWith('y'),
      F: faceWith('r', [3, 5, 6, 7, 8]),
      R: faceWith('g', [3, 5, 6, 7, 8]),
      title: 'F2L',
      note: 'Ghép hai tầng dưới sau khi EO hoàn tất.'
    }
  ]));

  setHtml('curr-svg-petrus', methodStageGrid([
    {
      U: faceWith('y', [1, 2, 5]),
      F: faceWith('r', [1, 2, 5]),
      R: faceWith('g', [0, 1, 3]),
      title: 'Build · 2×2×2',
      note: 'Tạo block ở góc trên-trước-phải.'
    },
    {
      U: faceWith('y', [2, 5, 8]),
      F: faceWith('r', [1, 2, 3, 5, 7, 8]),
      R: faceWith('g', [0, 1, 3, 4, 6, 7]),
      title: 'Expand · 2×2×3',
      note: 'Mở rộng block thêm một lớp.'
    },
    {
      U: faceWith('y', [1, 3, 5, 7]),
      F: faceWith('r', [1]),
      R: faceWith('g', [1]),
      title: 'EO · Định hướng cạnh',
      note: 'Cạnh cùng hướng theo quy ước đã chọn.'
    },
    {
      U: faceWith('y', [0, 1, 2, 3, 5, 6, 7, 8]),
      F: faceWith('r', [0, 1, 2, 3, 5, 6, 7, 8]),
      R: faceWith('g', [0, 1, 2, 3, 5, 6, 7, 8]),
      title: 'Finish F2L + LL',
      note: 'Hoàn tất hai tầng đầu và tầng cuối.'
    }
  ]));

  renderAlgTableThumbs();
}

function renderAlgTableThumbs() {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const PRESET_STATES = {
    'guide-step-1': {
      U: ['n','n','n','n','y','n','n','w','n'],
      F: ['n','r','n','n','r','n','n','r','n'],
      R: ['n','n','n','n','g','n','n','n','n']
    },
    'guide-step-3-right': {
      U: ['n','n','n','n','y','n','n','g','n'],
      F: ['n','r','n','n','r','n','r','r','r'],
      R: ['n','n','n','n','g','g','g','g','g']
    }
  };
  const cells = document.querySelectorAll('td.alg-thumb[data-alg-moves]');
  cells.forEach(cell => {
    const preset = cell.getAttribute('data-alg-preset') || '';
    if (preset && PRESET_STATES[preset]) {
      const p = PRESET_STATES[preset];
      cell.innerHTML = createIsoCubeSVG(p.U, p.F, p.R);
      return;
    }
    const rawMoves = cell.getAttribute('data-alg-moves') || '';
    const mode = cell.getAttribute('data-alg-mode') || 'full';
    const moves = rawMoves.trim().split(/\s+/).filter(Boolean);
    if (!moves.length) return;
    const before = runMoveList([...SOLVED], invertMoveList(moves));
    let U = before.slice(0, 9);
    let F = before.slice(18, 27);
    let R = before.slice(9, 18);
    if (mode === 'eoll') {
      // Mask corners on U and side top-layer corners so Dot/L/Line edges stand out cleanly
      U = U.map((c, i) => ([0, 2, 6, 8].includes(i) ? 'n' : (c === 'y' ? 'y' : 'n')));
      F = F.map((c, i) => (i <= 2 ? (i === 1 && c === 'y' ? 'y' : 'n') : c));
      R = R.map((c, i) => (i <= 2 ? (i === 1 && c === 'y' ? 'y' : 'n') : c));
    } else if (mode === 'oll') {
      // Classic OLL top-and-ring highlight: yellow stays yellow, non-yellow top-layer stickers are gray
      U = U.map(c => (c === 'y' ? 'y' : 'n'));
      F = F.map((c, i) => (i <= 2 ? (c === 'y' ? 'y' : 'n') : c));
      R = R.map((c, i) => (i <= 2 ? (c === 'y' ? 'y' : 'n') : c));
    }
    cell.innerHTML = createIsoCubeSVG(U, F, R);
  });
}
