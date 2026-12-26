const fs = require('fs');
const path = require('path');
const vm = require('vm');

const base = path.resolve(__dirname, '..');
const htmlFiles = [
  'index.html',
  'curriculum.html',
  'guide.html',
  'sim3d/rubik_3d_simulator_solver.html'
];

// 0. Reject absolute or machine-specific paths in project source
const sourceFiles = [
  ...htmlFiles,
  ...[
    'js/core/cube_engine.js',
    'js/core/alg_data.js',
    'js/solvers/solver_methods.js',
    'js/solvers/solver_notes.js',
    'js/ui/svg_iso.js',
    'js/ui/sim3d_app.js',
    'js/ui/curriculum_app.js',
    'js/ui/sidebar_nav.js'
  ]
];
for (const rel of sourceFiles) {
  const content = fs.readFileSync(path.join(base, rel), 'utf8');
  if (/\b[A-Za-z]:[\\/]|^\\\\/.test(content)) {
    throw new Error(`Absolute or machine-specific path found in ${rel}`);
  }
  for (const ref of content.matchAll(/(?:href|src|url\()="?((?:\/)[^/])/gi)) {
    if (!ref[1].startsWith('//')) {
      throw new Error(`Root-absolute resource path found in ${rel}`);
    }
  }
}

// 1. Check all relative href/src links in all HTML files
for (const relHtml of htmlFiles) {
  const absHtml = path.join(base, relHtml);
  const content = fs.readFileSync(absHtml, 'utf8');
  const refs = [...content.matchAll(/(?:href|src)="(\.[^"?#]+)/g)].map(m => m[1]);
  for (const r of refs) {
    const target = path.resolve(path.dirname(absHtml), r);
    if (!fs.existsSync(target)) throw new Error(`Broken link in ${relHtml}: ${r}`);
  }
}

// 2. Syntax check all modular JS files
const jsRelPaths = [
  'js/core/cube_engine.js',
  'js/core/alg_data.js',
  'js/solvers/solver_methods.js',
  'js/solvers/solver_notes.js',
  'js/ui/svg_iso.js',
  'js/ui/sim3d_app.js',
  'js/ui/curriculum_app.js',
  'js/ui/sidebar_nav.js'
];
for (const relJs of jsRelPaths) {
  new vm.Script(fs.readFileSync(path.join(base, relJs), 'utf8'));
}

// 3. Verify SVG rendering using shared core/cube_engine.js + ui/svg_iso.js (no duplicated stepMove)
const guideHtml = fs.readFileSync(path.join(base, 'guide.html'), 'utf8');
const currHtml = fs.readFileSync(path.join(base, 'curriculum.html'), 'utf8');
const simulatorSection = guideHtml.indexOf('<section id="mo-phong">');
const principleSection = guideHtml.indexOf('<section id="nguyen-ly">');
if (simulatorSection < 0 || principleSection < 0 || simulatorSection >= principleSection ||
  !guideHtml.includes('2. Tập luyện: Tự xoay &amp; Quan sát 3D') ||
  !guideHtml.includes('rubik_3d_simulator_solver.html?embed=1&amp;freeOnly=1') ||
  !guideHtml.includes('Tự xoay các mặt Rubik trên mô hình 3D') ||
  !guideHtml.includes('3. Nguyên lý cốt lõi: Vùng giao nhau')) {
  throw new Error('Guide must show the free-rotation simulator before the core principles section');
}
const indexHtml = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
if (!indexHtml.includes('<h3>Tập luyện &amp; Giải 3D</h3>') ||
  !indexHtml.includes('Tự xoay 6 mặt trên mô hình 3D')) {
  throw new Error('Home page training card must match sidebar title and describe 3D practice');
}
if (!fs.readFileSync(path.join(base, 'css/common.css'), 'utf8')
  .includes('radial-gradient(circle at 50% 42%, #cbd5e1 0%, #e2e8f0 74%)')) {
  throw new Error('The 3D simulator background must contrast with white stickers');
}
const svgIdsRendered = new Set();
const svgHtmlById = new Map();
const svgSb = {
  document: {
    getElementById: id => ({
      set innerHTML(v) {
        if (v && v.includes('<svg')) {
          svgIdsRendered.add(id);
          svgHtmlById.set(id, v);
        }
      },
      get innerHTML() { return ''; }
    })
  },
  console
};
vm.createContext(svgSb);
vm.runInContext(fs.readFileSync(path.join(base, 'js/core/cube_engine.js'), 'utf8'), svgSb);
vm.runInContext(fs.readFileSync(path.join(base, 'js/ui/svg_iso.js'), 'utf8'), svgSb);
svgSb.renderIntroSVGs();
svgSb.renderStepSVGs();
svgSb.renderCurriculumIsoSVGs();

const expectedSvgIds = [
  'curr-svg-pieces', 'curr-svg-notation', 'curr-svg-cross', 'curr-svg-corners',
  'curr-svg-middle', 'curr-svg-middle-flipped', 'curr-svg-oll', 'curr-svg-oll-cases', 'curr-svg-oll-twist', 'curr-svg-pll', 'curr-svg-f2l', 'curr-svg-err-cross',
  'curr-svg-pll-corners',
  'curr-svg-roux', 'curr-svg-zz', 'curr-svg-petrus',
  'curr-example-lbl', 'curr-example-sune', 'curr-example-pll-t', 'curr-example-pll-y', 'curr-example-cfop',
  'curr-example-roux', 'curr-example-zz', 'curr-example-petrus', 'curr-example-1',
  'curr-example-2', 'curr-example-3', 'curr-example-error-a', 'curr-example-error-b',
  'svg-sec1-center', 'svg-step-1', 'svg-step-2', 'svg-step-3-right', 'svg-step-3-left', 'svg-step-4'
];
for (const id of expectedSvgIds) {
  if (!svgIdsRendered.has(id)) throw new Error(`SVG not rendered for ${id}`);
}
for (const [id, expectedStages] of [
  ['curr-svg-pll-corners', 2],
  ['curr-svg-middle-flipped', 2],
  ['curr-example-pll-y', 2],
  ['curr-svg-roux', 4],
  ['curr-svg-zz', 2],
  ['curr-svg-petrus', 4],
  ['curr-example-lbl', 1],
  ['curr-example-1', 2],
  ['curr-example-2', 4],
  ['curr-example-3', 1],
  ['curr-example-sune', 2],
  ['curr-example-pll-t', 2],
  ['curr-example-cfop', 1],
  ['curr-example-roux', 2],
  ['curr-example-zz', 1],
  ['curr-example-petrus', 1],
  ['curr-example-error-a', 1],
  ['curr-example-error-b', 1]
]) {
  const html = svgHtmlById.get(id) || '';
  const svgCount = (html.match(/<svg\b/g) || []).length;
  if (svgCount !== expectedStages) throw new Error(`Expected ${expectedStages} stage diagrams in ${id}, found ${svgCount}`);
  for (const color of ['#facc15', '#ef4444', '#22c55e']) {
    if (!html.includes(`fill="${color}"`)) throw new Error(`Expected cube color ${color} missing from ${id}`);
  }
  if (['curr-svg-roux', 'curr-svg-zz', 'curr-svg-petrus'].includes(id) && !html.includes('fill="#94a3b8"')) {
    throw new Error(`Expected unhighlighted stickers missing from ${id}`);
  }
  for (const id of [
    'curr-svg-pll-corners', 'curr-example-lbl', 'curr-example-1', 'curr-example-2',
    'curr-example-3', 'curr-example-sune', 'curr-example-pll-t', 'curr-example-pll-y', 'curr-example-cfop',
    'curr-example-roux', 'curr-example-zz', 'curr-example-petrus',
    'curr-example-error-a', 'curr-example-error-b'
  ]) {
    const html = svgHtmlById.get(id) || '';
    if (html.includes('fill="#94a3b8"')) throw new Error(`Example illustration must not contain gray stickers: ${id}`);
  }
}
if (!fs.readFileSync(path.join(base, 'css/common.css'), 'utf8').includes('--c-empty: #94a3b8;')) {
  throw new Error('Empty demo stickers must use a darker gray than white stickers');
}
for (const [id, preset, moves] of [
  ['curr-svg-cross', 'curr-cross-misaligned', `data-moves="D'"`],
  ['curr-svg-oll-twist', 'curr-oll-corner-twist', `data-moves="R',D',R,D`]
]) {
  const html = svgHtmlById.get(id) || '';
  if (!html.includes(`data-preset="${preset}"`) || !html.includes(moves)) {
    throw new Error(`Expected demo missing from ${id}`);
  }
}
for (const [id, expectedCount] of [
  ['curr-svg-cross', 2],
  ['curr-svg-corners', 3],
  ['curr-svg-middle', 2],
  ['curr-svg-middle-flipped', 1],
  ['curr-svg-oll', 4],
  ['curr-svg-oll-cases', 7],
  ['curr-svg-oll-twist', 1],
  ['curr-svg-pll', 4],
  ['curr-svg-f2l', 2],
  ['curr-svg-err-cross', 2]
]) {
  const count = (svgHtmlById.get(id)?.match(/class="demo-btn"/g) || []).length;
  if (count !== expectedCount) throw new Error(`Expected ${expectedCount} demos in ${id}, found ${count}`);
}
const middleSvgDiagrams = [...(svgHtmlById.get('curr-svg-middle') || '').matchAll(/<div class="diagram">([^]*?)<\/div>/g)]
  .map(match => match[1]);
if (middleSvgDiagrams.length !== 2 ||
  !middleSvgDiagrams[0].includes('fill="#22c55e"') ||
  !middleSvgDiagrams[0].includes('fill="#ef4444"') ||
  !middleSvgDiagrams[1].includes('fill="#2563eb"') ||
  !middleSvgDiagrams[1].includes('fill="#ef4444"') ||
  !middleSvgDiagrams[1].includes('fill="#22c55e"')) {
  throw new Error('Middle-layer diagrams must show valid r-g (right) and r-b (left) edges on standard U/F/R faces');
}
const middleFlippedSvg = svgHtmlById.get('curr-svg-middle-flipped') || '';
if (!middleFlippedSvg.includes('data-preset="curr-middle-flipped"') ||
  !middleFlippedSvg.includes(`data-moves="R,U,U,R',U,R,U2,R',U,F',U',F"`) ||
  !middleFlippedSvg.includes('>Demo</button>') ||
  middleFlippedSvg.includes('Demo đẩy cạnh')) {
  throw new Error('Reversed-color middle-layer demo must use the requested formula and consistent button label');
}
if (middleFlippedSvg.includes('fill="#94a3b8"')) {
  throw new Error('Reversed-color middle-layer initial state must show the full cube');
}
const ollCasesHtml = svgHtmlById.get('curr-svg-oll-cases') || '';
const ollCasePresets = [...ollCasesHtml.matchAll(/data-preset="(curr-example-oll-[^"]+)"/g)]
  .map(match => match[1]);
if (ollCasePresets.length !== 7 || new Set(ollCasePresets).size !== 7) {
  throw new Error('Expected seven distinct OLL corner case illustrations and demos');
}
if ((ollCasesHtml.match(/>Demo<\/button>/g) || []).length !== 7 || ollCasesHtml.includes('Demo case')) {
  throw new Error('All seven 2-Look OLL case buttons must use the label Demo');
}
const ollSvg = svgHtmlById.get('curr-svg-oll') || '';
for (const preset of ['curr-oll-dot', 'curr-oll-l', 'curr-oll-line', 'curr-oll-cross']) {
  if (!ollSvg.includes(`data-preset="${preset}"`) || !ollSvg.includes('data-highlight="4,13,22,31,40,49,1,3,5,7,10,19,37,46"')) {
    throw new Error(`OLL demo state highlighting is missing for ${preset}`);
  }
}
const cornerSvg = svgHtmlById.get('curr-svg-corners') || '';
for (const [preset, moves] of [
  ['curr-corner-right', "R,U,R',U'"],
  ['curr-corner-up', "R,U,R',U',R,U,R',U',R,U,R',U'"],
  ['curr-corner-front', "R,U,R',U',R,U,R',U',R,U,R',U',R,U,R',U',R,U,R',U'"]
]) {
  if (!cornerSvg.includes(`data-preset="${preset}" data-moves="${moves}"`)) {
    throw new Error(`Corner demo does not match the illustrated algorithm for ${preset}`);
  }
}
for (const preset of [
  'curr-example-1', 'curr-example-2', 'curr-example-sune', 'curr-pll-corners',
  'curr-pll-t', 'curr-pll-h', 'curr-pll-z', 'curr-pll-y', 'curr-roux-lse'
]) {
  const matches = [...currHtml.matchAll(new RegExp(`data-preset="${preset}"`, 'g'))];
  if (matches.length !== 1) throw new Error(`Expected one inline demo for ${preset}, found ${matches.length}`);
}

// 4. Verify all 4 solvers on 20 random scrambles + all 16 curriculum demos
const dummyEl = () => ({
  addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => dummyEl(),
  appendChild: () => {}, append: () => {}, setAttribute: () => {},
  classList: { add: () => {}, remove: () => {}, toggle: () => {} },
  style: {}, innerHTML: '', textContent: '', value: '', dataset: {}, click: () => {}, dispatchEvent: () => {},
  scrollIntoView: () => {}
});
const simSb = {
  document: {
    getElementById: () => dummyEl(), querySelectorAll: () => [], querySelector: () => dummyEl(),
    createElement: () => dummyEl(), body: { classList: { add: () => {} } }
  },
  window: { location: { search: '' } },
  Event: class {},
  URLSearchParams: class { get() { return null; } },
  DOMMatrix: class {
    rotate() { return this; }
    multiply() { return this; }
    toString() { return ''; }
  },
  requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, setTimeout, clearTimeout, console
};
vm.createContext(simSb);
for (const rel of ['js/core/cube_engine.js', 'js/core/alg_data.js', 'js/solvers/solver_methods.js', 'js/solvers/solver_notes.js', 'js/ui/sim3d_app.js']) {
  vm.runInContext(fs.readFileSync(path.join(base, rel), 'utf8'), simSb);
}
const loadDemoPresetState = (preset, moves) => {
  const demoSb = {
    document: {
      getElementById: () => dummyEl(), querySelectorAll: () => [], querySelector: () => dummyEl(),
      createElement: () => dummyEl(), body: { classList: { add: () => {} } }
    },
    window: { location: { search: `?preset=${encodeURIComponent(preset)}&moves=${encodeURIComponent(moves)}` } },
    Event: class {},
    URLSearchParams,
    DOMMatrix: class {
      rotate() { return this; }
      multiply() { return this; }
      toString() { return ''; }
    },
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, setTimeout, clearTimeout, console
  };
  vm.createContext(demoSb);
  for (const rel of ['js/core/cube_engine.js', 'js/core/alg_data.js', 'js/solvers/solver_methods.js', 'js/solvers/solver_notes.js', 'js/ui/sim3d_app.js']) {
    vm.runInContext(fs.readFileSync(path.join(base, rel), 'utf8'), demoSb);
  }
  return vm.runInContext('[...solverInitialState]', demoSb);
};
const middleRightState = loadDemoPresetState('curr-middle-right', "U R U' R' U' F' U F");
if (middleRightState[7] !== 'g' || middleRightState[13] !== 'g' || middleRightState[22] !== 'r') {
  throw new Error('Middle-layer right demo must keep the green edge aligned to the R face');
}
const middleFlippedSolved = vm.runInContext('[...SOLVED]', simSb);
const middleFlippedMoves = "R U U R' U R U2 R' U F' U' F";
const middleFlippedState = loadDemoPresetState('curr-middle-flipped', middleFlippedMoves);
if (simSb.validateCubeState(middleFlippedState) !== null ||
  middleFlippedState[23] !== 'g' || middleFlippedState[12] !== 'r') {
  throw new Error('Reversed-color middle-layer demo must start with a full legal cube and the FR edge flipped');
}
const middleFlippedAfter = simSb.runMoveList(
  middleFlippedState,
  middleFlippedMoves.split(' ')
);
if (!middleFlippedAfter.every((color, index) => color === middleFlippedSolved[index])) {
  throw new Error('Reversed-color middle-layer demo must correct the FR edge using the requested formula');
}
for (const preset of ['curr-middle-left', 'guide-step-3-left']) {
  const state = loadDemoPresetState(preset, "U' L' U L U F U' F'");
  if (state[7] !== 'b' || state[19] !== 'r' || state[22] !== 'r' ||
    !state.slice(9, 18).every(color => color === 'n') ||
    state[40] !== 'b' || ![42, 43, 44].every(index => state[index] === 'b')) {
    throw new Error(`${preset} must show blue stickers on L, red on F, and no green stickers on R`);
  }
}
// Verify 3.2 Bước 2 corner presets have valid cyclic W-R-G orientation and solve to DFR (D=w, F=r, R=g)
for (const [preset, moves, uExp, fExp, rExp] of [
  ['curr-corner-right', "R U R' U'", 'g', 'r', 'w'],
  ['curr-corner-up', "R U R' U' R U R' U' R U R' U'", 'w', 'g', 'r'],
  ['curr-corner-front', "R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'", 'r', 'w', 'g']
]) {
  const st = loadDemoPresetState(preset, moves);
  if (st[8] !== uExp || st[20] !== fExp || st[9] !== rExp) {
    throw new Error(`${preset} UFR stickers mismatch: expected U=${uExp},F=${fExp},R=${rExp}, got U=${st[8]},F=${st[20]},R=${st[9]}`);
  }
  const after = simSb.runMoveList(st, moves.split(' '));
  if (after[29] !== 'w' || after[26] !== 'r' || after[15] !== 'g') {
    throw new Error(`${preset} must insert white-red-green corner correctly into DFR`);
  }
}
if (simSb.parseHighlightIndexes('').length !== 0) {
  throw new Error('Empty demo highlights must fall back to the preset colors');
}
const parsedHighlights = simSb.parseHighlightIndexes('4,,13,invalid,53,54');
if (parsedHighlights.join(',') !== '4,13,53') {
  throw new Error('Demo highlight parser accepts only valid sticker indexes');
}
const { SOLVED, ALL18_MOVES, ALL_CORNER_SLOTS, ALL_EDGE_SLOTS, invertMoveList } =
  vm.runInContext('({ SOLVED, ALL18_MOVES, ALL_CORNER_SLOTS, ALL_EDGE_SLOTS, invertMoveList })', simSb);
const mappedStickerIndexes = vm.runInContext(`[
  stickerIndexAtFace(-1, -1, -1, 'u'),
  stickerIndexAtFace(1, -1, 1, 'r'),
  stickerIndexAtFace(-1, -1, 1, 'f'),
  stickerIndexAtFace(1, 1, 1, 'd'),
  stickerIndexAtFace(-1, 1, -1, 'l'),
  stickerIndexAtFace(1, -1, -1, 'b')
]`, simSb);
if (mappedStickerIndexes.join(',') !== '0,9,18,29,42,45') {
  throw new Error('3D paint targets must map each visible cubie face to its matching net sticker index');
}
vm.runInContext("solverSelectedColor = 'g'; paintSolverSticker(18);", simSb);
const paintedState = vm.runInContext('solverInitialState.slice()', simSb);
if (paintedState[18] !== 'g' || paintedState[22] !== SOLVED[22]) {
  throw new Error('Painting a 3D sticker must update that sticker without changing the fixed center');
}
// Demo mode must disable direct 3D sticker painting
{
  const demoBodyClasses = new Set(['demo-mode']);
  const demoPaintSb = {
    document: {
      getElementById: () => dummyEl(),
      querySelectorAll: () => [],
      querySelector: () => dummyEl(),
      createElement: () => dummyEl(),
      body: {
        classList: {
          add: c => demoBodyClasses.add(c),
          remove: c => demoBodyClasses.delete(c),
          toggle: (c, force) => (force === undefined ? (demoBodyClasses.has(c) ? demoBodyClasses.delete(c) : demoBodyClasses.add(c)) : (force ? demoBodyClasses.add(c) : demoBodyClasses.delete(c))),
          contains: c => demoBodyClasses.has(c)
        }
      }
    },
    window: { location: { search: '?embed=1&demo=1' } },
    Event: class {},
    URLSearchParams: class {
      constructor(q) { this.p = new Map(q.replace(/^\?/, '').split('&').filter(Boolean).map(s => s.split('='))); }
      get(k) { return this.p.has(k) ? decodeURIComponent(this.p.get(k)) : null; }
    },
    DOMMatrix: class { toString() { return ''; } },
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, setTimeout, clearTimeout, console
  };
  vm.createContext(demoPaintSb);
  for (const rel of ['js/core/cube_engine.js', 'js/core/alg_data.js', 'js/solvers/solver_methods.js', 'js/solvers/solver_notes.js', 'js/ui/sim3d_app.js']) {
    vm.runInContext(fs.readFileSync(path.join(base, rel), 'utf8'), demoPaintSb);
  }
  const beforeDemoPaint = vm.runInContext('[...solverInitialState]', demoPaintSb);
  vm.runInContext("solverSelectedColor = 'w'; paintSolverSticker(18);", demoPaintSb);
  const afterDemoPaint = vm.runInContext('[...solverInitialState]', demoPaintSb);
  if (afterDemoPaint.join(',') !== beforeDemoPaint.join(',')) {
    throw new Error('Demo mode must disable direct 3D sticker painting');
  }
}
// Demo with empty moves (e.g. White Cross ĐÚNG) must disable playback and never fall back to scramble input
{
  const demoElements = new Map();
  const getDemoEl = id => {
    if (!demoElements.has(id)) demoElements.set(id, { ...dummyEl(), id, value: id === 'solver-scramble-input' ? "R U2 F' L D' R2 B U'" : '' });
    return demoElements.get(id);
  };
  const emptyDemoClasses = new Set(['demo-mode']);
  const emptyDemoSb = {
    document: {
      getElementById: id => getDemoEl(id),
      querySelectorAll: () => [],
      querySelector: () => dummyEl(),
      createElement: () => dummyEl(),
      body: {
        classList: {
          add: c => emptyDemoClasses.add(c),
          remove: c => emptyDemoClasses.delete(c),
          toggle: (c, force) => (force === undefined ? (emptyDemoClasses.has(c) ? emptyDemoClasses.delete(c) : emptyDemoClasses.add(c)) : (force ? emptyDemoClasses.add(c) : emptyDemoClasses.delete(c))),
          contains: c => emptyDemoClasses.has(c)
        }
      }
    },
    window: { location: { search: '?embed=1&demo=1&preset=curr-cross&moves=' } },
    Event: class {},
    URLSearchParams: class {
      constructor(q) { this.p = new Map(q.replace(/^\?/, '').split('&').filter(Boolean).map(s => s.split('='))); }
      get(k) { return this.p.has(k) ? decodeURIComponent(this.p.get(k)) : null; }
    },
    DOMMatrix: class { toString() { return ''; } },
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, setTimeout, clearTimeout, console
  };
  vm.createContext(emptyDemoSb);
  for (const rel of ['js/core/cube_engine.js', 'js/core/alg_data.js', 'js/solvers/solver_methods.js', 'js/solvers/solver_notes.js', 'js/ui/sim3d_app.js']) {
    vm.runInContext(fs.readFileSync(path.join(base, rel), 'utf8'), emptyDemoSb);
  }
  const canPlan = vm.runInContext('ensureInputFormulaPlan()', emptyDemoSb);
  if (canPlan !== false || !getDemoEl('solver-play-btn').disabled || !getDemoEl('solver-to-start').disabled ||
      !getDemoEl('solver-prev-step').disabled || !getDemoEl('solver-next-step').disabled) {
    throw new Error('Demo without moves must disable playback buttons and refuse fallback scramble input');
  }
}
const simHtmlCheck = fs.readFileSync(path.join(base, 'sim3d/rubik_3d_simulator_solver.html'), 'utf8');
if (!/<\/div>\s*<\/div>\s*<span class="formula-pill solver-grid-status" id="history-display">/.test(simHtmlCheck) ||
    !simHtmlCheck.includes('id="sim-speed-slider"') ||
    !simHtmlCheck.includes('id="solver-speed-slider"') ||
    !simHtmlCheck.includes('id="reset-view-btn" title="Đặt lại góc nhìn"') ||
    !simHtmlCheck.includes('id="solver-reset-view" title="Đặt lại góc nhìn"')) {
  throw new Error('Simulator must use 10-level speed sliders, icon reset-view buttons, and place history-display below sim-stage-grid');
}
const sim3dAppSource = fs.readFileSync(path.join(base, 'js/ui/sim3d_app.js'), 'utf8');
if (!sim3dAppSource.includes("{ key: 'r', show: x === 1, col: 'g'") ||
    !sim3dAppSource.includes("{ key: 'l', show: x === -1, col: 'b'")) {
  throw new Error('Tab 1 3D cube must map R face to green and L face to blue');
}
vm.runInContext("applySolverScramble(['R', 'U'], false);", simSb);
const appliedScrambleState = vm.runInContext('solverInitialState.slice()', simSb);
const appliedCurrentState = vm.runInContext('solverCurrentState.slice()', simSb);
const expectedScrambleState = simSb.runMoveList([...SOLVED], ['R', 'U']);
if (!appliedScrambleState.every((color, index) => color === expectedScrambleState[index]) ||
  !appliedCurrentState.every((color, index) => color === expectedScrambleState[index])) {
  throw new Error('Applying a formula must compute its result from the solved cube state');
}
const customMoveSet = new Set([...ALL18_MOVES, 'M', "M'", 'M2']);
const { MOVE_DEF, MOVE_DEF_EXT, getLayerCubies } =
  vm.runInContext('({ MOVE_DEF, MOVE_DEF_EXT, getLayerCubies })', simSb);
const simulatorHtml = fs.readFileSync(path.join(base, 'sim3d/rubik_3d_simulator_solver.html'), 'utf8');
const simulatorApp = fs.readFileSync(path.join(base, 'js/ui/sim3d_app.js'), 'utf8');
if (!simulatorHtml.includes('id="solver-apply-scramble">Áp Dụng</button>') ||
  !simulatorHtml.includes('id="solver-random-scramble">Trộn</button>') ||
  !simulatorHtml.includes('id="solver-reset-solved">Reset</button>') ||
  !simulatorHtml.includes('<summary>📚 Công thức mẫu</summary>') ||
  !/<\/div>\s*<\/div>\s*<span class="formula-pill solver-grid-status" id="solver-status-pill">/.test(simulatorHtml)) {
  throw new Error('Solver controls must use the requested labels and place the status pill below the solver grid');
}
if ((simulatorHtml.match(/data-standalone-only/g) || []).length !== 2 ||
  !simulatorApp.includes("querySelectorAll('[data-standalone-only]')")) {
  throw new Error('Standalone-only formula libraries must be hidden when the simulator is embedded');
}
if (!simulatorApp.includes("params.get('freeOnly') === '1'") ||
  !simulatorApp.includes("const mode = isFreeOnly ? 'free'")) {
  throw new Error('Free-only embeds must hide the solver mode and initialize free rotation');
}
const freeOnlyModeSwitch = dummyEl();
const freeOnlyPanels = { free: dummyEl(), solve: dummyEl() };
const makeModeButton = mode => {
  const button = dummyEl();
  const listeners = {};
  button.dataset.simMode = mode;
  button.addEventListener = (event, listener) => { listeners[event] = listener; };
  button.click = () => listeners.click?.();
  return button;
};
const freeModeButton = makeModeButton('free');
const solveModeButton = makeModeButton('solve');
const freeOnlySb = {
  document: {
    getElementById: id => id === 'sim-mode-free' ? freeOnlyPanels.free :
      id === 'sim-mode-solve' ? freeOnlyPanels.solve : dummyEl(),
    querySelectorAll: selector => selector === '.mode-btn[data-sim-mode]'
      ? [freeModeButton, solveModeButton] : [],
    querySelector: selector => selector === '.mode-switch' ? freeOnlyModeSwitch :
      selector.includes('data-sim-mode="free"') ? freeModeButton :
        selector.includes('data-sim-mode="solve"') ? solveModeButton : dummyEl(),
    createElement: () => dummyEl(),
    body: { classList: { add: () => {} } }
  },
  window: { location: { search: '?embed=1&freeOnly=1' } },
  Event: class {},
  URLSearchParams,
  DOMMatrix: class {
    rotate() { return this; }
    multiply() { return this; }
    toString() { return ''; }
  },
  requestAnimationFrame: () => 0, cancelAnimationFrame: () => 0, setTimeout, clearTimeout, console
};
vm.createContext(freeOnlySb);
for (const rel of ['js/core/cube_engine.js', 'js/core/alg_data.js', 'js/solvers/solver_methods.js', 'js/solvers/solver_notes.js', 'js/ui/sim3d_app.js']) {
  vm.runInContext(fs.readFileSync(path.join(base, rel), 'utf8'), freeOnlySb);
}
if (freeOnlyModeSwitch.style.display !== 'none' ||
  freeOnlyPanels.solve.style.display !== 'none' ||
  freeOnlyPanels.free.style.display !== 'block') {
  throw new Error('Free-only embedded mode must display only the free-rotation simulator');
}
const stageScrollContainer = vm.runInContext('solverStagesEl', simSb);
const originalStageScroll = { x: 12, y: 640, listTop: 180 };
simSb.window.scrollX = originalStageScroll.x;
simSb.window.scrollY = originalStageScroll.y;
stageScrollContainer.scrollTop = originalStageScroll.listTop;
const stageScrollTargets = [];
stageScrollContainer.getBoundingClientRect = () => ({ top: 200 });
stageScrollContainer.scrollTo = options => {
  stageScrollTargets.push(options);
  stageScrollContainer.scrollTop = options.top;
};
let moveChipScrolls = 0;
const makeScrollStage = top => ({
  classList: { add: () => {}, remove: () => {} },
  getBoundingClientRect: () => ({ top })
});
const firstScrollStage = makeScrollStage(400);
const secondScrollStage = makeScrollStage(600);
simSb.firstScrollStage = firstScrollStage;
simSb.secondScrollStage = secondScrollStage;
simSb.scrollTestMove = {
  move: 'R', stageTitle: 'Stage', stageId: 'test',
  chipEl: { classList: { add: () => {}, remove: () => {} }, scrollIntoView: () => { moveChipScrolls++; } },
  stageCard: firstScrollStage
};
vm.runInContext(
  'solverFlatMoves = [scrollTestMove]; solverCursor = 0; updateSolverHighlights(); ' +
  'focusSolverStage(firstScrollStage); focusSolverStage(firstScrollStage); focusSolverStage(secondScrollStage); ' +
  'restoreSolverStageScroll();',
  simSb
);
if (stageScrollTargets.length !== 2 ||
  stageScrollTargets[0].top !== 380 || stageScrollTargets[0].behavior !== 'smooth' ||
  stageScrollTargets[1].top !== 580 || stageScrollTargets[1].behavior !== 'smooth' ||
  moveChipScrolls !== 0 ||
  simSb.window.scrollX !== originalStageScroll.x || simSb.window.scrollY !== originalStageScroll.y ||
  stageScrollContainer.scrollTop !== originalStageScroll.listTop) {
  throw new Error('Playback must scroll only the stage list and restore its original position');
}
const guideStepDemos = [
  ['guide-step-1', 'F2'],
  ['guide-step-1-check', ''],
  ['guide-step-2', "R,U,R',U'"],
  ['guide-step-2-right', "R,U,R',U'"],
  ['guide-step-2-orient', "R,U,R',U',R,U,R',U',R,U,R',U'"],
  ['guide-step-2-front', "R,U,R',U',R,U,R',U',R,U,R',U',R,U,R',U',R,U,R',U'"],
  ['guide-step-3-right', "U,R,U',R',U',F',U,F"],
  ['guide-step-3-left', "U',L',U,L,U,F,U',F'"],
  ['guide-step-4a', "F,R,U,R',U',F'"],
  ['guide-step-4b1', "R,U,R',U,R,U2,R',U"],
  ['guide-step-4b2', "U,R,U',L',U,R',U',L"],
  ['guide-step-4c', "R',D',R,D,R',D',R,D"]
];
for (const [preset, moves] of guideStepDemos) {
  const demo = guideHtml.match(new RegExp(`data-preset="${preset}" data-moves="([^"]*)"`));
  if (!demo || demo[1] !== moves) throw new Error(`Missing or mismatched guide demo for ${preset}`);
}
for (const [preset, moves, whiteSticker] of [
  ['guide-step-2-right', guideStepDemos[3][1], 9],
  ['guide-step-2-orient', guideStepDemos[4][1], 8],
  ['guide-step-2-front', guideStepDemos[5][1], 20]
]) {
  const start = simSb.runMoveList([...SOLVED], invertMoveList(moves.split(',')));
  if (simSb.validateCubeState(start) !== null || start[whiteSticker] !== 'w' ||
    !simSb.runMoveList(start, moves.split(',')).every((color, index) => color === SOLVED[index])) {
    throw new Error(`${preset} must demonstrate the matching white-sticker orientation and solve after its listed repetitions`);
  }
}
for (const preset of ['guide-step-4a', 'guide-step-4b1', 'guide-step-4b2', 'guide-step-4c']) {
  const moves = guideStepDemos.find(([name]) => name === preset)?.[1].split(',');
  if (!moves) throw new Error(`Missing formula for ${preset}`);
  const start = simSb.runMoveList([...SOLVED], invertMoveList(moves));
  if (simSb.validateCubeState(start) !== null ||
    !simSb.runMoveList(start, moves).every((color, index) => color === SOLVED[index])) {
    throw new Error(`${preset} must start from a valid state solved by its illustrated formula`);
  }
  if (preset === 'guide-step-4a' && [1, 3, 5, 7].filter(index => start[index] === 'y').join(',') !== '3,5') {
    throw new Error('The yellow-cross demo must start from the horizontal line shown in the guide');
  }
  if (preset === 'guide-step-4b1') {
    const correctTopEdges = ALL_EDGE_SLOTS.slice(0, 4)
      .map((slot, index) => slot.every(sticker => start[sticker] === SOLVED[sticker]) ? index : -1)
      .filter(index => index >= 0);
    if (correctTopEdges.join(',') !== '1,2') {
      throw new Error('The edge permutation demo must start with the back and right edges already matched');
    }
  }
  if (preset === 'guide-step-4b2') {
    const correctTopCorners = ALL_CORNER_SLOTS.slice(0, 4)
      .map((slot, index) => slot.every(sticker => start[sticker] === SOLVED[sticker]) ? index : -1)
      .filter(index => index >= 0);
    if (correctTopCorners.join(',') !== '0') {
      throw new Error('The corner permutation demo must start with only the UFR corner correctly positioned');
    }
  }
  if (preset === 'guide-step-4c' && start[9] !== 'y') {
    throw new Error('The corner-twist demo must start with yellow on the right face at UFR, as shown in the guide');
  }
}
for (const move of ['U2', 'D2', 'R2', 'L2', 'F2', 'B2']) {
  if (!simulatorHtml.includes(`data-move="${move}"`) || MOVE_DEF[move]?.angle % 180 !== 0 ||
    !MOVE_DEF_EXT[move]) {
    throw new Error(`The 3D simulator is missing the ${move} half-turn control or definition`);
  }
  const halfTurn = simSb.stepMove([...SOLVED], move);
  if (simSb.validateCubeState(halfTurn) !== null ||
    !simSb.runMoveList(halfTurn, [move]).every((color, index) => color === SOLVED[index])) {
    throw new Error(`${move} must perform a valid 180-degree turn and return to solved after two turns`);
  }
}
for (const move of ['M', "M'", 'M2']) {
  if (!customMoveSet.has(move) || !MOVE_DEF[move] || !MOVE_DEF_EXT[move]) {
    throw new Error(`The 3D simulator does not animate centers during ${move}`);
  }
}
if (MOVE_DEF.M.axis !== MOVE_DEF.L.axis || MOVE_DEF.M.layer !== 0 ||
  MOVE_DEF.M.angle !== MOVE_DEF.L.angle || MOVE_DEF["M'"].angle !== -MOVE_DEF.M.angle) {
  throw new Error('M and M′ must animate in the same direction as L and its inverse');
}
const mState = simSb.stepMove([...SOLVED], 'M');
const movedMStickerIndexes = mState.map((color, index) => color !== SOLVED[index] ? index : -1)
  .filter(index => index >= 0);
const allCubies = [];
for (let x = -1; x <= 1; x++) {
  for (let y = -1; y <= 1; y++) {
    for (let z = -1; z <= 1; z++) {
      if (x !== 0 || y !== 0 || z !== 0) allCubies.push({ x, y, z });
    }
  }
}
const mLayerCubies = getLayerCubies(allCubies, MOVE_DEF.M);
const mCenterCubies = mLayerCubies.filter(c => [c.x, c.y, c.z].filter(value => value !== 0).length === 1);
if (simSb.validateCubeState(mState) !== null || movedMStickerIndexes.length !== 12 ||
  mLayerCubies.length !== 8 || mCenterCubies.length !== 4 ||
  mState[4] !== 'o' || mState[22] !== 'y' || mState[31] !== 'r' || mState[49] !== 'w' ||
  mState[13] !== 'g' || mState[40] !== 'b') {
  throw new Error('M must move four edges and the four U/F/D/B centers, leaving R and L centers unchanged');
}
const animationCubies = allCubies.map(c => ({ ...c, mat: new simSb.DOMMatrix(), el: { style: {} } }));
const animationCenters = getLayerCubies(animationCubies, MOVE_DEF.M)
  .filter(c => [c.x, c.y, c.z].filter(value => value !== 0).length === 1);
const animationEdges = getLayerCubies(animationCubies, MOVE_DEF.M)
  .filter(c => !animationCenters.includes(c));
const initialCenterPositions = animationCenters.map(c => [c.x, c.y, c.z]);
const initialEdgePositions = animationEdges.map(c => [c.x, c.y, c.z]);
const animationFrames = [];
let animationTime = 0;
let centerPositionsAfterSlice;
let edgePositionsAfterSlice;
simSb.performance = { now: () => animationTime };
simSb.requestAnimationFrame = frame => {
  animationFrames.push(frame);
  return animationFrames.length;
};
simSb.document.createElement = () => ({ style: {}, appendChild() {}, remove() {} });
const animationPivot = { appendChild() {} };
simSb.animateCubieLayer(animationPivot, getLayerCubies(animationCubies, MOVE_DEF.M), 'x', MOVE_DEF.M.angle, 100, () => {
  centerPositionsAfterSlice = animationCenters.map(c => [c.x, c.y, c.z]);
  edgePositionsAfterSlice = animationEdges.map(c => [c.x, c.y, c.z]);
}, () => {});
while (animationFrames.length) {
  animationTime += 100;
  animationFrames.shift()(animationTime);
}
if (JSON.stringify(centerPositionsAfterSlice) === JSON.stringify(initialCenterPositions) ||
  JSON.stringify(edgePositionsAfterSlice) === JSON.stringify(initialEdgePositions)) {
  throw new Error('M animation must leave both centers and edges in their rotated positions');
}
if (![4, 22, 31, 49].every(index => mState[index] !== SOLVED[index]) ||
  [13, 40].some(index => mState[index] !== SOLVED[index])) {
  throw new Error('M must persist the U/F/D/B center changes while leaving the R/L centers fixed');
}
for (const move of ['M', "M'", 'M2']) {
  const result = simSb.stepMove([...SOLVED], move);
  if (simSb.validateCubeState(result) !== null) {
    throw new Error(`${move} must leave a valid state with centers in an allowed M orientation`);
  }
}
const alignmentMoves = simSb.getCenterAlignmentMoves(mState);
const alignedMState = alignmentMoves && simSb.runMoveList(mState, alignmentMoves);
const normalizedSolve = alignedMState && simSb.solveCubeLBL(alignedMState);
const completeSolve = normalizedSolve && [...alignmentMoves, ...normalizedSolve.flatMap(stage => stage.moves)];
if (!alignmentMoves || !alignedMState || !normalizedSolve ||
  !simSb.runMoveList(mState, completeSolve).every((color, index) => color === SOLVED[index])) {
  throw new Error('Solver center alignment must restore canonical centers before solving');
}
for (const moves of [['M', "M'"], ['M2', 'M2'], ['M', 'M', 'M', 'M']]) {
  const result = simSb.runMoveList([...SOLVED], moves);
  if (!result.every((color, index) => color === SOLVED[index])) {
    throw new Error(`M-slice inverse check failed: ${moves.join(' ')}`);
  }
}
const simulatorAlgorithmGroups = vm.runInContext('SIMULATOR_ALGORITHM_GROUPS', simSb);
const simulatorAlgorithms = simulatorAlgorithmGroups.flatMap(group => group.algorithms);
if (simulatorAlgorithmGroups.length !== 8 || simulatorAlgorithms.length !== 79 ||
  !simulatorAlgorithmGroups.some(group => group.title.includes('LBL') && group.algorithms.length === 12) ||
  !simulatorAlgorithmGroups.some(group => group.title.includes('OLL') && group.algorithms.length === 21) ||
  !simulatorAlgorithmGroups.some(group => group.title.includes('PLL') && group.algorithms.length === 21)) {
  throw new Error('The 3D formula library must include the available OLL and complete 21 PLL algorithms');
}
for (const algorithm of simulatorAlgorithms) {
  if (!algorithm.moves.length || algorithm.moves.some(move => !customMoveSet.has(move))) {
    throw new Error(`Formula ${algorithm.name} contains a move unsupported by the cube engine`);
  }
  const result = simSb.runMoveList([...SOLVED], algorithm.moves);
  if (simSb.validateCubeState(result) !== null) {
    throw new Error(`Formula ${algorithm.name} produces an invalid cube state`);
  }
}

// 4a. Curriculum demos
const demos = [
  ...currHtml.matchAll(/data-scramble="([^"]+)"\s+data-method="([^"]+)"/g),
  ...guideHtml.matchAll(/data-scramble="([^"]+)"\s+data-method="([^"]+)"/g)
];
for (const [, scr, meth] of demos) {
  let st = [...SOLVED];
  for (const mv of scr.trim().split(/\s+/)) st = simSb.stepMove(st, mv);
  const stages = meth === 'cfop' ? simSb.solveCubeCFOP(st)
    : meth === 'keyhole' ? simSb.solveCubeKeyhole(st)
    : meth === 'corners' ? simSb.solveCubeCornersFirst(st)
    : simSb.solveCubeLBL(st);
  if (!stages) throw new Error(`Demo failed: ${meth} / ${scr}`);
  let cur = [...st];
  for (const stage of stages) cur = simSb.runMoveList(cur, stage.moves);
  if (!cur.every((v, i) => v === SOLVED[i])) throw new Error(`Demo did not reach SOLVED: ${meth} / ${scr}`);
}

// 4b. 15 random 20-move scrambles across all 4 solvers
let seed = 123;
const rand = n => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed % n; };
for (let t = 0; t < 15; t++) {
  let s = [...SOLVED], prev = '';
  for (let k = 0; k < 20; k++) {
    let mv;
    do { mv = ALL18_MOVES[rand(ALL18_MOVES.length)]; } while (mv[0] === prev);
    prev = mv[0];
    s = simSb.stepMove(s, mv);
  }
  for (const fn of [simSb.solveCubeLBL, simSb.solveCubeCFOP, simSb.solveCubeKeyhole, simSb.solveCubeCornersFirst]) {
    const stages = fn(s);
    if (!stages) throw new Error(`Solver ${fn.name} returned null on scramble ${t}`);
    let cur = [...s];
    for (const st of stages) cur = simSb.runMoveList(cur, st.moves);
    if (!cur.every((v, i) => v === SOLVED[i])) throw new Error(`Solver ${fn.name} failed roundtrip on scramble ${t}`);
  }
}

const crossDemoState = simSb.stepMove([...SOLVED], 'D');
const crossDemoResult = simSb.runMoveList(crossDemoState, ["D'"]);
if (!crossDemoResult.every((color, index) => color === SOLVED[index])) {
  throw new Error('Cross alignment demo does not restore the solved state');
}
const cornerDemoState = simSb.stepMove([...SOLVED], "R'");
const cornerDemoMoves = Array(4).fill(["R'", "D'", 'R', 'D']).flat();
const cornerDemoResult = simSb.runMoveList(cornerDemoState, cornerDemoMoves);
if (cornerDemoResult[8] !== 'y') {
  throw new Error('Corner orientation demo does not turn the UFR yellow sticker upward');
}
const makeOllEdgeState = orientedUpEdges => {
  const state = [...SOLVED];
  const topEdges = [
    { up: 1, side: 46, color: 'o' },
    { up: 3, side: 37, color: 'b' },
    { up: 5, side: 10, color: 'g' },
    { up: 7, side: 19, color: 'r' }
  ];
  topEdges.forEach(({ up, side, color }) => {
    if (!orientedUpEdges.includes(up)) {
      state[up] = color;
      state[side] = 'y';
    }
  });
  return state;
};
const yellowCrossMoves = ['F', 'R', 'U', "R'", "U'", "F'"];
for (const [name, upEdges, expectedAfter] of [
  ['Dot', [], 2],
  ['L', [1, 3], 2],
  ['Line', [3, 5], 4]
]) {
  const state = makeOllEdgeState(upEdges);
  if (simSb.validateCubeState(state) !== null) throw new Error(`OLL ${name} preset is not a valid cube state`);
  const result = simSb.runMoveList(state, yellowCrossMoves);
  const yellowTopEdges = [1, 3, 5, 7].filter(index => result[index] === 'y').length;
  if (yellowTopEdges !== expectedAfter) throw new Error(`OLL ${name} demo does not advance to the expected pattern`);
}

const example1Scramble = currHtml.match(/<span class="example-tag">Ví dụ 1[^]*?<b>Scramble mẫu:<\/b> <span class="alg">([^<]+)<\/span>/)?.[1];
const example1Moves = "R U2 R' U' R U R'".split(' ');
if (!example1Scramble) throw new Error('Example 1 scramble is missing');
const example1Start = simSb.runMoveList([...SOLVED], example1Scramble.split(/\s+/));
const example1Expected = simSb.runMoveList([...SOLVED], invertMoveList(example1Moves));
if (!example1Start.every((color, index) => color === example1Expected[index])) {
  throw new Error('Example 1 scramble is not the inverse of its illustrated 7-move solution');
}
if (example1Start[8] !== 'w' || !['w', 'r', 'g'].every(color => ALL_CORNER_SLOTS[0].some(index => example1Start[index] === color))) {
  throw new Error('Example 1 must place the white-red-green corner at UFR with white facing U');
}
const example1Stages = simSb.solveCubeLBL(example1Start);
if (example1Stages?.[1]?.moves.join(' ') !== example1Moves.join(' ')) {
  throw new Error('Example 1 LBL solution steps do not match the illustrated scramble');
}
if (!simSb.runMoveList(example1Start, example1Moves).every((color, index) => color === SOLVED[index])) {
  throw new Error('Example 1 illustrated solution does not restore the solved cube');
}

const example2Button = currHtml.match(/data-preset="curr-example-2" data-moves="([^"]+)"/);
const example2Scramble = currHtml.match(/<span class="example-tag">Ví dụ 2[^]*?<b>Scramble mẫu:<\/b> <span class="alg">([^<]+)<\/span>/)?.[1];
if (!example2Button || !example2Scramble) throw new Error('Example 2 moves or scramble are missing');
const example2Moves = example2Button[1].split(',');
const example2Start = simSb.runMoveList([...SOLVED], example2Scramble.split(/\s+/));
const example2FromMoves = simSb.runMoveList([...SOLVED], invertMoveList(example2Moves));
if (!example2Start.every((color, index) => color === example2FromMoves[index])) {
  throw new Error('Example 2 scramble does not match the illustrated OLL/PLL move sequence');
}
const isF2LSolved = state =>
  state.slice(27, 36).every(color => color === 'w') &&
  [9, 18, 36, 45].every(offset => state.slice(offset + 3, offset + 9).every(color => color === state[offset + 4]));
for (const match of ollCasesHtml.matchAll(/data-preset="(curr-example-oll-[^"]+)" data-moves="([^"]+)"/g)) {
  const preset = match[1];
  const moves = match[2].split(',');
  const start = simSb.runMoveList([...SOLVED], invertMoveList(moves));
  if (simSb.validateCubeState(start) !== null || !isF2LSolved(start) ||
    ![1, 3, 5, 7].every(index => start[index] === 'y') ||
    !simSb.runMoveList(start, moves).every((color, index) => color === SOLVED[index])) {
    throw new Error(`${preset} must show a valid OLL corner case with solved F2L and yellow cross, solved by its demo`);
  }
}
for (const preset of ['curr-pll-ua-case3', 'curr-pll-ua-case4']) {
  const button = (svgHtmlById.get('curr-svg-pll') || '')
    .match(new RegExp(`data-preset="${preset}" data-moves="([^"]+)"`));
  if (!button) throw new Error(`Missing dedicated PLL edge case demo for ${preset}`);
  const moves = button[1].split(',');
  const start = simSb.runMoveList([...SOLVED], invertMoveList(moves));
  if (simSb.validateCubeState(start) !== null ||
    !simSb.runMoveList(start, moves).every((color, index) => color === SOLVED[index])) {
    throw new Error(`${preset} must start from a valid cube state solved by its demo`);
  }
}
const yPermButton = currHtml.match(/data-preset="curr-pll-y" data-moves="([^"]+)"/);
if (!yPermButton) throw new Error('Missing dedicated no-headlights Y-perm demo');
const yPermMoves = yPermButton[1].split(',');
const yPermStart = simSb.runMoveList([...SOLVED], invertMoveList(yPermMoves));
const hasHeadlights = [[18, 20], [9, 11], [45, 47], [36, 38]]
  .some(([a, b]) => yPermStart[a] === yPermStart[b]);
if (simSb.validateCubeState(yPermStart) !== null || hasHeadlights ||
  !simSb.runMoveList(yPermStart, yPermMoves).every((color, index) => color === SOLVED[index])) {
  throw new Error('Y-perm demo must show a valid no-headlights state and solve with its listed formula');
}
if (!isF2LSolved(example2Start) || example2Start[1] !== 'y' || example2Start[3] !== 'y') {
  throw new Error('Example 2 must start with solved F2L and the stated L-shaped yellow edges');
}
let example2State = simSb.runMoveList(example2Start, example2Moves.slice(0, 6));
if (![1, 3, 5, 7].every(index => example2State[index] === 'y') || example2State[6] !== 'y') {
  throw new Error('Example 2 first OLL stage does not make the cross and UFL corner described');
}
example2State = simSb.runMoveList(example2State, example2Moves.slice(6, 13));
if (!example2State.slice(0, 9).every(color => color === 'y')) {
  throw new Error('Example 2 Sune stage does not orient the full U face');
}
example2State = simSb.runMoveList(example2State, example2Moves.slice(13));
if (!example2State.every((color, index) => color === SOLVED[index])) {
  throw new Error('Example 2 PLL stage does not finish the cube');
}

const pllCornerMoves = "U R' F R' B2 R F' R' B2 R2 U'".split(' ');
const pllCornerStart = simSb.runMoveList([...SOLVED], invertMoveList(pllCornerMoves));
if (simSb.validateCubeState(pllCornerStart) !== null ||
  !pllCornerStart.slice(0, 9).every(color => color === 'y') ||
  !ALL_EDGE_SLOTS.every(slot => slot.every(index => pllCornerStart[index] === SOLVED[index]))) {
  throw new Error('Section 8.1 illustration must be a full-color PLL state with oriented corners and solved edges');
}
const fixedTopCorners = ALL_CORNER_SLOTS.slice(0, 4)
  .filter(slot => slot.every(index => pllCornerStart[index] === SOLVED[index])).length;
if (!ALL_CORNER_SLOTS[0].every(index => pllCornerStart[index] === SOLVED[index]) || fixedTopCorners !== 1) {
  throw new Error('Section 8.1 must show exactly one correctly positioned corner at UFR');
}
if (!simSb.runMoveList(pllCornerStart, pllCornerMoves).every((color, index) => color === SOLVED[index])) {
  throw new Error('Section 8.1 corner permutation does not match its illustration');
}

for (const [preset, moves] of [
  ['curr-pll-h', 'M2 U M2 U2 M2 U M2'],
  ['curr-pll-z', "M2 U M2 U M' U2 M2 U2 M'"],
  ['curr-roux-lse', "M' U M U'"]
]) {
  const button = currHtml.match(new RegExp(`data-preset="${preset}" data-moves="([^"]+)"`));
  if (!button || button[1].replace(/,/g, ' ') !== moves) throw new Error(`Missing or mismatched demo moves for ${preset}`);
  const sequence = moves.split(/\s+/);
  const start = simSb.runMoveList([...SOLVED], invertMoveList(sequence));
  if (simSb.validateCubeState(start) !== null ||
    !simSb.runMoveList(start, sequence).every((color, index) => color === SOLVED[index])) {
    throw new Error(`${preset} does not animate a valid full-color cube back to solved`);
  }
}

const originalGetElementById = simSb.document.getElementById;
const originalCreateElement = simSb.document.createElement;
const formulaInput = { value: 'R U' };
simSb.document.getElementById = id =>
  id === 'solver-scramble-input' ? formulaInput : originalGetElementById(id);
simSb.document.createElement = () => dummyEl();
vm.runInContext('solverFlatMoves = []; ensureInputFormulaPlan();', simSb);
const formulaPlanForward = vm.runInContext(`({
  initial: solverInitialState.slice(),
  current: solverCurrentState.slice(),
  planStart: solverPlanStartState.slice(),
  moves: solverFlatMoves.map(item => item.move),
  cursor: solverCursor,
  stageId: solverFlatMoves[0]?.stageId
})`, simSb);
const formulaResult = simSb.runMoveList([...SOLVED], ['R', 'U']);
if (!formulaPlanForward.initial.every((color, index) => color === formulaResult[index]) ||
  !formulaPlanForward.current.every((color, index) => color === SOLVED[index]) ||
  !formulaPlanForward.planStart.every((color, index) => color === SOLVED[index]) ||
  formulaPlanForward.moves.join(',') !== 'R,U' || formulaPlanForward.cursor !== 0 ||
  formulaPlanForward.stageId !== 'input-formula') {
  throw new Error('Playback without solver steps must create a forward plan from the entered formula');
}
vm.runInContext('solverFlatMoves = []; ensureInputFormulaPlan(true);', simSb);
const formulaPlanBackward = vm.runInContext(`({
  current: solverCurrentState.slice(),
  cursor: solverCursor,
  total: solverFlatMoves.length
})`, simSb);
if (!formulaPlanBackward.current.every((color, index) => color === formulaResult[index]) ||
  formulaPlanBackward.cursor !== formulaPlanBackward.total || formulaPlanBackward.total !== 2) {
  throw new Error('Previous-step fallback must position at the end of the entered formula sequence');
}
simSb.document.getElementById = originalGetElementById;
simSb.document.createElement = originalCreateElement;

// Validate solvability invariants (twisted corner, flipped edge, swapped 2 edges/corners)
{
  const twisted = [...SOLVED];
  twisted[8] = 'r'; twisted[9] = 'y'; twisted[20] = 'g';
  if (!simSb.validateCubeState(twisted)) {
    throw new Error('validateCubeState must reject a single twisted corner');
  }
  const flipped = [...SOLVED];
  flipped[7] = 'r'; flipped[19] = 'y';
  if (!simSb.validateCubeState(flipped)) {
    throw new Error('validateCubeState must reject a single flipped edge');
  }
  const swappedEdges = [...SOLVED];
  [swappedEdges[7], swappedEdges[5]] = [swappedEdges[5], swappedEdges[7]];
  [swappedEdges[19], swappedEdges[10]] = [swappedEdges[10], swappedEdges[19]];
  if (!simSb.validateCubeState(swappedEdges)) {
    throw new Error('validateCubeState must reject odd edge permutation parity');
  }
  const swappedCorners = [...SOLVED];
  [swappedCorners[8], swappedCorners[6]] = [swappedCorners[6], swappedCorners[8]];
  [swappedCorners[9], swappedCorners[18]] = [swappedCorners[18], swappedCorners[9]];
  [swappedCorners[20], swappedCorners[38]] = [swappedCorners[38], swappedCorners[20]];
  if (!simSb.validateCubeState(swappedCorners)) {
    throw new Error('validateCubeState must reject odd corner permutation parity');
  }
}

// Validate RUBIK_ALG_DATA: OLL/OCLL/EOLL preserve F2L, PLL_21 has 21 unique cases preserving F2L + U yellow
{
  const algDb = simSb.window.RUBIK_ALG_DATA || vm.runInContext('window.RUBIK_ALG_DATA || globalThis.RUBIK_ALG_DATA', simSb);
  const f2lIndexes = [
    12, 13, 14, 15, 16, 17,
    21, 22, 23, 24, 25, 26,
    27, 28, 29, 30, 31, 32, 33, 34, 35,
    39, 40, 41, 42, 43, 44,
    48, 49, 50, 51, 52, 53
  ];
  const checkF2L = (label, alg) => {
    const end = simSb.runMoveList([...SOLVED], alg);
    if (f2lIndexes.some(i => end[i] !== SOLVED[i])) {
      throw new Error(`Algorithm ${label} broke F2L`);
    }
  };
  algDb.OCLL_7.forEach(item => checkF2L(item.id, item.alg));
  algDb.OLL_COMMON.forEach(item => checkF2L(item.id, item.alg));
  Object.entries(algDb.EOLL_CROSS).forEach(([k, alg]) => checkF2L(`EOLL:${k}`, alg));
  const canonSet = new Set();
  algDb.PLL_21.forEach(item => {
    checkF2L(`PLL:${item.id}`, item.alg);
    const end = simSb.runMoveList([...SOLVED], item.alg);
    if (![0, 1, 2, 3, 4, 5, 6, 7, 8].every(i => end[i] === 'y')) {
      throw new Error(`PLL ${item.id} did not preserve top yellow face`);
    }
    const variants = [];
    for (let pre = 0; pre < 4; pre++) {
      let s = simSb.runMoveList([...SOLVED], Array(pre).fill('U').concat(item.alg));
      for (let post = 0; post < 4; post++) {
        variants.push(s.join(''));
        s = simSb.stepMove(s, 'U');
      }
    }
    canonSet.add(variants.sort()[0]);
  });
  if (canonSet.size !== 21) {
    throw new Error(`PLL_21 must contain 21 unique cases up to AUF (got ${canonSet.size})`);
  }
}

// Validate all data-moves / data-scramble tokens across HTML files (no typos, no adjacent same-face redundancy)
{
  const validMoveTokens = new Set([
    'U', "U'", 'U2', 'D', "D'", 'D2', 'R', "R'", 'R2',
    'L', "L'", 'L2', 'F', "F'", 'F2', 'B', "B'", 'B2',
    'M', "M'", 'M2'
  ]);
  for (const rel of ['curriculum.html', 'guide.html']) {
    const html = fs.readFileSync(path.join(base, rel), 'utf8');
    const re = /data-(moves|scramble)="([^"]*)"/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      const tokens = m[2].split(/[\s,]+/).filter(Boolean);
      for (const tok of tokens) {
        if (!validMoveTokens.has(tok)) {
          throw new Error(`Invalid move token "${tok}" in ${rel} data-${m[1]}="${m[2]}"`);
        }
      }
      // Allow deliberate stage boundary in curr-example-2 (Sune ends with R', Ua-perm starts with R)
      if (m[2] === "F,U,R,U',R',F',R,U,R',U,R,U2,R',R,U',R,U,R,U,R,U',R',U',R2") continue;
      for (let i = 1; i < tokens.length; i++) {
        if (tokens[i][0] === tokens[i - 1][0]) {
          throw new Error(`Redundant adjacent move (${tokens[i - 1]} ${tokens[i]}) in ${rel} data-${m[1]}="${m[2]}"`);
        }
      }
    }
  }
}

// Verify ZZ, Petrus & Roux solvers end-to-end across 15 random scrambles + STAGE_NOTES coverage
{
  const newSolvers = [
    ['zz', 'solveCubeZZ'],
    ['petrus', 'solveCubePetrus'],
    ['roux', 'solveCubeRoux']
  ];
  const simHtmlNow = fs.readFileSync(path.join(base, 'sim3d/rubik_3d_simulator_solver.html'), 'utf8');
  for (const [key] of newSolvers) {
    if (!simHtmlNow.includes(`value="${key}"`)) {
      throw new Error(`Missing dropdown option for solver "${key}"`);
    }
    if (!vm.runInContext(`Boolean(METHOD_DESCRIPTIONS['${key}'] && METHOD_DETAILS['${key}'])`, simSb)) {
      throw new Error(`Missing METHOD_DESCRIPTIONS or METHOD_DETAILS for "${key}"`);
    }
  }
  const faces6 = ['U', 'D', 'R', 'L', 'F', 'B'];
  const mods3 = ['', "'", '2'];
  let seedX = 987654321;
  const rngNext = () => { seedX = (Math.imul(1664525, seedX) + 1013904223) >>> 0; return seedX / 4294967296; };
  for (const [key, fnName] of newSolvers) {
    // Solved state check
    const solvedRes = vm.runInContext(`${fnName}([...SOLVED])`, simSb);
    if (!solvedRes || !solvedRes.every(st => st.moves.length === 0)) {
      throw new Error(`${fnName} must return empty move stages on SOLVED state`);
    }
    for (let i = 0; i < 15; i++) {
      let scr = [];
      let prev = '';
      for (let k = 0; k < 20; k++) {
        let f;
        do { f = faces6[Math.floor(rngNext() * 6)]; } while (f === prev);
        prev = f;
        scr.push(f + mods3[Math.floor(rngNext() * 3)]);
      }
      const startSt = simSb.runMoveList([...SOLVED], scr);
      simSb.__testStart = startSt;
      const stages = vm.runInContext(`${fnName}(__testStart)`, simSb);
      if (!stages || !stages.length) {
        throw new Error(`${fnName} failed on scramble ${i}: ${scr.join(' ')}`);
      }
      for (const st of stages) {
        if (!vm.runInContext(`Boolean(STAGE_NOTES['${st.id}'])`, simSb)) {
          throw new Error(`Missing STAGE_NOTES for "${st.id}" (${key})`);
        }
      }
      const allMoves = stages.flatMap(st => st.moves);
      const endSt = simSb.runMoveList(startSt, allMoves);
      if (!endSt.every((c, idx) => c === SOLVED[idx])) {
        throw new Error(`${fnName} produced wrong solution on scramble ${i}: ${scr.join(' ')}`);
      }
    }
  }
}

if (!sim3dAppSource.includes("applySolverScramble(scram, false);")) {
  throw new Error('Random scramble button must jump directly to final scrambled state without auto-animating');
}
console.log('VERIFY_ALL_PASSED', {
  htmlPages: htmlFiles.length,
  jsModules: jsRelPaths.length,
  svgRendered: svgIdsRendered.size,
  demosVerified: demos.length,
  simulatorAlgorithms: simulatorAlgorithms.length,
  randomScramblesPerSolver: 15
});
