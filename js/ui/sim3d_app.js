// 3D Simulator, 2D Net & Step-by-Step Playback UI Controller

function parseHighlightIndexes(value) {
  return (value || '')
    .split(',')
    .map(index => index.trim())
    .filter(index => index !== '')
    .map(Number)
    .filter(index => Number.isInteger(index) && index >= 0 && index < 54);
}

 function renderNet(containerEl, arr) {
  const faces = [
    { cls: 'face-u', offset: 0, label: 'U' }, { cls: 'face-l', offset: 36, label: 'L' },
    { cls: 'face-f', offset: 18, label: 'F' }, { cls: 'face-r', offset: 9, label: 'R' },
    { cls: 'face-b', offset: 45, label: 'B' }, { cls: 'face-d', offset: 27, label: 'D' }
  ];
  const net = document.createElement('div');
  net.className = 'cube-net';
  faces.forEach(f => {
    const faceDiv = document.createElement('div');
    faceDiv.className = `face ${f.cls}`;
    for (let i = 0; i < 9; i++) {
      const sticker = document.createElement('div');
      sticker.className = `sticker ${arr[f.offset + i]}`;
      if (i === 4) sticker.textContent = f.label;
      faceDiv.appendChild(sticker);
    }
    net.appendChild(faceDiv);
  });
  containerEl.innerHTML = '';
  containerEl.appendChild(net);
}
 // --- 3D Interactive Cube + Smooth Step-by-Step Queue ---
const MOVE_DEF = {
  'U': { axis: 'y', layer: -1, angle: -90 },
  "U'": { axis: 'y', layer: -1, angle: 90 },
  'U2': { axis: 'y', layer: -1, angle: -180 },
  'D': { axis: 'y', layer: 1, angle: 90 },
  "D'": { axis: 'y', layer: 1, angle: -90 },
  'D2': { axis: 'y', layer: 1, angle: 180 },
  'R': { axis: 'x', layer: 1, angle: 90 },
  "R'": { axis: 'x', layer: 1, angle: -90 },
  'R2': { axis: 'x', layer: 1, angle: 180 },
  'L': { axis: 'x', layer: -1, angle: -90 },
  "L'": { axis: 'x', layer: -1, angle: 90 },
  'L2': { axis: 'x', layer: -1, angle: -180 },
  'F': { axis: 'z', layer: 1, angle: 90 },
  "F'": { axis: 'z', layer: 1, angle: -90 },
  'F2': { axis: 'z', layer: 1, angle: 180 },
  'B': { axis: 'z', layer: -1, angle: -90 },
  "B'": { axis: 'z', layer: -1, angle: 90 },
  'B2': { axis: 'z', layer: -1, angle: -180 },
  'M': { axis: 'x', layer: 0, angle: -90 },
  "M'": { axis: 'x', layer: 0, angle: 90 },
  'M2': { axis: 'x', layer: 0, angle: -180 }
};
 const CUBIE_SPACING = 52;
const FACE_TRANSFORMS = {
  u: 'rotateX(90deg) translateZ(25px)',
  d: 'rotateX(-90deg) translateZ(25px)',
  f: 'rotateY(0deg) translateZ(25px)',
  b: 'rotateY(180deg) translateZ(25px)',
  r: 'rotateY(90deg) translateZ(25px)',
  l: 'rotateY(-90deg) translateZ(25px)'
};
 let cubies = [];
let moveQueue = [];
let isAnimating = false;
let animFrameId = null;
const SPEED_LEVEL_MS = [1200, 1020, 880, 750, 620, 500, 390, 300, 220, 150];
const DEFAULT_SPEED_LEVEL = 3;
function speedMsFromLevel(level) {
  const clamped = Math.max(1, Math.min(SPEED_LEVEL_MS.length, Math.round(Number(level) || DEFAULT_SPEED_LEVEL)));
  return SPEED_LEVEL_MS[clamped - 1];
}
let moveDurationMs = speedMsFromLevel(DEFAULT_SPEED_LEVEL);
let viewRotX = -26;
let viewRotY = -36;
 const pivotEl = document.getElementById('cube3d-pivot');
const sceneEl = document.getElementById('cube3d-scene');
 function updatePivotTransform() {
  pivotEl.style.transform = `rotateX(${viewRotX}deg) rotateY(${viewRotY}deg)`;
}
 function applyCubieTransform(c) {
  const tx = c.x * CUBIE_SPACING;
  const ty = c.y * CUBIE_SPACING;
  const tz = c.z * CUBIE_SPACING;
  c.el.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) ${c.mat.toString()}`;
}
 function build3DCube() {
  pivotEl.innerHTML = '';
  cubies = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const el = document.createElement('div');
        el.className = 'cubie';
        const faces = [
          { key: 'u', show: y === -1, col: 'y', label: x === 0 && z === 0 ? 'U' : '' },
          { key: 'd', show: y === 1, col: 'w', label: x === 0 && z === 0 ? 'D' : '' },
          { key: 'f', show: z === 1, col: 'r', label: x === 0 && y === 0 ? 'F' : '' },
          { key: 'b', show: z === -1, col: 'o', label: x === 0 && y === 0 ? 'B' : '' },
          { key: 'r', show: x === 1, col: 'g', label: y === 0 && z === 0 ? 'R' : '' },
          { key: 'l', show: x === -1, col: 'b', label: y === 0 && z === 0 ? 'L' : '' }
        ];
        faces.forEach(f => {
          const faceEl = document.createElement('div');
          faceEl.className = 'cubie-face' + (f.show ? ` sticker-${f.col}` : '');
          faceEl.style.transform = FACE_TRANSFORMS[f.key];
          if (f.label) faceEl.textContent = f.label;
          el.appendChild(faceEl);
        });
        const cubie = { x, y, z, mat: new DOMMatrix(), el };
        applyCubieTransform(cubie);
        pivotEl.appendChild(el);
        cubies.push(cubie);
      }
    }
  }
  updatePivotTransform();
}
 function rotateCubieGridAndMatrix(c, axis, angle) {
  const sign = angle > 0 ? 1 : -1;
  const turns = Math.max(1, Math.round(Math.abs(angle) / 90));
  for (let t = 0; t < turns; t++) {
    const { x, y, z } = c;
    if (axis === 'x') {
      c.y = sign > 0 ? -z : z;
      c.z = sign > 0 ? y : -y;
    } else if (axis === 'y') {
      c.x = sign > 0 ? z : -z;
      c.z = sign > 0 ? -x : x;
    } else {
      c.x = sign > 0 ? -y : y;
      c.y = sign > 0 ? x : -x;
    }
  }
  if (axis === 'x') c.mat = new DOMMatrix().rotate(angle, 0, 0).multiply(c.mat);
  else if (axis === 'y') c.mat = new DOMMatrix().rotate(0, angle, 0).multiply(c.mat);
  else c.mat = new DOMMatrix().rotate(0, 0, angle).multiply(c.mat);
  applyCubieTransform(c);
}
 function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
 function getLayerCubies(cubieList, def) {
   return cubieList.filter(c =>
     c[def.axis] === def.layer && (!def.edgesOnly || (c.y !== 0 && c.z !== 0))
   );
 }
 function animateCubieLayer(pivot, layerCubies, axis, angle, duration, onComplete, setFrameId) {
   const turnLayer = document.createElement('div');
   turnLayer.className = 'cube3d-layer';
   pivot.appendChild(turnLayer);
   layerCubies.forEach(c => turnLayer.appendChild(c.el));
   const start = performance.now();
   function frame(now) {
     const progress = Math.min(1, (now - start) / duration);
     const curAngle = angle * easeInOutCubic(progress);
     const rotFn = axis === 'x' ? 'rotateX' : axis === 'y' ? 'rotateY' : 'rotateZ';
     turnLayer.style.transform = `${rotFn}(${curAngle}deg)`;
     if (progress < 1) {
       setFrameId(requestAnimationFrame(frame));
     } else {
       layerCubies.forEach(c => {
         pivot.appendChild(c.el);
         rotateCubieGridAndMatrix(c, axis, angle);
       });
       turnLayer.remove();
       setFrameId(null);
       onComplete();
     }
   }
   setFrameId(requestAnimationFrame(frame));
 }
 function processQueue() {
  if (isAnimating || moveQueue.length === 0) return;
  isAnimating = true;
  const item = moveQueue.shift();
  const def = MOVE_DEF[item.move];
   const layerCubies = getLayerCubies(cubies, def);
   document.getElementById('move-trace').innerHTML =
    `<strong>Đang xoay (${item.move}):</strong> ${MOVE_EXPLANATIONS[item.move]}`;
   const finishMove = () => {
     state = stepMove(state, item.move);
     if (item.isUndo) {
       historyMoves.pop();
     } else {
       historyMoves.push(item.move);
    }
     renderNet(document.getElementById('cube-net'), state);
     document.getElementById('history-display').textContent =
       historyMoves.length ? 'Lịch sử: ' + historyMoves.join(' ') : 'Lịch sử: (chưa xoay)';
     if (item.onDoneTrace) {
       document.getElementById('move-trace').innerHTML = item.onDoneTrace;
     }
     isAnimating = false;
     processQueue();
   };
   animateCubieLayer(
     pivotEl, layerCubies, def.axis, def.angle, moveDurationMs, finishMove,
     frameId => { animFrameId = frameId; }
   );
}
 function enqueueMove(move) {
  moveQueue.push({
    move,
    isUndo: false,
    onDoneTrace: `<strong>Nước vừa xoay (${move}):</strong> ${MOVE_EXPLANATIONS[move]}`
  });
  processQueue();
}
 function runSequence(seq, label, explanation) {
  seq.forEach((m, idx) => {
    moveQueue.push({
      move: m,
      isUndo: false,
      onDoneTrace: idx === seq.length - 1 ? `<strong>${label}:</strong> ${explanation}` : null
    });
  });
  processQueue();
}
 function undoMove() {
  const pendingNetCount = moveQueue.filter(q => !q.isUndo).length - moveQueue.filter(q => q.isUndo).length;
  if (historyMoves.length + pendingNetCount <= 0) return;
  // Find the last logical move accounting for queued items
  const virtualHist = [...historyMoves];
  moveQueue.forEach(q => {
    if (q.isUndo) virtualHist.pop();
    else virtualHist.push(q.move);
  });
  const last = virtualHist[virtualHist.length - 1];
  if (!last) return;
  const inverse = invertMoveList([last])[0];
  moveQueue.push({
    move: inverse,
    isUndo: true,
    onDoneTrace: `<strong>Đã hoàn tác (${last} → ${inverse}):</strong> Đã quay lại trạng thái trước nước <code>${last}</code>.`
  });
  processQueue();
}
 function resetCube() {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  animFrameId = null;
  isAnimating = false;
  moveQueue = [];
  state = [...SOLVED];
  historyMoves = [];
  build3DCube();
  renderNet(document.getElementById('cube-net'), state);
  document.getElementById('history-display').textContent = 'Lịch sử: (đã đặt lại khối giải xong)';
  document.getElementById('move-trace').innerHTML =
    "<strong>Suy luận chuyển động:</strong> Khối ở trạng thái hoàn thiện. Hãy thử xoay <code>R</code> rồi <code>R'</code> để thấy tính hoàn tác.";
}
 // Drag to rotate 3D camera view
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
sceneEl.addEventListener('pointerdown', e => {
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  sceneEl.setPointerCapture(e.pointerId);
});
sceneEl.addEventListener('pointermove', e => {
  if (!isDragging) return;
  const dx = e.clientX - dragStartX;
  const dy = e.clientY - dragStartY;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  viewRotY += dx * 0.55;
  viewRotX = Math.max(-85, Math.min(85, viewRotX - dy * 0.55));
  updatePivotTransform();
});
sceneEl.addEventListener('pointerup', () => { isDragging = false; });
sceneEl.addEventListener('pointercancel', () => { isDragging = false; });
const simSpeedSlider = document.getElementById('sim-speed-slider');
const simSpeedValueEl = document.getElementById('sim-speed-value');
function updateSimSpeedFromSlider() {
  if (!simSpeedSlider) return;
  const level = Math.max(1, Math.min(10, Number(simSpeedSlider.value) || DEFAULT_SPEED_LEVEL));
  simSpeedSlider.value = String(level);
  moveDurationMs = speedMsFromLevel(level);
  if (simSpeedValueEl) simSpeedValueEl.textContent = `${level}/10`;
}
simSpeedSlider?.addEventListener('input', updateSimSpeedFromSlider);
simSpeedSlider?.addEventListener('change', updateSimSpeedFromSlider);
updateSimSpeedFromSlider();
document.getElementById('reset-view-btn')?.addEventListener('click', () => {
  viewRotX = -26;
  viewRotY = -36;
  updatePivotTransform();
});
 const PRESET_SEQUENCES = {
  sexy: {
    moves: ['R', 'U', "R'", "U'"],
    label: "Sexy Move (R U R' U')",
    explanation: "Hoán đổi/xoay góc và cạnh trong vùng giao của <code>R</code> và <code>U</code> mà vẫn giữ nguyên khối dưới-trái. Lặp đủ <strong>6 lần</strong> khối sẽ trở về trạng thái ban đầu!"
  },
  twist: {
    moves: ["R'", "D'", 'R', 'D'],
    label: "Lật góc (R' D' R D)",
    explanation: "Xoay lật góc trên-phải (và tạm xáo trộn 2 tầng dưới). Lặp đủ <strong>2 hoặc 4 lần</strong> góc sẽ lật xong; lặp đủ <strong>6 lần</strong> toàn khối trở về ban đầu."
  }
};

 function buildSimulatorAlgorithmGroups() {
   const algorithms = window.RUBIK_ALG_DATA;
   if (!algorithms) throw new Error('Rubik algorithm data is not loaded.');

   const items = (entries, nameKey = 'name') => entries.map(entry => ({
     name: entry[nameKey],
     moves: [...entry.alg]
   }));
   const eoll = [
     { name: 'EOLL · Dấu chấm', alg: algorithms.EOLL_CROSS.dot },
     { name: 'EOLL · Chữ L', alg: algorithms.EOLL_CROSS.lShape },
     { name: 'EOLL · Đường thẳng', alg: algorithms.EOLL_CROSS.line }
   ];
   const faceNames = ['U', 'R', 'F', 'D', 'L', 'B'];
   const faceAtSticker = index => faceNames[Math.floor(index / 9)];
   const cornerInserts = algorithms.LBL_CORNER_INSERTS.flatMap(corner =>
     Object.entries(corner.insertByWhitePos).map(([whitePosition, moves]) => ({
       name: `LBL góc ${corner.name} · trắng tại ${faceAtSticker(corner.uIdx[Number(whitePosition)])}`,
       moves: [...moves]
     }))
   );

   return [
     {
       title: 'Công thức cơ bản & tầng giữa',
       algorithms: [
         { name: 'Sexy Move', moves: ['R', 'U', "R'", "U'"] },
         { name: "Lật góc LBL · CW (R' D' R D)", moves: ["R'", "D'", 'R', 'D'] },
         { name: "Lật góc LBL · CCW (D' R' D R)", moves: ["D'", "R'", 'D', 'R'] },
         { name: 'Chèn cạnh tầng giữa sang phải', moves: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'] },
         { name: 'Chèn cạnh tầng giữa sang trái', moves: ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"] },
         { name: 'Đảo chiều cạnh kẹt FR (Middle Flipped)', moves: ['R', 'U2', "R'", 'U', 'R', 'U2', "R'", 'U', "F'", "U'", 'F'] },
         { name: 'LBL · Sune chỉnh tâm 4 cạnh', moves: ['R', 'U', "R'", 'U', 'R', 'U2', "R'", 'U'] },
         { name: 'LBL · Niklas đổi chỗ 3 góc', moves: ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'] }
       ]
     },
     {
       title: 'LBL · Chèn góc tầng 1',
       algorithms: cornerInserts
     },
     {
       title: 'F2L & Keyhole cơ bản',
       algorithms: [
         { name: 'F2L · Chèn cặp phải (R U R\')', moves: ['R', 'U', "R'"] },
         { name: "F2L · Chèn cặp phải (U R U' R')", moves: ['U', 'R', "U'", "R'"] },
         { name: "F2L · Chèn cặp trái (F' U' F)", moves: ["F'", "U'", 'F'] },
         { name: 'Keyhole · Chèn cạnh khe FL qua DFR', moves: ["D'", "L'", "U'", 'L', 'D'] },
         { name: 'Keyhole · Chèn cạnh khe BL qua DFR', moves: ['D2', "B'", "U'", 'B', 'D2'] }
       ]
     },
     {
       title: 'EOLL · Tạo dấu thập vàng',
       algorithms: eoll.map(item => ({ name: item.name, moves: [...item.alg] }))
     },
     {
       title: 'OLL · Bộ 21 công thức có sẵn',
       algorithms: items([...algorithms.OCLL_7, ...algorithms.OLL_COMMON])
     },
     {
       title: 'PLL · Đầy đủ 21 hoán vị',
       algorithms: items(algorithms.PLL_21, 'id')
     },
     {
       title: 'M-slice · H/Z/U-perm và Roux',
       algorithms: [
         { name: 'H-perm · M-slice', moves: ['M2', 'U', 'M2', 'U2', 'M2', 'U', 'M2'] },
         { name: 'Z-perm · M-slice', moves: ['M2', 'U', 'M2', 'U', "M'", 'U2', 'M2', 'U2', "M'"] },
         { name: 'Ua-perm · M-slice', moves: ['M2', 'U', 'M', 'U2', "M'", 'U', 'M2'] },
         { name: 'Ub-perm · M-slice', moves: ['M2', "U'", 'M', 'U2', "M'", "U'", 'M2'] },
         { name: 'Roux LSE · EO 4 cạnh (M/U)', moves: ["M'", 'U2', 'M', 'U2', "M'", 'U', "M'"] },
         { name: 'Roux LSE · 3-cycle cạnh U/M', moves: ["M'", 'U2', 'M', 'U2'] },
         {
           name: 'Roux · Chuỗi thao tác M/U minh họa',
           moves: ["M'", 'U', 'M', "U'"],
           note: 'Chuỗi minh họa thao tác M/U, không phải công thức LSE tổng quát.'
         }
       ]
     },
     {
       title: 'Corners-First, Petrus & ZZ',
       algorithms: [
         { name: 'Corners-First · Hoán vị cạnh giữ 8 góc', moves: ['R2', 'U2', 'R2', 'U2', 'R2', 'U2'] },
         { name: 'Petrus / ZZ · Trigger lật cạnh (EO)', moves: ['F', 'U', "F'"] }
       ]
     }
   ];
 }

 const SIMULATOR_ALGORITHM_GROUPS = buildSimulatorAlgorithmGroups();

 function renderSimulatorAlgorithmLibrary(containerId, actionLabel, onPlay) {
   const container = document.getElementById(containerId);
   if (!container) throw new Error(`Simulator algorithm library container is missing: ${containerId}`);

   SIMULATOR_ALGORITHM_GROUPS.forEach(group => {
     const section = document.createElement('details');
     section.className = 'algorithm-group';
     const summary = document.createElement('summary');
     summary.textContent = `${group.title} (${group.algorithms.length})`;
     section.appendChild(summary);

     const list = document.createElement('div');
     list.className = 'algorithm-list';
     group.algorithms.forEach(algorithm => {
       const card = document.createElement('article');
       card.className = 'algorithm-card';
       const title = document.createElement('strong');
       title.textContent = algorithm.name;
       const formula = document.createElement('code');
       formula.textContent = algorithm.moves.join(' ');
       card.append(title, formula);
       if (algorithm.note) {
         const note = document.createElement('small');
         note.textContent = algorithm.note;
         card.appendChild(note);
       }

       const play = document.createElement('button');
       play.type = 'button';
       play.className = 'move-btn secondary';
       play.textContent = actionLabel;
       play.setAttribute('aria-label', `${actionLabel}: ${algorithm.name}`);
       play.addEventListener('click', () => onPlay(algorithm));
       card.appendChild(play);
       list.appendChild(card);
     });
     section.appendChild(list);
     container.appendChild(section);
   });
 }

 renderSimulatorAlgorithmLibrary(
   'sim-algorithm-library',
   '▶ Phát công thức',
   algorithm => runSequence(algorithm.moves, algorithm.name, `Đã phát ${algorithm.moves.length} nước xoay.`)
 );
 renderSimulatorAlgorithmLibrary(
   'solver-algorithm-library',
   '▶ Tạo demo',
   algorithm => {
     const startState = runMoveList([...SOLVED], invertMoveList(algorithm.moves));
     renderCustomSolverPlan(startState, algorithm.name, algorithm.moves, Array.from({ length: 54 }, (_, index) => index));
   }
 );

 document.querySelectorAll('.sim-controls [data-move]').forEach(btn => {
  btn.addEventListener('click', () => enqueueMove(btn.dataset.move));
});
document.querySelectorAll('.sim-controls [data-seq]').forEach(btn => {
  const preset = PRESET_SEQUENCES[btn.dataset.seq];
  if (preset) btn.addEventListener('click', () => runSequence(preset.moves, preset.label, preset.explanation));
});
document.querySelector('.sim-controls [data-undo]')?.addEventListener('click', undoMove);
document.querySelector('.sim-controls [data-reset]')?.addEventListener('click', resetCube);
 build3DCube();
renderNet(document.getElementById('cube-net'), state);
 // =========================================================================
// SECTION 6: INTERACTIVE 3D SAMPLE SOLVER (SCRAMBLE OR PAINT -> STEP-BY-STEP)
// =========================================================================
const MOVE_DEF_EXT = {
  ...MOVE_DEF,
};
function stickerIndexAtFace(x, y, z, key) {
  if (key === 'u' && y === -1) return (z + 1) * 3 + (x + 1);
  if (key === 'r' && x === 1) return 9 + (y + 1) * 3 + (1 - z);
  if (key === 'f' && z === 1) return 18 + (y + 1) * 3 + (x + 1);
  if (key === 'd' && y === 1) return 27 + (1 - z) * 3 + (x + 1);
  if (key === 'l' && x === -1) return 36 + (y + 1) * 3 + (z + 1);
  if (key === 'b' && z === -1) return 45 + (y + 1) * 3 + (1 - x);
  return -1;
}
function stickerAtFace(st, x, y, z, key) {
  const index = stickerIndexAtFace(x, y, z, key);
  return index < 0 ? null : st[index];
}
function isSolverDemoMode() {
  return Boolean(document.body?.classList?.contains?.('demo-mode'));
}
function build3DCubeFromState(targetPivot, stickerArr, rotX, rotY) {
  targetPivot.innerHTML = '';
  const list = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const el = document.createElement('div');
        el.className = 'cubie';
        const keys = [
          { key: 'u', label: x === 0 && y === -1 && z === 0 ? 'U' : '' },
          { key: 'd', label: x === 0 && y === 1 && z === 0 ? 'D' : '' },
          { key: 'f', label: x === 0 && y === 0 && z === 1 ? 'F' : '' },
          { key: 'b', label: x === 0 && y === 0 && z === -1 ? 'B' : '' },
          { key: 'r', label: x === 1 && y === 0 && z === 0 ? 'R' : '' },
          { key: 'l', label: x === -1 && y === 0 && z === 0 ? 'L' : '' }
        ];
        keys.forEach(k => {
          const stickerIndex = stickerIndexAtFace(x, y, z, k.key);
          const col = stickerIndex < 0 ? null : stickerArr[stickerIndex];
          const faceEl = document.createElement('div');
          faceEl.className = 'cubie-face' + (col ? ` sticker-${col}` : '');
          faceEl.style.transform = FACE_TRANSFORMS[k.key];
          if (stickerIndex >= 0) {
            faceEl.dataset.stickerIndex = String(stickerIndex);
            if (stickerIndex % 9 !== 4 && !isSolverDemoMode()) faceEl.classList.add('paintable');
          }
          if (k.label) faceEl.textContent = k.label;
          el.appendChild(faceEl);
        });
        const cubie = { x, y, z, mat: new DOMMatrix(), el };
        applyCubieTransform(cubie);
        targetPivot.appendChild(el);
        list.push(cubie);
      }
    }
  }
  targetPivot.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  return list;
}
 // LBL 7-stage solver

 // Section 6 UI & 3D Playback State
let solverInitialState = [...SOLVED];
let solverCurrentState = [...SOLVED];
let solverCubies = [];
let solverViewRotX = -26;
let solverViewRotY = -36;
let solverSelectedColor = 'y';
let solverDurationMs = speedMsFromLevel(DEFAULT_SPEED_LEVEL);
let solverStages = [];
let solverFlatMoves = []; // [{ move, stageTitle, stageId, chipEl }]
let solverCursor = 0;
let solverPlanStartState = [...SOLVED];
let solverPlaying = false;
let solverBusy = false;
let solverAnimId = null;
let solverPauseTimer = null;
let solverStopAtCursor = null;
let solverCustomHighlightMask = null;
let solverCustomHighlightIndexes = [];
let solverAutoScrollStage = null;
let solverStageScrollPosition = null;
 const solverPivotEl = document.getElementById('solver3d-pivot');
const solverSceneEl = document.getElementById('solver3d-scene');
const solverNetEl = document.getElementById('solver-paint-net');
const solverStagesEl = document.getElementById('solver-stages');
const solverErrEl = document.getElementById('solver-error-msg');
const solverTraceEl = document.getElementById('solver-step-trace');
const solverStatusEl = document.getElementById('solver-status-pill');
const solverPlayBtn = document.getElementById('solver-play-btn');
function restoreSolverStageScroll() {
  if (solverStageScrollPosition === null) return;
  solverStagesEl.scrollTop = solverStageScrollPosition;
  solverStageScrollPosition = null;
  solverAutoScrollStage = null;
}
function focusSolverStage(stageCard) {
  if (!stageCard || solverAutoScrollStage === stageCard) return;
  restoreSolverStageScroll();
  solverStageScrollPosition = solverStagesEl.scrollTop;
  solverAutoScrollStage = stageCard;
  const stageTop = solverStagesEl.scrollTop +
    stageCard.getBoundingClientRect().top - solverStagesEl.getBoundingClientRect().top;
  solverStagesEl.scrollTo({ top: stageTop, behavior: 'smooth' });
}
 function renderSolverPaintNet() {
  const faces = [
    { cls: 'face-u', offset: 0, label: 'U' }, { cls: 'face-l', offset: 36, label: 'L' },
    { cls: 'face-f', offset: 18, label: 'F' }, { cls: 'face-r', offset: 9, label: 'R' },
    { cls: 'face-b', offset: 45, label: 'B' }, { cls: 'face-d', offset: 27, label: 'D' }
  ];
  const displayState = getSolverDisplayState();
  const net = document.createElement('div');
  net.className = 'cube-net paint-net';
  faces.forEach(f => {
    const faceDiv = document.createElement('div');
    faceDiv.className = `face ${f.cls}`;
    for (let i = 0; i < 9; i++) {
      const idx = f.offset + i;
      const sticker = document.createElement('div');
      sticker.className = `sticker ${displayState[idx]}` + (i === 4 ? ' center-fixed' : '');
      if (i === 4) sticker.textContent = f.label;
      else {
        sticker.addEventListener('click', () => paintSolverSticker(idx));
      }
      faceDiv.appendChild(sticker);
    }
    net.appendChild(faceDiv);
  });
  solverNetEl.innerHTML = '';
  solverNetEl.appendChild(net);
}
function paintSolverSticker(index) {
  if (isSolverDemoMode()) return;
  if (!Number.isInteger(index) || index < 0 || index >= 54 || index % 9 === 4) return;
  stopSolverPlayback();
  solverInitialState[index] = solverSelectedColor;
  solverCurrentState = [...solverInitialState];
  clearSolverPlan();
  renderSolverPaintNet();
  solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
}
 function clearSolverPlan() {
  stopSolverPlayback(true);
  solverStages = [];
  solverFlatMoves = [];
  solverCursor = 0;
   solverCustomHighlightMask = null;
   solverCustomHighlightIndexes = [];
  solverStagesEl.innerHTML = '';
  solverErrEl.style.display = 'none';
  solverStatusEl.textContent = 'Đã cập nhật mẫu — bấm Giải để tạo bước';
  solverTraceEl.innerHTML = '<strong>Hướng dẫn:</strong> Bấm <strong>★ Giải</strong> để xem lời giải từng bước.';
  document.getElementById('solver-prev-step').disabled = false;
  document.getElementById('solver-next-step').disabled = false;
}
 function getSolverDisplayState() {
   if (!solverCustomHighlightMask) return [...solverCurrentState];
   return solverCurrentState.map((color, idx) => solverCustomHighlightMask[idx] === 'h' ? color : 'n');
 }
 function renderCustomSolverPlan(initialState, title, moves, highlightIndexes) {
   stopSolverPlayback(true);
   solverInitialState = [...initialState];
   solverCurrentState = [...initialState];
   solverPlanStartState = [...initialState];
   solverCustomHighlightIndexes = [...highlightIndexes];
   solverCustomHighlightMask = highlightIndexes && highlightIndexes.length
     ? Array.from({ length: 54 }, (_, idx) => highlightIndexes.includes(idx) ? 'h' : 'n')
     : null;
   solverStages = [{ id: 'custom', title, moves }];
   solverFlatMoves = [];
   solverCursor = 0;
   solverStagesEl.innerHTML = '';
   renderSolverPaintNet();
   solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);

   const card = document.createElement('div');
   card.className = 'stage-card';
   const titleEl = document.createElement('div');
   titleEl.className = 'stage-card-title';
   titleEl.innerHTML = `<span>${title}</span><span style="font-size:12px;color:var(--muted);">${moves.length} bước</span>`;
   card.appendChild(titleEl);
   const chipsWrap = document.createElement('div');
   chipsWrap.className = 'move-chips';
   moves.forEach(move => {
     const chip = document.createElement('span');
     chip.className = 'move-chip';
     chip.textContent = move;
     chipsWrap.appendChild(chip);
     solverFlatMoves.push({ move, stageTitle: title, stageId: 'custom', chipEl: chip, stageCard: card });
   });
   card.appendChild(chipsWrap);
   solverStagesEl.appendChild(card);
   updateSolverHighlights();
   solverErrEl.style.display = 'none';
   solverStatusEl.textContent = `Bước 0 / ${moves.length}`;
 }
 function stopSolverPlayback(restoreStagePosition = false) {
  if (restoreStagePosition) restoreSolverStageScroll();
  solverPlaying = false;
  solverStopAtCursor = null;
  if (solverPauseTimer) {
    clearTimeout(solverPauseTimer);
    solverPauseTimer = null;
  }
  solverPlayBtn.textContent = '▶';
  const wasBusy = solverAnimId !== null;
  if (solverAnimId) {
    cancelAnimationFrame(solverAnimId);
    solverAnimId = null;
  }
  solverBusy = false;
  if (wasBusy) {
    solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
  }
}
 function updateSolverHighlights() {
  solverFlatMoves.forEach((item, idx) => {
    item.chipEl.classList.remove('done', 'current');
    if (idx < solverCursor) item.chipEl.classList.add('done');
    else if (idx === solverCursor) item.chipEl.classList.add('current');
  });
  const stageCards = solverStagesEl.querySelectorAll('.stage-card');
  stageCards.forEach(card => card.classList.remove('active-stage'));
  if (solverCursor < solverFlatMoves.length) {
    const cur = solverFlatMoves[solverCursor];
    cur.stageCard.classList.add('active-stage');
  }
  const lastMoveIsInputFormula =
    solverFlatMoves[solverFlatMoves.length - 1]?.stageId === 'input-formula';
  const completedStatus = lastMoveIsInputFormula ? 'Đã phát xong công thức' : 'Khối đã giải xong!';
  solverStatusEl.textContent = solverCursor >= solverFlatMoves.length
    ? completedStatus
    : `Bước ${solverCursor} / ${solverFlatMoves.length}`;
  const prevBtn = document.getElementById('solver-prev-step');
  const nextBtn = document.getElementById('solver-next-step');
  const toStartBtn = document.getElementById('solver-to-start');
  const noDemoMoves = isSolverDemoMode() && solverFlatMoves.length === 0;
  if (solverPlayBtn) solverPlayBtn.disabled = noDemoMoves;
  if (toStartBtn) toStartBtn.disabled = noDemoMoves;
  if (prevBtn) {
    const prevMove = solverCursor > 0 ? solverFlatMoves[solverCursor - 1].move : '';
    prevBtn.textContent = prevMove ? `◀ ${prevMove}` : '◀';
    prevBtn.disabled = noDemoMoves || solverCursor <= 0;
  }
  if (nextBtn) {
    const nextMove = solverCursor < solverFlatMoves.length ? solverFlatMoves[solverCursor].move : '';
    nextBtn.textContent = nextMove ? `${nextMove} ▶` : '▶';
    nextBtn.disabled = noDemoMoves || solverCursor >= solverFlatMoves.length;
  }
}
 function animateSolverMove(moveStr, isBackward, onFinish) {
  if (solverBusy) return;
  solverBusy = true;
  const actualMove = isBackward
    ? (moveStr.endsWith("'") ? moveStr.slice(0, -1) : moveStr.endsWith('2') ? moveStr : moveStr + "'")
    : moveStr;
  const def = MOVE_DEF_EXT[actualMove];
   const layerCubies = getLayerCubies(solverCubies, def);
   const dur = actualMove.endsWith('2') ? Math.round(solverDurationMs * 1.35) : solverDurationMs;
   const finishMove = () => {
     solverCurrentState = stepMove(solverCurrentState, actualMove);
     if (solverCustomHighlightMask) {
       solverCustomHighlightMask = stepMove(
         solverCustomHighlightMask.map(v => v === 'h' ? 'h' : 'n'),
         actualMove
       );
    }
     renderSolverPaintNet();
     solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
     solverBusy = false;
     solverAnimId = null;
     onFinish();
   };
   animateCubieLayer(
     solverPivotEl, layerCubies, def.axis, def.angle, dur, finishMove,
     frameId => { solverAnimId = frameId; }
   );
}
 function stepForwardSolver() {
  if (solverBusy || solverCursor >= solverFlatMoves.length) {
    stopSolverPlayback(true);
    return;
  }
  const item = solverFlatMoves[solverCursor];
  focusSolverStage(item.stageCard);
  const note = STAGE_NOTES[item.stageId];
  const hintLine = note ? `<br/><span style="color:#cbd5e1; font-size:12.5px;">💡 ${note.idea}</span>` : '';
  solverTraceEl.innerHTML = `<strong>${item.stageTitle}:</strong> Đang xoay <code>${item.move}</code> (bước ${solverCursor + 1}/${solverFlatMoves.length})${hintLine}`;
  animateSolverMove(item.move, false, () => {
    solverCursor++;
    const nextItem = solverFlatMoves[solverCursor];
    if (!nextItem || nextItem.stageId !== item.stageId) restoreSolverStageScroll();
    updateSolverHighlights();
    if (solverStopAtCursor !== null && solverCursor >= solverStopAtCursor) {
      stopSolverPlayback(true);
      solverTraceEl.innerHTML = `<strong>✓ Đã phát lại xong giai đoạn:</strong> ${item.stageTitle}.`;
    } else if (solverCursor >= solverFlatMoves.length) {
      stopSolverPlayback(true);
      solverTraceEl.innerHTML = item.stageId === 'input-formula'
        ? '<strong>Hoàn tất!</strong> Đã phát xong công thức nhập vào.'
        : '<strong>Hoàn tất!</strong> Khối Rubik đã được giải xong hoàn toàn.';
    } else if (solverPlaying) {
      if (nextItem.stageId !== item.stageId) {
        solverTraceEl.innerHTML = `<strong>✓ Hoàn thành ${item.stageTitle}!</strong> Dừng <strong>3 giây</strong> để quan sát trước khi chuyển sang <em>${nextItem.stageTitle}</em>...`;
        solverPauseTimer = setTimeout(() => {
          solverPauseTimer = null;
          if (solverPlaying) stepForwardSolver();
        }, 3000);
      } else {
        stepForwardSolver();
      }
    }
  });
}
 function stepBackwardSolver() {
  if (solverBusy || solverCursor <= 0) return;
  stopSolverPlayback();
  solverCursor--;
  const item = solverFlatMoves[solverCursor];
  focusSolverStage(item.stageCard);
  solverTraceEl.innerHTML = `<strong>Lùi bước (${item.stageTitle}):</strong> Hoàn tác nước <code>${item.move}</code>`;
  animateSolverMove(item.move, true, () => {
    updateSolverHighlights();
  });
}
 function parseScrambleText(text) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const valid = new Set(ALL18_MOVES);
  for (const t of tokens) {
    if (!valid.has(t)) return null;
  }
  return tokens;
}
 function applySolverScramble(tokens, animateFromSolved) {
   const resultState = runMoveList([...SOLVED], tokens);
   stopSolverPlayback(true);
   solverInitialState = resultState;
   solverCurrentState = animateFromSolved ? [...SOLVED] : [...resultState];
   solverPlanStartState = [...solverCurrentState];
   clearSolverPlan();
   renderSolverPaintNet();
   solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
   if (!animateFromSolved || tokens.length === 0) return;
   const animateNext = index => {
     if (index >= tokens.length) {
       solverStatusEl.textContent = `Đã áp dụng ${tokens.length} phép xoay`;
       return;
     }
     solverStatusEl.textContent = `Đang áp dụng ${index + 1}/${tokens.length}`;
     animateSolverMove(tokens[index], false, () => animateNext(index + 1));
   };
   animateNext(0);
 }
 function ensureInputFormulaPlan(startAtEnd = false) {
   if (solverFlatMoves.length > 0) return true;
   if (isSolverDemoMode()) return false;
   const tokens = parseScrambleText(document.getElementById('solver-scramble-input')?.value || '');
   if (!tokens || tokens.length === 0) {
     solverErrEl.textContent = tokens
       ? 'Hãy nhập công thức trước khi phát từng bước.'
       : 'Công thức chứa ký hiệu không hợp lệ. Chỉ dùng: U, D, R, L, F, B (kèm \' hoặc 2).';
     solverErrEl.style.display = 'block';
     return false;
   }
   const resultState = runMoveList([...SOLVED], tokens);
   renderCustomSolverPlan(
     [...SOLVED],
     'Công thức nhập vào',
     tokens,
     Array.from({ length: 54 }, (_, index) => index)
   );
   solverInitialState = resultState;
   solverStages[0].id = 'input-formula';
   solverFlatMoves.forEach(item => { item.stageId = 'input-formula'; });
   if (startAtEnd) {
     solverCursor = solverFlatMoves.length;
     solverCurrentState = [...resultState];
     renderSolverPaintNet();
     solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
     updateSolverHighlights();
   }
   return true;
 }
 // Palette buttons
document.querySelectorAll('.palette-swatch[data-color]').forEach(btn => {
  btn.addEventListener('click', () => {
    solverSelectedColor = btn.dataset.color;
    document.querySelectorAll('.palette-swatch[data-color]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});
 // Scramble controls
document.getElementById('solver-apply-scramble')?.addEventListener('click', () => {
  const tokens = parseScrambleText(document.getElementById('solver-scramble-input').value);
  if (!tokens) {
    solverErrEl.textContent = 'Công thức chứa ký hiệu không hợp lệ. Chỉ dùng: U, D, R, L, F, B (kèm \' hoặc 2).';
    solverErrEl.style.display = 'block';
    return;
  }
  applySolverScramble(tokens, true);
});
 document.getElementById('solver-random-scramble')?.addEventListener('click', () => {
  const scram = [];
  let prev = '';
  for (let i = 0; i < 18; i++) {
    const choices = ALL18_MOVES.filter(m => m[0] !== prev);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    scram.push(pick);
    prev = pick[0];
  }
  document.getElementById('solver-scramble-input').value = scram.join(' ');
  applySolverScramble(scram, false);
  solverStatusEl.textContent = `Đã trộn ${scram.length} nước xoay (bấm Áp Dụng hoặc ▶ để xem từng bước)`;
});
 document.getElementById('solver-reset-solved')?.addEventListener('click', () => {
  stopSolverPlayback(true);
  document.getElementById('solver-scramble-input').value = '';
  solverInitialState = [...SOLVED];
  solverCurrentState = [...SOLVED];
  clearSolverPlan();
  renderSolverPaintNet();
  solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
});

 document.getElementById('solver-method-select')?.addEventListener('change', e => {
  const descEl = document.getElementById('solver-method-desc');
  if (descEl) descEl.innerHTML = METHOD_DESCRIPTIONS[e.target.value] || '';
  const detailBox = document.getElementById('solver-method-detail-box');
  if (detailBox && detailBox.style.display !== 'none') {
    detailBox.innerHTML = METHOD_DETAILS[e.target.value] || '';
  }
  clearSolverPlan();
});
 document.getElementById('solver-method-detail-btn')?.addEventListener('click', () => {
  const detailBox = document.getElementById('solver-method-detail-box');
  const method = document.getElementById('solver-method-select')?.value || 'lbl';
  if (!detailBox) return;
  if (detailBox.style.display === 'none') {
    detailBox.innerHTML = METHOD_DETAILS[method] || '';
    detailBox.style.display = 'block';
  } else {
    detailBox.style.display = 'none';
  }
});
 // Solve button
document.getElementById('solver-solve-btn')?.addEventListener('click', () => {
  stopSolverPlayback(true);
  const method = document.getElementById('solver-method-select')?.value || 'lbl';
  const err = validateCubeState(solverInitialState);
  if (err) {
    solverErrEl.textContent = err;
    solverErrEl.style.display = 'block';
    return;
  }
  const centerAlignmentMoves = getCenterAlignmentMoves(solverInitialState);
  if (!centerAlignmentMoves) {
    solverErrEl.textContent = 'Màu tâm không ở một trong các vị trí có thể đạt được bằng phép xoay M.';
    solverErrEl.style.display = 'block';
    return;
  }
  const alignedState = runMoveList(solverInitialState, centerAlignmentMoves);
  const solveStages = method === 'cfop'
    ? solveCubeCFOP(alignedState)
    : method === 'keyhole'
      ? solveCubeKeyhole(alignedState)
      : method === 'corners'
        ? solveCubeCornersFirst(alignedState)
        : method === 'zz'
          ? solveCubeZZ(alignedState)
          : method === 'petrus'
            ? solveCubePetrus(alignedState)
            : method === 'roux'
              ? solveCubeRoux(alignedState)
              : solveCubeLBL(alignedState);
  if (!solveStages) {
    solverErrEl.textContent = 'Trạng thái khối này không thể giải được (bị lật lẻ 1 cạnh, xoay lẻ 1 góc hoặc đảo 2 mảnh). Hãy kiểm tra lại màu đã tô!';
    solverErrEl.style.display = 'block';
    return;
  }
  const stages = centerAlignmentMoves.length
    ? [{ id: '0', title: '0. Căn chỉnh các tâm', moves: centerAlignmentMoves }, ...solveStages]
    : solveStages;
  solverErrEl.style.display = 'none';
  solverCurrentState = [...solverInitialState];
  solverPlanStartState = [...solverInitialState];
  renderSolverPaintNet();
  solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
   solverStages = stages;
  solverFlatMoves = [];
  solverCursor = 0;
  solverStagesEl.innerHTML = '';
   stages.forEach(st => {
    const startIdx = solverFlatMoves.length;
    const card = document.createElement('div');
    card.className = 'stage-card' + (st.moves.length === 0 ? ' stage-empty' : '');
    const title = document.createElement('div');
    title.className = 'stage-card-title';
     const leftSpan = document.createElement('span');
    leftSpan.textContent = st.title;
    const rightWrap = document.createElement('span');
    rightWrap.style.cssText = 'display:inline-flex; align-items:center; gap:8px;';
    const countSpan = document.createElement('span');
    countSpan.style.cssText = 'font-size:12px; color:var(--muted);';
    countSpan.textContent = `${st.moves.length} bước`;
    rightWrap.appendChild(countSpan);
     if (st.moves.length > 0) {
      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = 'stage-replay-btn';
      replayBtn.textContent = '↻';
      replayBtn.title = 'Phát lại giai đoạn';
      const endIdx = startIdx + st.moves.length;
      replayBtn.addEventListener('click', () => {
        stopSolverPlayback();
        let stAtStart = [...solverPlanStartState];
        if (solverCustomHighlightMask) {
          solverCustomHighlightMask = Array.from({ length: 54 }, (_, idx) =>
            solverCustomHighlightIndexes.includes(idx) ? 'h' : 'n');
        }
        for (let k = 0; k < startIdx; k++) {
          stAtStart = stepMove(stAtStart, solverFlatMoves[k].move);
          if (solverCustomHighlightMask) {
            solverCustomHighlightMask = stepMove(solverCustomHighlightMask, solverFlatMoves[k].move);
          }
        }
        solverCursor = startIdx;
        solverCurrentState = stAtStart;
        renderSolverPaintNet();
        solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
        updateSolverHighlights();
        solverStopAtCursor = endIdx;
        solverPlaying = true;
        solverPlayBtn.textContent = '⏸';
        stepForwardSolver();
      });
      rightWrap.appendChild(replayBtn);
    }
     title.appendChild(leftSpan);
    title.appendChild(rightWrap);
    card.appendChild(title);
     const note = STAGE_NOTES[st.id];
    if (note) {
      const notesDiv = document.createElement('div');
      notesDiv.className = 'stage-notes';
      notesDiv.style.display = 'none';
      notesDiv.innerHTML =
        `<div><strong>Ý tưởng:</strong> ${note.idea}</div>` +
        `<div><strong>Chú ý:</strong> ${note.attention}</div>` +
        `<div><strong>Suy luận:</strong> ${note.reasoning}</div>`;
      const noteToggleBtn = document.createElement('button');
      noteToggleBtn.type = 'button';
      noteToggleBtn.className = 'stage-replay-btn';
      noteToggleBtn.textContent = '💡';
      noteToggleBtn.title = 'Hiện / ẩn chú thích giai đoạn';
      noteToggleBtn.addEventListener('click', () => {
        notesDiv.style.display = notesDiv.style.display === 'none' ? 'block' : 'none';
      });
      rightWrap.insertBefore(noteToggleBtn, rightWrap.firstChild.nextSibling);
      card.appendChild(notesDiv);
    }
     const chipsWrap = document.createElement('div');
    chipsWrap.className = 'move-chips';
    if (st.moves.length === 0) {
      chipsWrap.innerHTML = '<span style="font-size:12.5px; color:#166534; font-weight:600;">✓ Đã đúng sẵn</span>';
    } else {
      st.moves.forEach(mv => {
        const chip = document.createElement('span');
        chip.className = 'move-chip';
        chip.textContent = mv;
        chipsWrap.appendChild(chip);
        solverFlatMoves.push({ move: mv, stageTitle: st.title, stageId: st.id, chipEl: chip, stageCard: card });
      });
    }
    card.appendChild(chipsWrap);
    solverStagesEl.appendChild(card);
  });
   updateSolverHighlights();
  solverTraceEl.innerHTML = solverFlatMoves.length
    ? `<strong>Đã tìm thấy lời giải (${solverFlatMoves.length} bước):</strong> Bấm <strong>▶ Phát</strong> để xem khối 3D tự giải (tự dừng <strong>3s</strong> cuối mỗi giai đoạn), hoặc bấm <strong>↻ Phát lại giai đoạn</strong> bất kỳ.`
    : '<strong>Khối đã ở trạng thái giải xong!</strong>';
});
 // Playback buttons
solverPlayBtn?.addEventListener('click', () => {
  if (!ensureInputFormulaPlan()) return;
  if (solverPlaying) {
    solverPlaying = false;
    solverPlayBtn.textContent = '▶';
  } else {
    if (solverCursor >= solverFlatMoves.length) {
      solverCursor = 0;
      solverCurrentState = [...solverPlanStartState];
      if (solverCustomHighlightMask) {
        solverCustomHighlightMask = Array.from({ length: 54 }, (_, idx) =>
          solverCustomHighlightIndexes.includes(idx) ? 'h' : 'n');
      }
      renderSolverPaintNet();
      solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
      updateSolverHighlights();
    }
    solverPlaying = true;
    solverPlayBtn.textContent = '⏸';
    if (!solverBusy) stepForwardSolver();
  }
});
 document.getElementById('solver-next-step')?.addEventListener('click', () => {
  if (!ensureInputFormulaPlan()) return;
  stopSolverPlayback();
  stepForwardSolver();
});
 document.getElementById('solver-prev-step')?.addEventListener('click', () => {
  if (!ensureInputFormulaPlan(true)) return;
  stepBackwardSolver();
});
 document.getElementById('solver-to-start')?.addEventListener('click', () => {
  if (!ensureInputFormulaPlan()) return;
  stopSolverPlayback(true);
  solverCursor = 0;
  solverCurrentState = [...solverPlanStartState];
  if (solverCustomHighlightMask) {
    solverCustomHighlightMask = Array.from({ length: 54 }, (_, idx) =>
      solverCustomHighlightIndexes.includes(idx) ? 'h' : 'n');
  }
  renderSolverPaintNet();
  solverCubies = build3DCubeFromState(solverPivotEl, getSolverDisplayState(), solverViewRotX, solverViewRotY);
  updateSolverHighlights();
  solverTraceEl.innerHTML = '<strong>Đã quay về trạng thái mẫu ban đầu.</strong> Bấm <strong>▶ Phát</strong> hoặc <strong>Tiến ▶</strong> để xem từng bước.';
});
 // Drag to rotate solver 3D camera
let solverDragging = false;
let solverDragX = 0;
let solverDragY = 0;
let solverPointerStartX = 0;
let solverPointerStartY = 0;
let solverPointerMoved = false;
let solverPaintStickerIndex = null;
solverSceneEl?.addEventListener('pointerdown', e => {
  solverDragging = true;
  solverDragX = e.clientX;
  solverDragY = e.clientY;
  solverPointerStartX = e.clientX;
  solverPointerStartY = e.clientY;
  solverPointerMoved = false;
  const paintFace = !isSolverDemoMode() ? e.target.closest?.('.cubie-face.paintable') : null;
  solverPaintStickerIndex = paintFace ? Number(paintFace.dataset.stickerIndex) : null;
  solverSceneEl.setPointerCapture(e.pointerId);
});
solverSceneEl?.addEventListener('pointermove', e => {
  if (!solverDragging) return;
  if (!solverPointerMoved &&
    Math.hypot(e.clientX - solverPointerStartX, e.clientY - solverPointerStartY) < 4) return;
  solverPointerMoved = true;
  const dx = e.clientX - solverDragX;
  const dy = e.clientY - solverDragY;
  solverDragX = e.clientX;
  solverDragY = e.clientY;
  solverViewRotY += dx * 0.55;
  solverViewRotX = Math.max(-85, Math.min(85, solverViewRotX - dy * 0.55));
  solverPivotEl.style.transform = `rotateX(${solverViewRotX}deg) rotateY(${solverViewRotY}deg)`;
});
solverSceneEl?.addEventListener('pointerup', () => {
  const stickerIndex = !solverPointerMoved ? solverPaintStickerIndex : null;
  solverDragging = false;
  solverPaintStickerIndex = null;
  solverPointerMoved = false;
  if (stickerIndex !== null) paintSolverSticker(stickerIndex);
});
solverSceneEl?.addEventListener('pointercancel', () => {
  solverDragging = false;
  solverPaintStickerIndex = null;
  solverPointerMoved = false;
});
const solverSpeedSlider = document.getElementById('solver-speed-slider');
const solverSpeedValueEl = document.getElementById('solver-speed-value');
function updateSolverSpeedFromSlider() {
  if (!solverSpeedSlider) return;
  const level = Math.max(1, Math.min(10, Number(solverSpeedSlider.value) || DEFAULT_SPEED_LEVEL));
  solverSpeedSlider.value = String(level);
  solverDurationMs = speedMsFromLevel(level);
  if (solverSpeedValueEl) solverSpeedValueEl.textContent = `${level}/10`;
}
solverSpeedSlider?.addEventListener('input', updateSolverSpeedFromSlider);
solverSpeedSlider?.addEventListener('change', updateSolverSpeedFromSlider);
updateSolverSpeedFromSlider();
document.getElementById('solver-reset-view')?.addEventListener('click', () => {
  solverViewRotX = -26;
  solverViewRotY = -36;
  solverPivotEl.style.transform = `rotateX(${solverViewRotX}deg) rotateY(${solverViewRotY}deg)`;
});
 // Mode switch between Free Rotation and 3D Sample Solver
document.querySelectorAll('.mode-btn[data-sim-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.simMode;
    document.querySelectorAll('.mode-btn[data-sim-mode]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const freeEl = document.getElementById('sim-mode-free');
    const solveEl = document.getElementById('sim-mode-solve');
    if (mode === 'solve') {
      if (freeEl) freeEl.style.display = 'none';
      if (solveEl) solveEl.style.display = 'block';
    } else {
      stopSolverPlayback(true);
      if (solveEl) solveEl.style.display = 'none';
      if (freeEl) freeEl.style.display = 'block';
    }
  });
});
 // Initialize the default sample without playing its moves on page load.
const initialScrambleTokens = parseScrambleText(document.getElementById('solver-scramble-input')?.value || '');
if (initialScrambleTokens) applySolverScramble(initialScrambleTokens, false);
 // URL params support for reusable standalone & embedded demos
(function initFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const isEmbed = params.get('embed') === '1';
  const isDemo = params.get('demo') === '1';
  const isFreeOnly = params.get('freeOnly') === '1';
  if (isEmbed) {
    document.body.classList.add('embed-mode');
    document.querySelectorAll('[data-standalone-only]').forEach(el => { el.hidden = true; });
  }
  if (isFreeOnly) {
    const modeSwitch = document.querySelector('.mode-switch');
    const solveEl = document.getElementById('sim-mode-solve');
    if (modeSwitch) modeSwitch.style.display = 'none';
    if (solveEl) solveEl.style.display = 'none';
  }
  if (isDemo) {
    document.body.classList.add('demo-mode');
    solverPivotEl?.querySelectorAll('.cubie-face.paintable').forEach(el => el.classList.remove('paintable'));
    ['.mode-switch', '.diagram-header', '.scramble-row', '.palette-row', '.solver-method-controls', '#solver-method-detail-box', '.method-compare-box']
      .forEach(sel => document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; }));
  }
   const method = params.get('method');
  const methodSel = document.getElementById('solver-method-select');
  if (method && methodSel && ['lbl', 'cfop', 'keyhole', 'corners', 'zz', 'petrus', 'roux'].includes(method)) {
    methodSel.value = method;
    methodSel.dispatchEvent(new Event('change'));
  }
   const scramble = params.get('scramble') || params.get('setup');
  const mode = isFreeOnly ? 'free' : (params.get('mode') || (scramble ? 'solve' : 'free'));
  const modeBtn = document.querySelector('.mode-btn[data-sim-mode="' + mode + '"]');
  if (modeBtn) modeBtn.click();
   const customPreset = params.get('preset');
   const customMoves = (params.get('moves') || '')
     .replace(/,/g, ' ')
     .trim()
     .split(/\s+/)
     .filter(Boolean);
   const validMoves = new Set([...ALL18_MOVES, 'M', "M'", 'M2']);
   if (customPreset) {
      let customState = [...SOLVED];
      const setFaces = (U, R, F, D = Array(9).fill('n'), L = Array(9).fill('n'), B = Array(9).fill('n')) => {
        customState = [...U, ...R, ...F, ...D, ...L, ...B];
      };
      if (customPreset === 'guide-ex1') {
        customState = Array(54).fill('n');
        customState[4] = 'y'; customState[22] = 'r'; customState[13] = 'g';
        customState[24] = 'r'; customState[25] = 'r';
        customState[16] = 'g'; customState[17] = 'g';
        customState[8] = 'w'; customState[20] = 'g'; customState[9] = 'r';
        customState[6] = 'b'; customState[18] = 'o';
      } else if (customPreset === 'guide-ex2') {
        customState = Array(54).fill('n');
        customState[4] = 'y'; customState[22] = 'r'; customState[13] = 'g';
        customState[16] = 'g'; customState[32] = 'w';
        customState[23] = 'w'; customState[12] = 'r';
      } else if (customPreset === 'guide-ex3') {
        customState = [...SOLVED];
        for (let i = 0; i < 9; i++) if (i !== 4) customState[i] = 'n';
        for (let i = 9; i < 12; i++) customState[i] = 'n';
        for (let i = 18; i < 21; i++) customState[i] = 'n';
        for (let i = 36; i < 39; i++) customState[i] = 'n';
        for (let i = 45; i < 48; i++) customState[i] = 'n';
        customState[23] = 'n'; customState[12] = 'n';
        customState[7] = 'g'; customState[19] = 'r';
      } else if (customPreset.startsWith('curr-')) {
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
        if (customPreset === 'curr-cross-misaligned') {
          customState = stepMove([...SOLVED], 'D');
        } else if (customPreset === 'curr-oll-corner-twist') {
          customState = stepMove([...SOLVED], "R'");
        } else if (customPreset === 'curr-cross') {
          customState = [...SOLVED];
        } else if (customPreset === 'curr-corner-right') {
          setFaces(
            ['n','n','n','n','y','n','n','n','g'],
            ['w','n','n','n','g','n','n','g','g'],
            ['n','n','r','n','r','n','r','r','n']
          );
        } else if (customPreset === 'curr-corner-up') {
          setFaces(
            ['n','n','n','n','y','n','n','n','w'],
            ['r','n','n','n','g','n','n','g','g'],
            ['n','n','g','n','r','n','r','r','n']
          );
        } else if (customPreset === 'curr-corner-front') {
          setFaces(
            ['n','n','n','n','y','n','n','n','r'],
            ['g','n','n','n','g','n','n','g','g'],
            ['n','n','w','n','r','n','r','r','n']
          );
        } else if (customPreset === 'curr-middle-right') {
          setFaces(
            ['n','n','n','n','y','n','n','g','n'],
            ['n','n','n','n','g','n','g','g','g'],
            ['n','r','n','n','r','n','r','r','r']
          );
        } else if (customPreset === 'curr-middle-left') {
          setFaces(
            ['n','n','n','n','y','n','n','b','n'],
            ['n','n','n','n','n','n','n','n','n'],
            ['n','r','n','n','r','n','r','r','r'],
            ['n','n','n','n','n','n','n','n','n'],
            ['n','n','n','n','b','n','b','b','b']
          );
        } else if (customPreset === 'curr-middle-flipped') {
          customState = runMoveList([...SOLVED], invertMoveList(customMoves));
        } else if (customPreset === 'curr-oll-dot') {
          customState = makeOllEdgeState([]);
        } else if (customPreset === 'curr-oll-l') {
          customState = makeOllEdgeState([1, 3]);
        } else if (customPreset === 'curr-oll-line') {
          customState = makeOllEdgeState([3, 5]);
        } else if (customPreset === 'curr-oll-cross') {
          customState = makeOllEdgeState([1, 3, 5, 7]);
        } else if (
          customPreset.startsWith('curr-pll-') ||
          customPreset.startsWith('curr-example-') ||
          customPreset.startsWith('curr-alg-') ||
          customPreset === 'curr-roux-lse' ||
          customPreset === 'curr-f2l-pair' ||
          customPreset === 'curr-f2l-slot'
        ) {
          customState = runMoveList([...SOLVED], invertMoveList(customMoves));
        }
      }
      if (customPreset === 'guide-step-1') {
        setFaces(
          ['n','n','n','n','y','n','n','w','n'],
          ['n','n','n','n','g','n','n','n','n'],
          ['n','r','n','n','r','n','n','r','n']
        );
      } else if (customPreset === 'guide-step-1-check') {
        setFaces(
          ['n','n','n','n','y','n','n','n','n'],
          ['n','n','n','n','g','n','n','g','n'],
          ['n','n','n','n','r','n','n','r','n'],
          ['n','w','n','w','w','w','n','w','n']
        );
      } else if (customPreset === 'guide-step-2') {
        setFaces(
          ['n','n','n','n','y','n','n','n','w'],
          ['r','n','n','n','g','n','n','g','g'],
          ['n','n','g','n','r','n','r','r','n']
        );
      } else if (
        customPreset === 'guide-step-2-orient' ||
        customPreset === 'guide-step-2-right' ||
        customPreset === 'guide-step-2-front'
      ) {
        customState = runMoveList([...SOLVED], invertMoveList(customMoves));
      } else if (customPreset === 'guide-step-3-right') {
        setFaces(
          ['n','n','n','n','y','n','n','g','n'],
          ['n','n','n','n','g','g','g','g','g'],
          ['n','r','n','n','r','n','r','r','r']
        );
      } else if (customPreset === 'guide-step-3-left') {
        setFaces(
          ['n','n','n','n','y','n','n','b','n'],
          ['n','n','n','n','n','n','n','n','n'],
          ['n','r','n','n','r','n','r','r','r'],
          ['n','n','n','n','n','n','n','n','n'],
          ['n','n','n','n','b','n','b','b','b']
        );
      } else if (
        customPreset === 'guide-step-4a' ||
        customPreset === 'guide-step-4b1' ||
        customPreset === 'guide-step-4b2' ||
        customPreset === 'guide-step-4c'
      ) {
        customState = runMoveList([...SOLVED], invertMoveList(customMoves));
      }
      if (customMoves.every(move => validMoves.has(move))) {
        const highlightIndexes = parseHighlightIndexes(params.get('highlight'));
        const effectiveHighlights = highlightIndexes.length
          ? highlightIndexes
          : customState.map((color, idx) => color === 'n' ? -1 : idx).filter(idx => idx >= 0);
        renderCustomSolverPlan(customState, params.get('title') || 'Ví dụ minh họa', customMoves, effectiveHighlights);
      }
   }
   if (!customPreset && scramble) {
    const inp = document.getElementById('solver-scramble-input');
    if (inp) inp.value = scramble;
    document.getElementById('solver-apply-scramble')?.click();
    document.getElementById('solver-solve-btn')?.click();
    if (params.get('autoplay') === '1') {
      setTimeout(() => {
        if (!solverPlaying && solverFlatMoves.length > 0) solverPlayBtn?.click();
      }, 250);
    }
  }
  if (isEmbed && window.parent && window.parent !== window) {
    const postHeight = () => {
      const sec = document.getElementById('mo-phong');
      const h = sec
        ? Math.ceil(sec.getBoundingClientRect().bottom + window.scrollY + 8)
        : document.documentElement.scrollHeight;
      window.parent.postMessage({ type: 'rubik-sim3d-height', height: h }, '*');
    };
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(postHeight);
      ro.observe(document.body);
      const sec = document.getElementById('mo-phong');
      if (sec) ro.observe(sec);
    }
    window.addEventListener('load', postHeight);
    setTimeout(postHeight, 80);
    setTimeout(postHeight, 350);
  }
})();

  
