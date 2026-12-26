// Core 3x3 Cube State, Move Execution & Algebraic Simplification

const SOLVED = [
  ...'yyyyyyyyy', ...'ggggggggg', ...'rrrrrrrrr',
  ...'wwwwwwwww', ...'bbbbbbbbb', ...'ooooooooo'
];
let state = [...SOLVED];
let historyMoves = [];
 const MOVE_EXPLANATIONS = {
  'U': 'Xoay mặt Trên (U) 90° cùng chiều kim đồng hồ: dịch chuyển 4 cạnh và 4 góc tầng trên; tâm và tầng 1–2 giữ nguyên.',
  "U'": "Xoay mặt Trên (U') 90° ngược chiều kim đồng hồ: dịch chuyển tầng trên ngược chiều kim đồng hồ; tâm và tầng 1–2 giữ nguyên.",
  'U2': 'Xoay mặt Trên (U) 180°; tâm và tầng 1–2 giữ nguyên.',
  'R': 'Xoay mặt Phải (R) 90° cùng chiều kim đồng hồ: đẩy cột phải của F lên U, U ra sau B, B xuống D, D lên F.',
  "R'": "Xoay mặt Phải (R') 90° ngược chiều kim đồng hồ: đẩy cột phải của F xuống D, D ra sau B, B lên U, U xuống F.",
  'R2': 'Xoay mặt Phải (R) 180°; tâm và các lớp khác giữ nguyên.',
  'F': 'Xoay mặt Trước (F) 90° cùng chiều kim đồng hồ: đẩy hàng đáy của U sang R, R xuống D, D sang L, L lên U.',
  "F'": "Xoay mặt Trước (F') 90° ngược chiều kim đồng hồ: đẩy hàng đáy của U sang L, L xuống D, D sang R, R lên U.",
  'F2': 'Xoay mặt Trước (F) 180°; tâm và các lớp khác giữ nguyên.',
  'L': 'Xoay mặt Trái (L) 90° cùng chiều kim đồng hồ: đẩy cột trái của F xuống D, D ra sau B, B lên U, U xuống F.',
  "L'": "Xoay mặt Trái (L') 90° ngược chiều kim đồng hồ: đẩy cột trái của F lên U, U ra sau B, B xuống D, D lên F.",
  'L2': 'Xoay mặt Trái (L) 180°; tâm và các lớp khác giữ nguyên.',
  'D': 'Xoay mặt Đáy (D) 90° cùng chiều kim đồng hồ (nhìn từ dưới lên): đẩy hàng đáy từ L → F → R → B → L.',
  "D'": "Xoay mặt Đáy (D') 90° ngược chiều kim đồng hồ: đẩy hàng đáy từ R → F → L → B → R.",
  'D2': 'Xoay mặt Đáy (D) 180°; tâm và các lớp khác giữ nguyên.',
  'B': 'Xoay mặt Sau (B) 90° cùng chiều kim đồng hồ (nhìn từ phía sau): đẩy hàng sau của U sang L, L xuống D, D sang R, R lên U.',
  "B'": "Xoay mặt Sau (B') 90° ngược chiều kim đồng hồ: đẩy hàng sau của U sang R, R xuống D, D sang L, L lên U.",
  'B2': 'Xoay mặt Sau (B) 180°; tâm và các lớp khác giữ nguyên.',
  'M': 'Xoay lớp giữa M theo chiều của mặt L; bốn cạnh và bốn tâm trong lát giữa cùng đổi vị trí.',
  "M'": "Xoay lớp giữa M' ngược chiều của mặt L; bốn cạnh và bốn tâm trong lát giữa cùng đổi vị trí.",
  'M2': 'Xoay lớp giữa M 180°; bốn cạnh và bốn tâm trong lát giữa cùng đổi vị trí.'
};
 function cycle(arr, indices) {
  const next = [...arr];
  next[indices[1]] = arr[indices[0]];
  next[indices[2]] = arr[indices[1]];
  next[indices[3]] = arr[indices[2]];
  next[indices[0]] = arr[indices[3]];
  return next;
}
 function rotateFaceCW(arr, offset) {
  let next = cycle(arr, [offset + 0, offset + 2, offset + 8, offset + 6]);
  return cycle(next, [offset + 1, offset + 5, offset + 7, offset + 3]);
}
 function stepMove(arr, move) {
  if (move === 'U') {
    let s = rotateFaceCW(arr, 0);
    const fTop = [s[18], s[19], s[20]];
    for (let i = 0; i < 3; i++) s[18 + i] = s[9 + i];
    for (let i = 0; i < 3; i++) s[9 + i] = s[45 + i];
    for (let i = 0; i < 3; i++) s[45 + i] = s[36 + i];
    for (let i = 0; i < 3; i++) s[36 + i] = fTop[i];
    return s;
  }
  if (move === "U'") return stepMove(stepMove(stepMove(arr, 'U'), 'U'), 'U');
  if (move === 'R') {
    let s = rotateFaceCW(arr, 9);
    const uR = [s[2], s[5], s[8]];
    s[2] = s[20]; s[5] = s[23]; s[8] = s[26];
    s[20] = s[29]; s[23] = s[32]; s[26] = s[35];
    s[29] = s[51]; s[32] = s[48]; s[35] = s[45];
    s[51] = uR[0]; s[48] = uR[1]; s[45] = uR[2];
    return s;
  }
  if (move === "R'") return stepMove(stepMove(stepMove(arr, 'R'), 'R'), 'R');
  if (move === 'D') {
    let s = rotateFaceCW(arr, 27);
    const fBot = [s[24], s[25], s[26]];
    for (let i = 0; i < 3; i++) s[24 + i] = s[42 + i];
    for (let i = 0; i < 3; i++) s[42 + i] = s[51 + i];
    for (let i = 0; i < 3; i++) s[51 + i] = s[15 + i];
    for (let i = 0; i < 3; i++) s[15 + i] = fBot[i];
    return s;
  }
  if (move === "D'") return stepMove(stepMove(stepMove(arr, 'D'), 'D'), 'D');
  if (move === 'F') {
    let s = rotateFaceCW(arr, 18);
    const uB = [s[6], s[7], s[8]];
    s[6] = s[44]; s[7] = s[41]; s[8] = s[38];
    s[44] = s[29]; s[41] = s[28]; s[38] = s[27];
    s[29] = s[9]; s[28] = s[12]; s[27] = s[15];
    s[9] = uB[0]; s[12] = uB[1]; s[15] = uB[2];
    return s;
  }
  if (move === "F'") return stepMove(stepMove(stepMove(arr, 'F'), 'F'), 'F');
  if (move === 'L') {
    let s = rotateFaceCW(arr, 36);
    const uL = [s[0], s[3], s[6]];
    s[0] = s[53]; s[3] = s[50]; s[6] = s[47];
    s[53] = s[27]; s[50] = s[30]; s[47] = s[33];
    s[27] = s[18]; s[30] = s[21]; s[33] = s[24];
    s[18] = uL[0]; s[21] = uL[1]; s[24] = uL[2];
    return s;
  }
  if (move === "L'") return stepMove(stepMove(stepMove(arr, 'L'), 'L'), 'L');
  if (move === 'B') {
    let s = rotateFaceCW(arr, 45);
    const uT = [s[2], s[1], s[0]];
    s[2] = s[17]; s[1] = s[14]; s[0] = s[11];
    s[17] = s[33]; s[14] = s[34]; s[11] = s[35];
    s[33] = s[36]; s[34] = s[39]; s[35] = s[42];
    s[36] = uT[0]; s[39] = uT[1]; s[42] = uT[2];
    return s;
  }
  if (move === "B'") return stepMove(stepMove(stepMove(arr, 'B'), 'B'), 'B');
  if (move === 'M') {
    const s = [...arr];
    for (const cycle of [[1, 19, 28, 52], [46, 7, 25, 34], [4, 22, 31, 49]]) {
      for (let i = 0; i < cycle.length; i++) {
        s[cycle[(i + 1) % cycle.length]] = arr[cycle[i]];
      }
    }
    return s;
  }
  if (move === "M'") return stepMove(stepMove(stepMove(arr, 'M'), 'M'), 'M');
  if (move.endsWith('2')) {
    const base = move[0];
    return stepMove(stepMove(arr, base), base);
  }
  return arr;
}

const ALL18_MOVES = ['U', "U'", 'U2', 'D', "D'", 'D2', 'R', "R'", 'R2', 'L', "L'", 'L2', 'F', "F'", 'F2', 'B', "B'", 'B2'];
const CROSS_EDGES_DEF = [
  { idx: [28, 25], want: ['w', 'r'] },
  { idx: [32, 16], want: ['w', 'g'] },
  { idx: [34, 52], want: ['w', 'o'] },
  { idx: [30, 43], want: ['w', 'b'] }
];
const ALL_EDGE_SLOTS = [
  [7, 19], [5, 10], [1, 46], [3, 37],
  [23, 12], [14, 48], [50, 39], [41, 21],
  [28, 25], [32, 16], [34, 52], [30, 43]
];
const ALL_CORNER_SLOTS = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]
];
 function findCornerKey(s, tri) {
  for (let i = 0; i < 8; i++) {
    const [a, b, c] = ALL_CORNER_SLOTS[i];
    if (s[a] === tri[0] && s[b] === tri[1] && s[c] === tri[2]) return i * 3;
    if (s[a] === tri[1] && s[b] === tri[2] && s[c] === tri[0]) return i * 3 + 1;
    if (s[a] === tri[2] && s[b] === tri[0] && s[c] === tri[1]) return i * 3 + 2;
  }
  return -1;
}
 function findEdgeKey(s, pair) {
  for (let i = 0; i < 12; i++) {
    const [a, b] = ALL_EDGE_SLOTS[i];
    if (s[a] === pair[0] && s[b] === pair[1]) return i * 2;
    if (s[a] === pair[1] && s[b] === pair[0]) return i * 2 + 1;
  }
  return -1;
}

 function runMoveList(st, moves) {
  return moves.reduce((acc, m) => stepMove(acc, m), st);
}
const CENTER_STICKER_INDEXES = [4, 13, 22, 31, 40, 49];
 function getCenterAlignmentMoves(st) {
   for (const moves of [[], ['M'], ['M2'], ["M'"]]) {
     const aligned = runMoveList(st, moves);
     if (CENTER_STICKER_INDEXES.every(index => aligned[index] === SOLVED[index])) return moves;
   }
   return null;
 }
 function invertMoveList(moves) {
   return [...moves].reverse().map(move =>
     move.endsWith('2') ? move : move.endsWith("'") ? move.slice(0, -1) : `${move}'`
   );
 }
 const MOVE_AXIS = {
  U: ['UD', 0, 'U', 'D'], D: ['UD', 1, 'U', 'D'],
  R: ['RL', 0, 'R', 'L'], L: ['RL', 1, 'R', 'L'],
  F: ['FB', 0, 'F', 'B'], B: ['FB', 1, 'F', 'B']
};
 function formatFacePow(face, pow) {
  const p = ((pow % 4) + 4) % 4;
  if (p === 1) return face;
  if (p === 2) return face + '2';
  if (p === 3) return face + "'";
  return null;
}
 function simplifyMoves(moves) {
  let cur = moves.slice();
  while (true) {
    const next = [];
    let i = 0;
    while (i < cur.length) {
      const info = MOVE_AXIS[cur[i][0]];
      if (!info) { next.push(cur[i++]); continue; }
      const [axis, , f0, f1] = info;
      let p0 = 0, p1 = 0;
      while (i < cur.length && MOVE_AXIS[cur[i][0]] && MOVE_AXIS[cur[i][0]][0] === axis) {
        const mv = cur[i++];
        const pow = mv[1] === '2' ? 2 : mv[1] === "'" ? 3 : 1;
        if (mv[0] === f0) p0 += pow; else p1 += pow;
      }
      const m0 = formatFacePow(f0, p0);
      const m1 = formatFacePow(f1, p1);
      if (m0) next.push(m0);
      if (m1) next.push(m1);
    }
    if (next.length === cur.length && next.every((v, idx) => v === cur[idx])) return next;
    cur = next;
  }
}
 function minimalUMoves(uCount) {
  const u = ((uCount % 4) + 4) % 4;
  if (u === 1) return ['U'];
  if (u === 2) return ['U2'];
  if (u === 3) return ["U'"];
  return [];
}
 function findUAlign(st, pred) {
  let tmp = st;
  for (let u = 0; u < 4; u++) {
    if (pred(tmp)) return { u, state: tmp, moves: minimalUMoves(u) };
    tmp = stepMove(tmp, 'U');
  }
  return null;
}
 function bfsSolveMacros(startState, isDone, keyFn, movesList, maxDepth) {
  if (isDone(startState)) return [];
  const visited = new Set([keyFn(startState)]);
  const q = [{ s: startState, path: [] }];
  let head = 0;
  while (head < q.length) {
    const { s, path } = q[head++];
    if (path.length >= maxDepth) continue;
    for (let i = 0; i < movesList.length; i++) {
      const mv = movesList[i];
      const mArr = Array.isArray(mv) ? mv : [mv];
      const ns = runMoveList(s, mArr);
      const np = [...path, i];
      if (isDone(ns)) return np.flatMap(idx => Array.isArray(movesList[idx]) ? movesList[idx] : [movesList[idx]]);
      const k = keyFn(ns);
      if (!visited.has(k)) { visited.add(k); q.push({ s: ns, path: np }); }
    }
  }
  return null;
}
 function countPermInversions(perm) {
  let inv = 0;
  for (let i = 0; i < perm.length; i++) {
    for (let j = i + 1; j < perm.length; j++) {
      if (perm[i] > perm[j]) inv++;
    }
  }
  return inv;
}
 function isCubeSolvable(st) {
  // Align centers via M-slice first so orientation/permutation invariants hold in the standard frame
  const alignMoves = getCenterAlignmentMoves(st);
  if (!alignMoves) return { ok: false, reason: 'center' };
  const s = alignMoves.length ? runMoveList(st, alignMoves) : st;

  // 1. Corner permutation & orientation sum mod 3 === 0
  const expectedCorners = ALL_CORNER_SLOTS.map(([a, b, c]) => [SOLVED[a], SOLVED[b], SOLVED[c]]);
  const cornerPerm = [];
  let coSum = 0;
  for (let i = 0; i < 8; i++) {
    const [a, b, c] = ALL_CORNER_SLOTS[i];
    const k = findCornerKey(s, expectedCorners[i]);
    if (k < 0) return { ok: false, reason: 'corner' };
    cornerPerm.push(Math.floor(k / 3));
    const slot = [s[a], s[b], s[c]];
    const udPos = slot.findIndex(col => col === 'y' || col === 'w');
    if (udPos < 0) return { ok: false, reason: 'corner' };
    coSum += udPos;
  }
  if (coSum % 3 !== 0) {
    return { ok: false, reason: 'corner-orient' };
  }

  // 2. Edge permutation & orientation sum mod 2 === 0 (U/D slots check U/D face; E-slice slots check F/B face)
  const expectedEdges = ALL_EDGE_SLOTS.map(([a, b]) => [SOLVED[a], SOLVED[b]]);
  const edgePerm = [];
  let eoSum = 0;
  const fbFaces = new Set([18, 19, 20, 21, 22, 23, 24, 25, 26, 45, 46, 47, 48, 49, 50, 51, 52, 53]);
  const udFaces = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 27, 28, 29, 30, 31, 32, 33, 34, 35]);
  for (let i = 0; i < 12; i++) {
    const [a, b] = ALL_EDGE_SLOTS[i];
    const k = findEdgeKey(s, expectedEdges[i]);
    if (k < 0) return { ok: false, reason: 'edge' };
    edgePerm.push(Math.floor(k / 2));
    const c0 = s[a], c1 = s[b];
    const udIdx = (c0 === 'y' || c0 === 'w') ? 0 : (c1 === 'y' || c1 === 'w') ? 1 : -1;
    const primaryIdx = udIdx >= 0 ? udIdx : ((c0 === 'r' || c0 === 'o') ? 0 : 1);
    const primaryFace = primaryIdx === 0 ? a : b;
    const isUDSlot = i < 4 || i >= 8;
    const good = isUDSlot ? udFaces.has(primaryFace) : fbFaces.has(primaryFace);
    if (!good) eoSum += 1;
  }
  if (eoSum % 2 !== 0) {
    return { ok: false, reason: 'edge-orient' };
  }

  // 3. Permutation parity: corner inversions % 2 === edge inversions % 2
  const cpParity = countPermInversions(cornerPerm) % 2;
  const epParity = countPermInversions(edgePerm) % 2;
  if (cpParity !== epParity) {
    return { ok: false, reason: 'parity' };
  }
  return { ok: true };
}
 function validateCubeState(st) {
  const counts = { y: 0, b: 0, r: 0, w: 0, g: 0, o: 0 };
  st.forEach(c => { if (counts[c] !== undefined) counts[c]++; });
  for (const k of Object.keys(counts)) {
    if (counts[k] !== 9) return `Mỗi màu phải có đúng 9 ô (hiện tại thiếu hoặc dư màu "${k.toUpperCase()}").`;
  }
  if (!getCenterAlignmentMoves(st)) {
    return 'Màu tâm không ở một trong các vị trí có thể đạt được bằng phép xoay M.';
  }
  // Check all 12 edges exist as valid pairs
  const expectedEdges = ['yr', 'yg', 'yo', 'yb', 'rg', 'go', 'ob', 'br', 'wr', 'wg', 'wo', 'wb']
    .map(p => p.split('').sort().join('')).sort();
  const gotEdges = ALL_EDGE_SLOTS.map(([a, b]) => [st[a], st[b]].sort().join('')).sort();
  if (expectedEdges.join(',') !== gotEdges.join(',')) {
    return 'Các mảnh cạnh không hợp lệ (có cạnh bị trùng màu hoặc không tồn tại trên khối 3x3).';
  }
  const expectedCorners = ['yrg', 'yrb', 'yob', 'ygo', 'wrg', 'wrb', 'wob', 'wgo']
    .map(p => p.split('').sort().join('')).sort();
  const gotCorners = ALL_CORNER_SLOTS.map(([a, b, c]) => [st[a], st[b], st[c]].sort().join('')).sort();
  if (expectedCorners.join(',') !== gotCorners.join(',')) {
    return 'Các mảnh góc không hợp lệ (có góc bị trùng màu hoặc không tồn tại trên khối 3x3).';
  }
  const solvability = isCubeSolvable(st);
  if (!solvability.ok) {
    if (solvability.reason === 'corner-orient') {
      return 'Trạng thái không thể giải: có góc bị xoắn lệch (tổng hướng 8 góc không chia hết cho 3).';
    }
    if (solvability.reason === 'edge-orient') {
      return 'Trạng thái không thể giải: có cạnh bị lật ngược (tổng hướng 12 cạnh là số lẻ).';
    }
    if (solvability.reason === 'parity') {
      return 'Trạng thái không thể giải: sai parity hoán vị (không thể đổi lẻ 2 góc hoặc 2 cạnh trên khối 3x3).';
    }
    return 'Trạng thái khối Rubik không thể giải được.';
  }
  return null;
}
