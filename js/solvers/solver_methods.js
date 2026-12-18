// Solving Algorithms: LBL, CFOP, Keyhole, Corners-First

 function solveCrossEdge(startState, edgeIdx) {
  const isDone = s => {
    for (let i = 0; i <= edgeIdx; i++) {
      const ce = CROSS_EDGES_DEF[i];
      if (s[ce.idx[0]] !== ce.want[0] || s[ce.idx[1]] !== ce.want[1]) return false;
    }
    return true;
  };
  if (isDone(startState)) return [];
  const keyFn = s => {
    let k = '';
    for (let i = 0; i <= edgeIdx; i++) k += findEdgeKey(s, CROSS_EDGES_DEF[i].want) + ',';
    return k;
  };
  const visited = new Set([keyFn(startState)]);
  const q = [{ s: startState, path: [] }];
  let head = 0;
  while (head < q.length) {
    const { s, path } = q[head++];
    if (path.length >= 7) continue;
    for (const mv of ALL18_MOVES) {
      if (path.length && path[path.length - 1][0] === mv[0]) continue;
      const ns = stepMove(s, mv);
      const np = [...path, mv];
      if (isDone(ns)) return np;
      const k = keyFn(ns);
      if (!visited.has(k)) {
        visited.add(k);
        q.push({ s: ns, path: np });
      }
    }
  }
  return null;
}

 function solveCubeLBL(initial) {
  let s = [...initial];
  const stages = [];
   // 1. White cross
  const crossMoves = [];
  for (let i = 0; i < 4; i++) {
    const mvs = solveCrossEdge(s, i);
    if (!mvs) return null;
    s = runMoveList(s, mvs);
    crossMoves.push(...mvs);
  }
  stages.push({ id: '1', title: '1. Dấu thập trắng', moves: crossMoves });
   // 2. First layer corners (direct inserts from RUBIK_ALG_DATA)
  const ALG_DB = (typeof window !== 'undefined' && window.RUBIK_ALG_DATA) || RUBIK_ALG_DATA;
  function insertCornersFromData(startSt, targetNames) {
    let st = [...startSt];
    const mvs = [];
    const allC = ALG_DB.LBL_CORNER_INSERTS;
    const targets = targetNames ? allC.filter(c => targetNames.includes(c.name)) : allC;
    for (const c of targets) {
      const isSolved = x => x[c.dIdx[0]] === 'w' && x[c.dIdx[1]] === c.want[1] && x[c.dIdx[2]] === c.want[2];
      if (isSolved(st)) continue;
      const ws = new Set(c.want);
      const has = (x, idx) => idx.every(i => ws.has(x[i])) && new Set(idx.map(i => x[i])).size === 3;
      for (const o of allC) {
        if (has(st, o.dIdx)) { st = runMoveList(st, o.pop); mvs.push(...o.pop); break; }
      }
      const aligned = findUAlign(st, x => has(x, c.uIdx));
      if (!aligned) return null;
      st = aligned.state;
      mvs.push(...aligned.moves);
      const wPos = c.uIdx.findIndex(idx => st[idx] === 'w');
      if (wPos < 0) return null;
      const ins = c.insertByWhitePos[wPos];
      st = runMoveList(st, ins);
      mvs.push(...ins);
      if (!isSolved(st)) return null;
    }
    return { state: st, moves: mvs };
  }
   const cRes = insertCornersFromData(s, null);
  if (!cRes) return null;
  s = cRes.state;
  stages.push({ id: '2', title: '2. Góc tầng 1', moves: cRes.moves });
   // 3. Second layer edges
  const M_EDGES = [
    {
      idx: [23, 12], want: ['r', 'b'], pop: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
      cases: [{ uIdx: [19, 7], uWant: ['r', 'b'], seq: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'] },
      { uIdx: [10, 5], uWant: ['b', 'r'], seq: ["U'", "F'", 'U', 'F', 'U', 'R', "U'", "R'"] }]
    },
    {
      idx: [14, 48], want: ['b', 'o'], pop: ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R'],
      cases: [{ uIdx: [10, 5], uWant: ['b', 'o'], seq: ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R'] },
      { uIdx: [46, 1], uWant: ['o', 'b'], seq: ["U'", "R'", 'U', 'R', 'U', 'B', "U'", "B'"] }]
    },
    {
      idx: [50, 39], want: ['o', 'g'], pop: ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B'],
      cases: [{ uIdx: [46, 1], uWant: ['o', 'g'], seq: ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B'] },
      { uIdx: [37, 3], uWant: ['g', 'o'], seq: ["U'", "B'", 'U', 'B', 'U', 'L', "U'", "L'"] }]
    },
    {
      idx: [41, 21], want: ['g', 'r'], pop: ['U', 'F', "U'", "F'", "U'", "L'", 'U', 'L'],
      cases: [{ uIdx: [37, 3], uWant: ['g', 'r'], seq: ['U', 'F', "U'", "F'", "U'", "L'", 'U', 'L'] },
      { uIdx: [19, 7], uWant: ['r', 'g'], seq: ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"] }]
    }
  ];
  const midMoves = [];
  for (const e of M_EDGES) {
    const isSolved = st => st[e.idx[0]] === e.want[0] && st[e.idx[1]] === e.want[1];
    if (isSolved(s)) continue;
    const ms = (st, idx) => (st[idx[0]] === e.want[0] && st[idx[1]] === e.want[1]) || (st[idx[0]] === e.want[1] && st[idx[1]] === e.want[0]);
    for (const o of M_EDGES) {
      if (ms(s, o.idx)) { s = runMoveList(s, o.pop); midMoves.push(...o.pop); break; }
    }
    let done = false;
    for (let u = 0; u < 4 && !done; u++) {
      for (const cs of e.cases) {
        if (s[cs.uIdx[0]] === cs.uWant[0] && s[cs.uIdx[1]] === cs.uWant[1]) {
          s = runMoveList(s, cs.seq); midMoves.push(...cs.seq); done = true; break;
        }
      }
      if (!done) { s = stepMove(s, 'U'); midMoves.push('U'); }
    }
    if (!isSolved(s)) return null;
  }
  stages.push({ id: '3', title: '3. Cạnh tầng 2', moves: midMoves });
   // 4a. Yellow cross (EOLL from RUBIK_ALG_DATA)
  const ollCrossMoves = [];
  const u1 = s[1] === 'y', u3 = s[3] === 'y', u5 = s[5] === 'y', u7 = s[7] === 'y';
  if (!(u1 && u3 && u5 && u7)) {
    if (!u1 && !u3 && !u5 && !u7) {
      s = runMoveList(s, ALG_DB.EOLL_CROSS.dot);
      ollCrossMoves.push(...ALG_DB.EOLL_CROSS.dot);
    } else if ((u3 && u5) || (u1 && u7)) {
      if (u1 && u7) { s = stepMove(s, 'U'); ollCrossMoves.push('U'); }
      s = runMoveList(s, ALG_DB.EOLL_CROSS.line);
      ollCrossMoves.push(...ALG_DB.EOLL_CROSS.line);
    } else {
      const al = findUAlign(s, x => x[1] === 'y' && x[3] === 'y');
      if (!al) return null;
      s = runMoveList(al.state, ALG_DB.EOLL_CROSS.lShape);
      ollCrossMoves.push(...al.moves, ...ALG_DB.EOLL_CROSS.lShape);
    }
  }
  if (!(s[1] === 'y' && s[3] === 'y' && s[5] === 'y' && s[7] === 'y')) return null;
  stages.push({ id: '4a', title: '4a. Dấu thập Vàng', moves: ollCrossMoves });
   // 4b-1. Edge permutation
  const ePermMoves = [];
  const em = st => [st[19] === 'r', st[10] === 'b', st[46] === 'o', st[37] === 'g'];
  const SUNE_BY_PAIR = [
    { check: m => m[2] && m[1], seq: ['R', 'U', "R'", 'U', 'R', 'U2', "R'", 'U'] },
    { check: m => m[1] && m[0], seq: ['F', 'U', "F'", 'U', 'F', 'U2', "F'", 'U'] },
    { check: m => m[0] && m[3], seq: ['L', 'U', "L'", 'U', 'L', 'U2', "L'", 'U'] },
    { check: m => m[3] && m[2], seq: ['B', 'U', "B'", 'U', 'B', 'U2', "B'", 'U'] }
  ];
  for (let g = 0; g < 4; g++) {
    const aligned = findUAlign(s, st => em(st).every(Boolean));
    if (aligned) { s = aligned.state; ePermMoves.push(...aligned.moves); break; }
    let picked = null, pickedMoves = [];
    let tmp = s;
    for (let u = 0; u < 4 && !picked; u++) {
      const m = em(tmp);
      for (const sp of SUNE_BY_PAIR) {
        if (sp.check(m)) { picked = sp.seq; pickedMoves = minimalUMoves(u); s = tmp; break; }
      }
      if (!picked) tmp = stepMove(tmp, 'U');
    }
    if (pickedMoves.length) ePermMoves.push(...pickedMoves);
    const seq = picked || SUNE_BY_PAIR[0].seq;
    s = runMoveList(s, seq); ePermMoves.push(...seq);
  }
  if (!em(s).every(Boolean)) return null;
  stages.push({ id: '4b-1', title: '4b-1. Đúng tâm 4 cạnh', moves: ePermMoves });
   // 4b-2. Corner permutation
  const cPermMoves = [];
  const UC = [
    { idx: [8, 20, 9], want: ['y', 'r', 'b'], niklas: ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'] },
    { idx: [6, 38, 18], want: ['y', 'g', 'r'], niklas: ["U'", "L'", 'U', 'R', "U'", 'L', 'U', "R'"] },
    { idx: [0, 47, 36], want: ['y', 'o', 'g'], niklas: ['U', 'L', "U'", "R'", 'U', "L'", "U'", 'R'] },
    { idx: [2, 11, 45], want: ['y', 'b', 'o'], niklas: ["U'", "R'", 'U', 'L', "U'", 'R', 'U', "L'"] }
  ];
  const cip = (st, c) => {
    const got = new Set(c.idx.map(i => st[i]));
    return c.want.every(x => got.has(x));
  };
  for (let g = 0; g < 4; g++) {
    if (UC.every(c => cip(s, c))) break;
    const f = UC.find(c => cip(s, c)) || UC[0];
    s = runMoveList(s, f.niklas); cPermMoves.push(...f.niklas);
  }
  if (!UC.every(c => cip(s, c))) return null;
  stages.push({ id: '4b-2', title: '4b-2. Đúng chỗ 4 góc', moves: cPermMoves });
   // 4c. Corner orientation (shortest CW/CCW 2x twist)
  const cOrientMoves = [];
  const twistCW = ["R'", "D'", 'R', 'D'];
  const twistCCW = ["D'", "R'", 'D', 'R'];
  for (let k = 0; k < 4; k++) {
    if (s[8] !== 'y') {
      const sCW2 = runMoveList(s, [...twistCW, ...twistCW]);
      if (sCW2[8] === 'y') {
        s = sCW2;
        cOrientMoves.push(...twistCW, ...twistCW);
      } else {
        const sCCW2 = runMoveList(s, [...twistCCW, ...twistCCW]);
        if (sCCW2[8] !== 'y') return null;
        s = sCCW2;
        cOrientMoves.push(...twistCCW, ...twistCCW);
      }
    }
    if (k < 3) { s = stepMove(s, 'U'); cOrientMoves.push('U'); }
  }
  const auf4c = findUAlign(s, x => x[19] === 'r');
  if (auf4c) { s = auf4c.state; cOrientMoves.push(...auf4c.moves); }
  if (!s.every((v, i) => v === SOLVED[i])) return null;
  stages.push({ id: '4c', title: '4c. Lật góc tầng cuối', moves: cOrientMoves });
   return stages.map(st => ({ ...st, moves: simplifyMoves(st.moves) }));
}
 // Method 2: CFOP (Cross -> F2L -> 2-Look OLL -> 2-Look PLL)
const F2L_SLOTS = [
  {
    cIdx: [29, 26, 15], cWant: ['w', 'r', 'b'], eIdx: [23, 12], eWant: ['r', 'b'],
    macros: [['U'], ["U'"], ['U2'], ['R', 'U', "R'"], ['R', "U'", "R'"], ['R', 'U2', "R'"], ["F'", "U'", 'F'], ["F'", 'U', 'F'], ["F'", 'U2', 'F']]
  },
  {
    cIdx: [27, 44, 24], cWant: ['w', 'g', 'r'], eIdx: [41, 21], eWant: ['g', 'r'],
    macros: [['U'], ["U'"], ['U2'], ['F', 'U', "F'"], ['F', "U'", "F'"], ['F', 'U2', "F'"], ["L'", "U'", 'L'], ["L'", 'U', 'L'], ["L'", 'U2', 'L']]
  },
  {
    cIdx: [33, 53, 42], cWant: ['w', 'o', 'g'], eIdx: [50, 39], eWant: ['o', 'g'],
    macros: [['U'], ["U'"], ['U2'], ['L', 'U', "L'"], ['L', "U'", "L'"], ['L', 'U2', "L'"], ["B'", "U'", 'B'], ["B'", 'U', 'B'], ["B'", 'U2', 'B']]
  },
  {
    cIdx: [35, 17, 51], cWant: ['w', 'b', 'o'], eIdx: [14, 48], eWant: ['b', 'o'],
    macros: [['U'], ["U'"], ['U2'], ['B', 'U', "B'"], ['B', "U'", "B'"], ['B', 'U2', "B'"], ["R'", "U'", 'R'], ["R'", 'U', 'R'], ["R'", 'U2', 'R']]
  }
];
 function solveF2LSlot(startState, slotIdx) {
  const sl = F2L_SLOTS[slotIdx];
  const isDone = s => s[sl.cIdx[0]] === sl.cWant[0] && s[sl.cIdx[1]] === sl.cWant[1] && s[sl.cIdx[2]] === sl.cWant[2]
    && s[sl.eIdx[0]] === sl.eWant[0] && s[sl.eIdx[1]] === sl.eWant[1];
  if (isDone(startState)) return [];
  const allowed = [['U'], ["U'"], ['U2']];
  for (let j = slotIdx; j < 4; j++) {
    for (let k = 3; k < F2L_SLOTS[j].macros.length; k++) allowed.push(F2L_SLOTS[j].macros[k]);
  }
  const keyFn = s => findCornerKey(s, sl.cWant) + ':' + findEdgeKey(s, sl.eWant);
  const visited = new Set([keyFn(startState)]);
  const q = [{ s: startState, path: [] }];
  let head = 0;
  while (head < q.length) {
    const { s, path } = q[head++];
    if (path.length >= 6) continue;
    for (let m = 0; m < allowed.length; m++) {
      const mv = allowed[m];
      if (path.length && mv.length === 1 && allowed[path[path.length - 1]].length === 1) continue;
      const ns = runMoveList(s, mv);
      const np = [...path, m];
      if (isDone(ns)) return np.flatMap(idx => allowed[idx]);
      const k = keyFn(ns);
      if (!visited.has(k)) { visited.add(k); q.push({ s: ns, path: np }); }
    }
  }
  return null;
}
 function solveLastLayerCFOP(sStart) {
  const ALG_DB = (typeof window !== 'undefined' && window.RUBIK_ALG_DATA) || RUBIK_ALG_DATA;
  let s = [...sStart];
  let oll = [];
  const isTopY = st => st.slice(0, 9).every(x => x === 'y');
   // Try 1-Look OLL first from OCLL_7 + OLL_COMMON
  if (!isTopY(s)) {
    let bestOll = null, bestState = null;
    const pool = [...ALG_DB.OCLL_7, ...ALG_DB.OLL_COMMON];
    let tmp = s;
    for (let u = 0; u < 4; u++) {
      const pre = minimalUMoves(u);
      for (const item of pool) {
        const ns = runMoveList(tmp, item.alg);
        if (isTopY(ns)) {
          const cand = simplifyMoves([...pre, ...item.alg]);
          if (!bestOll || cand.length < bestOll.length) {
            bestOll = cand;
            bestState = ns;
          }
        }
      }
      tmp = stepMove(tmp, 'U');
    }
    if (bestOll) {
      s = bestState;
      oll = bestOll;
    } else {
      // 2-Look OLL: EOLL + OCLL_7
      const u1 = s[1] === 'y', u3 = s[3] === 'y', u5 = s[5] === 'y', u7 = s[7] === 'y';
      if (!(u1 && u3 && u5 && u7)) {
        if (!u1 && !u3 && !u5 && !u7) {
          s = runMoveList(s, ALG_DB.EOLL_CROSS.dot);
          oll.push(...ALG_DB.EOLL_CROSS.dot);
        } else if ((u3 && u5) || (u1 && u7)) {
          if (u1 && u7) { s = stepMove(s, 'U'); oll.push('U'); }
          s = runMoveList(s, ALG_DB.EOLL_CROSS.line);
          oll.push(...ALG_DB.EOLL_CROSS.line);
        } else {
          const al = findUAlign(s, x => x[1] === 'y' && x[3] === 'y');
          if (!al) return null;
          s = runMoveList(al.state, ALG_DB.EOLL_CROSS.lShape);
          oll.push(...al.moves, ...ALG_DB.EOLL_CROSS.lShape);
        }
      }
      if (!isTopY(s)) {
        let best2 = null, bestSt2 = null;
        let t2 = s;
        for (let u = 0; u < 4; u++) {
          const pre = minimalUMoves(u);
          for (const item of ALG_DB.OCLL_7) {
            const ns = runMoveList(t2, item.alg);
            if (isTopY(ns)) {
              const cand = simplifyMoves([...oll, ...pre, ...item.alg]);
              if (!best2 || cand.length < best2.length) {
                best2 = cand;
                bestSt2 = ns;
              }
            }
          }
          t2 = stepMove(t2, 'U');
        }
        if (!best2) return null;
        s = bestSt2;
        oll = best2;
      }
    }
  }
   // Full 1-Look PLL using 21 standard PLL algorithms (pick shortest after simplifyMoves)
  let pll = [];
  if (!s.every((v, i) => v === SOLVED[i])) {
    const directAuf = findUAlign(s, st => st.every((v, i) => v === SOLVED[i]));
    if (directAuf) {
      s = directAuf.state;
      pll = directAuf.moves;
    } else {
      let bestPll = null, bestPllState = null;
      let tmp = s;
      for (let u = 0; u < 4; u++) {
        const pre = minimalUMoves(u);
        for (const item of ALG_DB.PLL_21) {
          const ns = runMoveList(tmp, item.alg);
          const auf = findUAlign(ns, st => st.every((v, i) => v === SOLVED[i]));
          if (auf) {
            const cand = simplifyMoves([...pre, ...item.alg, ...auf.moves]);
            if (!bestPll || cand.length < bestPll.length) {
              bestPll = cand;
              bestPllState = auf.state;
            }
          }
        }
        tmp = stepMove(tmp, 'U');
      }
      if (!bestPll) return null;
      s = bestPllState;
      pll = bestPll;
    }
  }
  if (!s.every((v, i) => v === SOLVED[i])) return null;
  return { s, oll: simplifyMoves(oll), pll: simplifyMoves(pll) };
}
 function solveCubeCFOP(initial) {
  let s = [...initial];
  const stages = [];
  const cross = [];
  for (let i = 0; i < 4; i++) {
    const m = solveCrossEdge(s, i);
    if (!m) return null;
    s = runMoveList(s, m); cross.push(...m);
  }
  stages.push({ id: 'cfop-cross', title: '1. Cross (Dấu thập trắng)', moves: cross });
   const f2l = [];
  for (let i = 0; i < 4; i++) {
    const m = solveF2LSlot(s, i);
    if (!m) return null;
    s = runMoveList(s, m); f2l.push(...m);
  }
  stages.push({ id: 'cfop-f2l', title: '2. F2L (Ghép 4 cặp tầng 1+2)', moves: f2l });
   const ll = solveLastLayerCFOP(s);
  if (!ll) return null;
  stages.push({ id: 'cfop-oll', title: '3. 2-Look OLL (Lật mặt Vàng)', moves: ll.oll });
  stages.push({ id: 'cfop-pll', title: '4. 2-Look PLL (Hoán vị tầng 3)', moves: ll.pll });
  return stages.map(st => ({ ...st, moves: simplifyMoves(st.moves) }));
}
 // Method 3: Keyhole (3 corners + D-layer keyhole for 3 middle edges + last pair + LBL/twist LL)
function solveCubeKeyhole(initial) {
  let s = [...initial];
  const stages = [];
  const cross = [];
  for (let i = 0; i < 4; i++) {
    const m = solveCrossEdge(s, i);
    if (!m) return null;
    s = runMoveList(s, m); cross.push(...m);
  }
  stages.push({ id: 'kh-cross', title: '1. Dấu thập trắng', moves: cross });
   // Solve 3 corners (DFL, DBL, DBR), leaving DFR open as keyhole (using RUBIK_ALG_DATA)
  const ALG_DB = (typeof window !== 'undefined' && window.RUBIK_ALG_DATA) || RUBIK_ALG_DATA;
  const c3Moves = [];
  for (const c of ALG_DB.LBL_CORNER_INSERTS.filter(x => x.name !== 'DFR')) {
    const isSolved = st => st[c.dIdx[0]] === 'w' && st[c.dIdx[1]] === c.want[1] && st[c.dIdx[2]] === c.want[2];
    if (isSolved(s)) continue;
    const ws = new Set(c.want);
    const has = (st, idx) => idx.every(i => ws.has(st[i])) && new Set(idx.map(i => st[i])).size === 3;
    for (const o of ALG_DB.LBL_CORNER_INSERTS) {
      if (has(s, o.dIdx)) { s = runMoveList(s, o.pop); c3Moves.push(...o.pop); break; }
    }
    const aligned = findUAlign(s, x => has(x, c.uIdx));
    if (!aligned) return null;
    s = aligned.state;
    c3Moves.push(...aligned.moves);
    const wPos = c.uIdx.findIndex(idx => s[idx] === 'w');
    if (wPos < 0) return null;
    const ins = c.insertByWhitePos[wPos];
    s = runMoveList(s, ins);
    c3Moves.push(...ins);
    if (!isSolved(s)) return null;
  }
  stages.push({ id: 'kh-c3', title: '2. 3 góc tầng 1 (chừa khe DFR)', moves: c3Moves });
   // Solve 3 middle edges (FL, BL, BR) by shifting the open DFR keyhole under each slot via D
  const khMid = [];
  const KH_SLOTS = [
    {
      eIdx: [41, 21], eWant: ['g', 'r'], dPre: ["D'"], dPost: ['D'],
      trigs: [["L'", "U'", 'L'], ["L'", 'U', 'L'], ["L'", 'U2', 'L'], ['F', 'U', "F'"], ['F', "U'", "F'"], ['F', 'U2', "F'"]]
    },
    {
      eIdx: [50, 39], eWant: ['o', 'g'], dPre: ['D2'], dPost: ['D2'],
      trigs: [["B'", "U'", 'B'], ["B'", 'U', 'B'], ["B'", 'U2', 'B'], ['L', 'U', "L'"], ['L', "U'", "L'"], ['L', 'U2', "L'"]]
    },
    {
      eIdx: [14, 48], eWant: ['b', 'o'], dPre: ['D'], dPost: ["D'"],
      trigs: [["R'", "U'", 'R'], ["R'", 'U', 'R'], ["R'", 'U2', 'R'], ['B', 'U', "B'"], ['B', "U'", "B'"], ['B', 'U2', "B'"]]
    }
  ];
  for (let i = 0; i < KH_SLOTS.length; i++) {
    const ke = KH_SLOTS[i];
    if (s[ke.eIdx[0]] === ke.eWant[0] && s[ke.eIdx[1]] === ke.eWant[1]) continue;
    // If target edge is stuck in any unsolved middle slot (FR or >= i), pop it using keyhole
    const ms = (st, idx) => (st[idx[0]] === ke.eWant[0] && st[idx[1]] === ke.eWant[1]) || (st[idx[0]] === ke.eWant[1] && st[idx[1]] === ke.eWant[0]);
    if (ms(s, [23, 12])) {
      const popFR = ['R', 'U', "R'"];
      s = runMoveList(s, popFR); khMid.push(...popFR);
    } else {
      for (let j = i; j < KH_SLOTS.length; j++) {
        if (ms(s, KH_SLOTS[j].eIdx)) {
          const popSeq = [...KH_SLOTS[j].dPre, ...KH_SLOTS[j].trigs[0], ...KH_SLOTS[j].dPost];
          s = runMoveList(s, popSeq); khMid.push(...popSeq);
          break;
        }
      }
    }
    s = runMoveList(s, ke.dPre); khMid.push(...ke.dPre);
    let inserted = false;
    for (let u = 0; u < 4 && !inserted; u++) {
      for (const tr of ke.trigs) {
        const ns = runMoveList(s, tr);
        if (ns[ke.eIdx[0]] === ke.eWant[0] && ns[ke.eIdx[1]] === ke.eWant[1]) {
          s = ns; khMid.push(...tr); inserted = true; break;
        }
      }
      if (!inserted) { s = stepMove(s, 'U'); khMid.push('U'); }
    }
    s = runMoveList(s, ke.dPost); khMid.push(...ke.dPost);
    if (!(s[ke.eIdx[0]] === ke.eWant[0] && s[ke.eIdx[1]] === ke.eWant[1])) return null;
  }
  stages.push({ id: 'kh-m3', title: '3. 3 cạnh tầng 2 bằng khe trống (3–4 nước/cạnh)', moves: khMid });
   // 4. Last pair (DFR + FR) using only U and DFR triggers (preserving slots 1, 2, 3)
  const sl0 = F2L_SLOTS[0];
  const isSlot0Done = st => st[sl0.cIdx[0]] === sl0.cWant[0] && st[sl0.cIdx[1]] === sl0.cWant[1] && st[sl0.cIdx[2]] === sl0.cWant[2]
    && st[sl0.eIdx[0]] === sl0.eWant[0] && st[sl0.eIdx[1]] === sl0.eWant[1];
  let lastPair = [];
  if (!isSlot0Done(s)) {
    const key0 = st => findCornerKey(st, sl0.cWant) + ':' + findEdgeKey(st, sl0.eWant);
    const vis0 = new Set([key0(s)]);
    const q0 = [{ st: s, path: [] }];
    let h0 = 0, found0 = null;
    while (h0 < q0.length && !found0) {
      const { st, path } = q0[h0++];
      if (path.length >= 6) continue;
      for (let m = 0; m < sl0.macros.length; m++) {
        const mv = sl0.macros[m];
        if (path.length && mv.length === 1 && sl0.macros[path[path.length - 1]].length === 1) continue;
        const ns = runMoveList(st, mv);
        const np = [...path, m];
        if (isSlot0Done(ns)) { found0 = np.flatMap(idx => sl0.macros[idx]); break; }
        const k = key0(ns);
        if (!vis0.has(k)) { vis0.add(k); q0.push({ st: ns, path: np }); }
      }
    }
    if (!found0) return null;
    lastPair = found0;
    s = runMoveList(s, lastPair);
  }
  stages.push({ id: 'kh-last', title: '4. Đóng cặp cuối cùng (DFR + FR)', moves: lastPair });
   // 5. Last layer using CFOP OLL+PLL from RUBIK_ALG_DATA
  const ll = solveLastLayerCFOP(s);
  if (!ll) return null;
  const llMoves = simplifyMoves([...ll.oll, ...ll.pll]);
  stages.push({ id: 'kh-ll', title: '5. Hoàn thiện tầng cuối', moves: llMoves });
  return stages.map(st => ({ ...st, moves: simplifyMoves(st.moves) }));
}
 // Method 4: Corners-First (8 corners first, then 12 edges)
function solveCubeCornersFirst(initial) {
  let s = [...initial];
  const stages = [];
  const ALG_DB = (typeof window !== 'undefined' && window.RUBIK_ALG_DATA) || RUBIK_ALG_DATA;
  const st1 = [];
  for (const c of ALG_DB.LBL_CORNER_INSERTS) {
    const isOk = st => st[c.dIdx[0]] === 'w' && st[c.dIdx[1]] === c.want[1] && st[c.dIdx[2]] === c.want[2];
    if (isOk(s)) continue;
    const ws = new Set(c.want);
    const has = (st, idx) => idx.every(i => ws.has(st[i])) && new Set(idx.map(i => st[i])).size === 3;
    for (const o of ALG_DB.LBL_CORNER_INSERTS) if (has(s, o.dIdx)) { s = runMoveList(s, o.pop); st1.push(...o.pop); break; }
    const al = findUAlign(s, x => has(x, c.uIdx));
    if (!al) return null;
    s = al.state; st1.push(...al.moves);
    const wPos = c.uIdx.findIndex(idx => s[idx] === 'w');
    if (wPos < 0) return null;
    const ins = c.insertByWhitePos[wPos];
    s = runMoveList(s, ins); st1.push(...ins);
    if (!isOk(s)) return null;
  }
  stages.push({ id: 'cf-d', title: '1. Giải 4 góc tầng đáy', moves: st1 });
   let st2 = [];
  const isTopY4 = st => st[0] === 'y' && st[2] === 'y' && st[6] === 'y' && st[8] === 'y';
  if (!isTopY4(s)) {
    let best = null, bestSt = null, tmp = s;
    for (let u = 0; u < 4; u++) {
      const pre = minimalUMoves(u);
      for (const item of ALG_DB.OCLL_7) {
        const ns = runMoveList(tmp, item.alg);
        if (isTopY4(ns)) {
          const cand = simplifyMoves([...pre, ...item.alg]);
          if (!best || cand.length < best.length) { best = cand; bestSt = ns; }
        }
      }
      tmp = stepMove(tmp, 'U');
    }
    if (!best) return null;
    s = bestSt; st2.push(...best);
  }
  const cornersAligned = st => st[18] === st[20] && st[9] === st[11] && st[45] === st[47] && st[36] === st[38];
  if (!cornersAligned(s)) {
    const T_PERM = ALG_DB.PLL_21.find(x => x.id === 'T').alg;
    const Y_PERM = ALG_DB.PLL_21.find(x => x.id === 'Y').alg;
    const head = findUAlign(s, st => st[36] === st[38]);
    if (head) {
      s = runMoveList(head.state, T_PERM);
      st2.push(...head.moves, ...T_PERM);
    } else {
      s = runMoveList(s, Y_PERM);
      st2.push(...Y_PERM);
    }
  }
  const auf2 = findUAlign(s, st => st[20] === 'r');
  if (auf2) { s = auf2.state; st2.push(...auf2.moves); }
  stages.push({ id: 'cf-u', title: '2. Giải 4 góc tầng trên', moves: st2 });
   const UA = ['R2', "U'", "R'", "U'", 'R', 'U', 'R', 'U', 'R', "U'", 'R'];
  const UB = ["R'", 'U', "R'", "U'", "R'", "U'", "R'", 'U', 'R', 'U', 'R2'];
  const H_PLL = ['R2', 'U2', 'R', 'U2', 'R2', 'U2', 'R2', 'U2', 'R', 'U2', 'R2'];
  const CF_SAFE = [
    UA, UB, H_PLL,
    ['U', ...UA, "U'"], ["U'", ...UA, 'U'], ['U2', ...UA, 'U2'],
    ['L2', 'R2', ...UA, 'L2', 'R2'], ['L2', 'R2', ...UB, 'L2', 'R2'], ['L2', 'R2', ...H_PLL, 'L2', 'R2'],
    ['R', ...UA, "R'"], ["R'", ...UA, 'R'], ['R2', ...UA, 'R2'],
    ['L', ...UA, "L'"], ["L'", ...UA, 'L'], ['L2', ...UA, 'L2'],
    ['F', ...UA, "F'"], ["F'", ...UA, 'F'], ['F2', ...UA, 'F2'],
    ['B', ...UA, "B'"], ["B'", ...UA, 'B'], ['B2', ...UA, 'B2'],
    ['R2', 'U2', 'R2', 'U2', 'R2', 'U2'], ['F2', 'U2', 'F2', 'U2', 'F2', 'U2'],
    ['R2', 'D2', 'R2', 'D2', 'R2', 'D2'], ['F2', 'D2', 'F2', 'D2', 'F2', 'D2'],
    ['R', "L'", 'B', 'R', "L'", 'D', 'R', "L'", 'F', 'R', "L'", 'U'],
    ["R'", 'L', 'F', "R'", 'L', 'D', "R'", 'L', 'B', "R'", 'L', 'U']
  ];
  const st3 = [];
  const E_LIST = [
    { idx: [23, 12], want: ['r', 'b'] }, { idx: [41, 21], want: ['g', 'r'] },
    { idx: [50, 39], want: ['o', 'g'] }, { idx: [14, 48], want: ['b', 'o'] }
  ];
  for (let i = 0; i < 4; i++) {
    const m = bfsSolveMacros(s,
      st => E_LIST.slice(0, i + 1).every(x => st[x.idx[0]] === x.want[0] && st[x.idx[1]] === x.want[1]),
      st => E_LIST.slice(0, i + 1).map(x => findEdgeKey(st, x.want)).join(','),
      CF_SAFE, 6
    );
    if (!m) return null;
    s = runMoveList(s, m); st3.push(...m);
  }
  stages.push({ id: 'cf-e', title: '3. Đưa 4 cạnh tầng giữa về chỗ', moves: st3 });
   const CF_UD = [
    UA, UB, H_PLL,
    ['U', ...UA, "U'"], ["U'", ...UA, 'U'], ['U2', ...UA, 'U2'],
    ['L2', 'R2', ...UA, 'L2', 'R2'], ['L2', 'R2', ...UB, 'L2', 'R2'], ['L2', 'R2', ...H_PLL, 'L2', 'R2'],
    ['D', 'L2', 'R2', ...UA, 'L2', 'R2', "D'"], ["D'", 'L2', 'R2', ...UA, 'L2', 'R2', 'D'],
    ['R', "L'", 'B', 'R', "L'", 'D', 'R', "L'", 'F', 'R', "L'", 'U'],
    ["R'", 'L', 'F', "R'", 'L', 'D', "R'", 'L', 'B', "R'", 'L', 'U']
  ];
  const D_LIST = [{ idx: [28, 25], want: ['w', 'r'] }, { idx: [32, 16], want: ['w', 'b'] }, { idx: [34, 52], want: ['w', 'o'] }, { idx: [30, 43], want: ['w', 'g'] }];
  const st4 = [];
  for (let i = 0; i < 4; i++) {
    const m = bfsSolveMacros(s,
      st => D_LIST.slice(0, i + 1).every(x => st[x.idx[0]] === x.want[0] && st[x.idx[1]] === x.want[1]),
      st => D_LIST.slice(0, i + 1).map(x => findEdgeKey(st, x.want)).join(','),
      CF_UD, 8
    );
    if (!m) return null;
    s = runMoveList(s, m); st4.push(...m);
  }
  const U_LIST = [{ idx: [7, 19], want: ['y', 'r'] }, { idx: [5, 10], want: ['y', 'b'] }, { idx: [1, 46], want: ['y', 'o'] }, { idx: [3, 37], want: ['y', 'g'] }];
  const ALL_UD = [...D_LIST, ...U_LIST];
  const mU = bfsSolveMacros(s,
    st => ALL_UD.every(x => st[x.idx[0]] === x.want[0] && st[x.idx[1]] === x.want[1]),
    st => ALL_UD.map(x => findEdgeKey(st, x.want)).join(','),
    CF_UD, 8
  );
  if (!mU) return null;
  s = runMoveList(s, mU); st4.push(...mU);
  if (!s.every((v, i) => v === SOLVED[i])) return null;
  stages.push({ id: 'cf-ud', title: '4. Hoàn thiện 8 cạnh Đáy & Đỉnh', moves: st4 });
  return stages.map(st => ({ ...st, moves: simplifyMoves(st.moves) }));
}
