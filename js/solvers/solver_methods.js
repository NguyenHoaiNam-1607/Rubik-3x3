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

 function getAlgDB() {
  return (typeof window !== 'undefined' && window.RUBIK_ALG_DATA) || RUBIK_ALG_DATA;
}
 function insertCornersFromData(startSt, targetNames) {
  const ALG_DB = getAlgDB();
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
  const ALG_DB = getAlgDB();
  const cRes = insertCornersFromData(s, null);
  if (!cRes) return null;
  s = cRes.state;
  stages.push({ id: '2', title: '2. Góc tầng 1', moves: cRes.moves });
   // 3. Second layer edges
  const M_EDGES = [
    {
      idx: [23, 12], want: ['r', 'g'], pop: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
      cases: [{ uIdx: [19, 7], uWant: ['r', 'g'], seq: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'] },
      { uIdx: [10, 5], uWant: ['g', 'r'], seq: ["U'", "F'", 'U', 'F', 'U', 'R', "U'", "R'"] }]
    },
    {
      idx: [14, 48], want: ['g', 'o'], pop: ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R'],
      cases: [{ uIdx: [10, 5], uWant: ['g', 'o'], seq: ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R'] },
      { uIdx: [46, 1], uWant: ['o', 'g'], seq: ["U'", "R'", 'U', 'R', 'U', 'B', "U'", "B'"] }]
    },
    {
      idx: [50, 39], want: ['o', 'b'], pop: ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B'],
      cases: [{ uIdx: [46, 1], uWant: ['o', 'b'], seq: ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B'] },
      { uIdx: [37, 3], uWant: ['b', 'o'], seq: ["U'", "B'", 'U', 'B', 'U', 'L', "U'", "L'"] }]
    },
    {
      idx: [41, 21], want: ['b', 'r'], pop: ['U', 'F', "U'", "F'", "U'", "L'", 'U', 'L'],
      cases: [{ uIdx: [37, 3], uWant: ['b', 'r'], seq: ['U', 'F', "U'", "F'", "U'", "L'", 'U', 'L'] },
      { uIdx: [19, 7], uWant: ['r', 'b'], seq: ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"] }]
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
  const em = st => [st[19] === 'r', st[10] === 'g', st[46] === 'o', st[37] === 'b'];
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
    { idx: [8, 20, 9], want: ['y', 'r', 'g'], niklas: ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'] },
    { idx: [6, 38, 18], want: ['y', 'b', 'r'], niklas: ["U'", "L'", 'U', 'R', "U'", 'L', 'U', "R'"] },
    { idx: [0, 47, 36], want: ['y', 'o', 'b'], niklas: ['U', 'L', "U'", "R'", 'U', "L'", "U'", 'R'] },
    { idx: [2, 11, 45], want: ['y', 'g', 'o'], niklas: ["U'", "R'", 'U', 'L', "U'", 'R', 'U', "L'"] }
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
    cIdx: [29, 26, 15], cWant: ['w', 'r', 'g'], eIdx: [23, 12], eWant: ['r', 'g'],
    macros: [['U'], ["U'"], ['U2'], ['R', 'U', "R'"], ['R', "U'", "R'"], ['R', 'U2', "R'"], ["F'", "U'", 'F'], ["F'", 'U', 'F'], ["F'", 'U2', 'F']]
  },
  {
    cIdx: [27, 44, 24], cWant: ['w', 'b', 'r'], eIdx: [41, 21], eWant: ['b', 'r'],
    macros: [['U'], ["U'"], ['U2'], ['F', 'U', "F'"], ['F', "U'", "F'"], ['F', 'U2', "F'"], ["L'", "U'", 'L'], ["L'", 'U', 'L'], ["L'", 'U2', 'L']]
  },
  {
    cIdx: [33, 53, 42], cWant: ['w', 'o', 'b'], eIdx: [50, 39], eWant: ['o', 'b'],
    macros: [['U'], ["U'"], ['U2'], ['L', 'U', "L'"], ['L', "U'", "L'"], ['L', 'U2', "L'"], ["B'", "U'", 'B'], ["B'", 'U', 'B'], ["B'", 'U2', 'B']]
  },
  {
    cIdx: [35, 17, 51], cWant: ['w', 'g', 'o'], eIdx: [14, 48], eWant: ['g', 'o'],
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
  stages.push({ id: 'cfop-oll', title: '3. OLL (1-Look rút gọn / 2-Look dự phòng)', moves: ll.oll });
  stages.push({ id: 'cfop-pll', title: '4. PLL (Đầy đủ 21 công thức)', moves: ll.pll });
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
  const c3Res = insertCornersFromData(s, ['DFL', 'DBL', 'DBR']);
  if (!c3Res) return null;
  s = c3Res.state;
  const c3Moves = c3Res.moves;
  stages.push({ id: 'kh-c3', title: '2. 3 góc tầng 1 (chừa khe DFR)', moves: c3Moves });
   // Solve 3 middle edges (FL, BL, BR) by shifting the open DFR keyhole under each slot via D
  const khMid = [];
  const KH_SLOTS = [
    {
      eIdx: [41, 21], eWant: ['b', 'r'], dPre: ["D'"], dPost: ['D'],
      trigs: [["L'", "U'", 'L'], ["L'", 'U', 'L'], ["L'", 'U2', 'L'], ['F', 'U', "F'"], ['F', "U'", "F'"], ['F', 'U2', "F'"]]
    },
    {
      eIdx: [50, 39], eWant: ['o', 'b'], dPre: ['D2'], dPost: ['D2'],
      trigs: [["B'", "U'", 'B'], ["B'", 'U', 'B'], ["B'", 'U2', 'B'], ['L', 'U', "L'"], ['L', "U'", "L'"], ['L', 'U2', "L'"]]
    },
    {
      eIdx: [14, 48], eWant: ['g', 'o'], dPre: ['D'], dPost: ["D'"],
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
  const ALG_DB = getAlgDB();
  const c1Res = insertCornersFromData(s, null);
  if (!c1Res) return null;
  s = c1Res.state;
  const st1 = c1Res.moves;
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
    { idx: [23, 12], want: ['r', 'g'] }, { idx: [41, 21], want: ['b', 'r'] },
    { idx: [50, 39], want: ['o', 'b'] }, { idx: [14, 48], want: ['g', 'o'] }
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
  const D_LIST = [{ idx: [28, 25], want: ['w', 'r'] }, { idx: [32, 16], want: ['w', 'g'] }, { idx: [34, 52], want: ['w', 'o'] }, { idx: [30, 43], want: ['w', 'b'] }];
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
  const U_LIST = [{ idx: [7, 19], want: ['y', 'r'] }, { idx: [5, 10], want: ['y', 'g'] }, { idx: [1, 46], want: ['y', 'o'] }, { idx: [3, 37], want: ['y', 'b'] }];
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


// --- Shared helpers for ZZ, Petrus & Roux solvers ---
const _FB_FACES = new Set([18, 19, 20, 21, 22, 23, 24, 25, 26, 45, 46, 47, 48, 49, 50, 51, 52, 53]);
const _UD_FACES = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 27, 28, 29, 30, 31, 32, 33, 34, 35]);

function _isEdgeGood(s, i) {
  const [a, b] = ALL_EDGE_SLOTS[i];
  const c0 = s[a], c1 = s[b];
  const udIdx = (c0 === 'y' || c0 === 'w') ? 0 : (c1 === 'y' || c1 === 'w') ? 1 : -1;
  const primaryIdx = udIdx >= 0 ? udIdx : ((c0 === 'r' || c0 === 'o') ? 0 : 1);
  const primaryFace = primaryIdx === 0 ? a : b;
  const isUDSlot = i < 4 || i >= 8;
  return isUDSlot ? _UD_FACES.has(primaryFace) : _FB_FACES.has(primaryFace);
}

function _badEdgesList(s) {
  const bad = [];
  for (let i = 0; i < 12; i++) if (!_isEdgeGood(s, i)) bad.push(i);
  return bad;
}

function _eoMaskOf(s) {
  let mask = 0;
  for (let i = 0; i < 12; i++) if (!_isEdgeGood(s, i)) mask |= (1 << i);
  return mask;
}

function _bfsMoves(start, isDone, keyFn, moves, maxDepth) {
  if (isDone(start)) return [];
  const visited = new Set([keyFn(start)]);
  const q = [{ s: start, path: [] }];
  let head = 0;
  while (head < q.length) {
    const { s, path } = q[head++];
    if (path.length >= maxDepth) continue;
    const lastFace = path.length ? path[path.length - 1][0] : '';
    for (let i = 0; i < moves.length; i++) {
      const mv = moves[i];
      if (mv[0] === lastFace) continue;
      const ns = stepMove(s, mv);
      const np = path.concat(mv);
      if (isDone(ns)) return np;
      const k = keyFn(ns);
      if (!visited.has(k)) { visited.add(k); q.push({ s: ns, path: np }); }
    }
  }
  return null;
}

const _E_SOLVED = {
  UF: s => s[7] === 'y' && s[19] === 'r', UR: s => s[5] === 'y' && s[10] === 'g',
  UB: s => s[1] === 'y' && s[46] === 'o', UL: s => s[3] === 'y' && s[37] === 'b',
  FR: s => s[23] === 'r' && s[12] === 'g', BR: s => s[14] === 'g' && s[48] === 'o',
  BL: s => s[50] === 'o' && s[39] === 'b', FL: s => s[41] === 'b' && s[21] === 'r',
  DF: s => s[28] === 'w' && s[25] === 'r', DR: s => s[32] === 'w' && s[16] === 'g',
  DB: s => s[34] === 'w' && s[52] === 'o', DL: s => s[30] === 'w' && s[43] === 'b'
};

const _C_SOLVED = {
  DFR: s => s[29] === 'w' && s[26] === 'r' && s[15] === 'g',
  DFL: s => s[27] === 'w' && s[44] === 'b' && s[24] === 'r',
  DBL: s => s[33] === 'w' && s[53] === 'o' && s[42] === 'b',
  DBR: s => s[35] === 'w' && s[17] === 'g' && s[51] === 'o'
};

function _solveLLFromCross(sStart) {
  const ALG_DB = getAlgDB();
  let s = [...sStart];
  const isTopY = st => st.slice(0, 9).every(x => x === 'y');
  let oll = [];
  if (!isTopY(s)) {
    let best = null, bestSt = null, tmp = s;
    for (let u = 0; u < 4; u++) {
      const pre = minimalUMoves(u);
      for (const item of ALG_DB.OCLL_7) {
        const ns = runMoveList(tmp, item.alg);
        if (isTopY(ns)) {
          const cand = simplifyMoves([...pre, ...item.alg]);
          if (!best || cand.length < best.length) { best = cand; bestSt = ns; }
        }
      }
      tmp = stepMove(tmp, 'U');
    }
    if (!best) return null;
    s = bestSt; oll = best;
  }
  let pll = [];
  if (!s.every((v, i) => v === SOLVED[i])) {
    const directAuf = findUAlign(s, st => st.every((v, i) => v === SOLVED[i]));
    if (directAuf) {
      s = directAuf.state;
      pll = directAuf.moves;
    } else {
      let best = null, bestSt = null, tmp = s;
      for (let u = 0; u < 4; u++) {
        const pre = minimalUMoves(u);
        for (const item of ALG_DB.PLL_21) {
          const ns = runMoveList(tmp, item.alg);
          const auf = findUAlign(ns, st => st.every((v, i) => v === SOLVED[i]));
          if (auf) {
            const cand = simplifyMoves([...pre, ...item.alg, ...auf.moves]);
            if (!best || cand.length < best.length) { best = cand; bestSt = auf.state; }
          }
        }
        tmp = stepMove(tmp, 'U');
      }
      if (!best) return null;
      s = bestSt; pll = best;
    }
  }
  return { state: s, oll, pll };
}

// Method 5: ZZ (EOLine -> ZZF2L <R,U,L> -> OCLL -> Full 21 PLL)
function solveCubeZZ(initial) {
  let s = [...initial];
  const eoMoves = _eoMaskOf(s) === 0
    ? []
    : _bfsMoves(s, st => _eoMaskOf(st) === 0, _eoMaskOf, ALL18_MOVES, 8);
  if (!eoMoves) return null;
  s = runMoveList(s, eoMoves);

  const ZZ_EOLINE_MOVES = ['U', "U'", 'U2', 'D', "D'", 'D2', 'R', "R'", 'R2', 'L', "L'", 'L2', 'F2', 'B2'];
  const ZZ_RUL_MOVES = ['U', "U'", 'U2', 'R', "R'", 'R2', 'L', "L'", 'L2'];

  const mDF = _bfsMoves(s, _E_SOLVED.DF, st => findEdgeKey(st, ['w', 'r']) + '', ZZ_EOLINE_MOVES, 6);
  if (!mDF) return null;
  s = runMoveList(s, mDF); eoMoves.push(...mDF);
  const mDB = _bfsMoves(s, st => _E_SOLVED.DF(st) && _E_SOLVED.DB(st),
    st => findEdgeKey(st, ['w', 'r']) + ':' + findEdgeKey(st, ['w', 'o']), ZZ_EOLINE_MOVES, 6);
  if (!mDB) return null;
  s = runMoveList(s, mDB); eoMoves.push(...mDB);

  const f2lMoves = [];
  const mDL = _bfsMoves(s, st => _E_SOLVED.DF(st) && _E_SOLVED.DB(st) && _E_SOLVED.DL(st),
    st => findEdgeKey(st, ['w', 'b']) + '', ZZ_RUL_MOVES, 8);
  if (!mDL) return null;
  s = runMoveList(s, mDL); f2lMoves.push(...mDL);
  const mDR = _bfsMoves(s, st => _E_SOLVED.DF(st) && _E_SOLVED.DB(st) && _E_SOLVED.DL(st) && _E_SOLVED.DR(st),
    st => findEdgeKey(st, ['w', 'g']) + '', ZZ_RUL_MOVES, 8);
  if (!mDR) return null;
  s = runMoveList(s, mDR); f2lMoves.push(...mDR);

  const zzSlots = [
    { done: st => _E_SOLVED.FL(st) && _C_SOLVED.DFL(st), cWant: ['w', 'b', 'r'], eWant: ['b', 'r'] },
    { done: st => _E_SOLVED.BL(st) && _C_SOLVED.DBL(st), cWant: ['w', 'o', 'b'], eWant: ['o', 'b'] },
    { done: st => _E_SOLVED.FR(st) && _C_SOLVED.DFR(st), cWant: ['w', 'r', 'g'], eWant: ['r', 'g'] },
    { done: st => _E_SOLVED.BR(st) && _C_SOLVED.DBR(st), cWant: ['w', 'g', 'o'], eWant: ['g', 'o'] }
  ];
  const trigBySlot = [
    [["L'", 'U', 'L'], ["L'", "U'", 'L'], ["L'", 'U2', 'L']],
    [['L', 'U', "L'"], ['L', "U'", "L'"], ['L', 'U2', "L'"]],
    [['R', 'U', "R'"], ['R', "U'", "R'"], ['R', 'U2', "R'"]],
    [["R'", 'U', 'R'], ["R'", "U'", 'R'], ["R'", 'U2', 'R']]
  ];
  for (let i = 0; i < 4; i++) {
    const sl = zzSlots[i];
    const allowed = [['U'], ["U'"], ['U2']];
    for (let j = i; j < 4; j++) allowed.push(...trigBySlot[j]);
    const ms = bfsSolveMacros(s,
      st => sl.done(st),
      st => findCornerKey(st, sl.cWant) + ':' + findEdgeKey(st, sl.eWant),
      allowed, 6
    );
    if (!ms) return null;
    s = runMoveList(s, ms); f2lMoves.push(...ms);
  }
  const ll = _solveLLFromCross(s);
  if (!ll) return null;
  return [
    { id: 'zz-eoline', title: '1. EOLine (Định hướng 12 cạnh + DF/DB)', moves: simplifyMoves(eoMoves) },
    { id: 'zz-f2l', title: '2. ZZF2L (2 khối bên chỉ bằng R, U, L)', moves: simplifyMoves(f2lMoves) },
    { id: 'zz-ocll', title: '3. OCLL (Lật 4 góc vàng)', moves: simplifyMoves(ll.oll) },
    { id: 'zz-pll', title: '4. PLL (Hoán vị tầng cuối)', moves: simplifyMoves(ll.pll) }
  ];
}

// Method 6: Petrus (2x2x2 -> 2x2x3 -> EO -> F2L <R,U> -> OCLL + Full 21 PLL)
function solveCubePetrus(initial) {
  let s = [...initial];
  const b222Moves = [];
  const p1 = _bfsMoves(s, _E_SOLVED.DL, st => findEdgeKey(st, ['w', 'b']) + '', ALL18_MOVES, 6);
  if (!p1) return null;
  s = runMoveList(s, p1); b222Moves.push(...p1);
  const p2 = _bfsMoves(s, st => _E_SOLVED.DL(st) && _E_SOLVED.DB(st),
    st => findEdgeKey(st, ['w', 'b']) + ':' + findEdgeKey(st, ['w', 'o']), ALL18_MOVES, 6);
  if (!p2) return null;
  s = runMoveList(s, p2); b222Moves.push(...p2);

  const is222 = st => _E_SOLVED.DL(st) && _E_SOLVED.DB(st) && _C_SOLVED.DBL(st) && _E_SOLVED.BL(st);
  const p3a = _bfsMoves(s, st => _E_SOLVED.DL(st) && _E_SOLVED.DB(st) && _C_SOLVED.DBL(st),
    st => findEdgeKey(st, ['w', 'b']) + ':' + findEdgeKey(st, ['w', 'o']) + ':' + findCornerKey(st, ['w', 'o', 'b']),
    ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2', 'L', "L'", 'L2', 'B', "B'", 'B2'], 6);
  if (!p3a) return null;
  s = runMoveList(s, p3a); b222Moves.push(...p3a);
  const p3b = bfsSolveMacros(s, is222, st => findEdgeKey(st, ['o', 'b']) + '', [
    ['U'], ["U'"], ['U2'], ['R'], ["R'"], ['R2'], ['F'], ["F'"], ['F2'],
    ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B'],
    ["U'", "B'", 'U', 'B', 'U', 'L', "U'", "L'"],
    ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
    ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R']
  ], 5);
  if (!p3b) return null;
  s = runMoveList(s, p3b); b222Moves.push(...p3b);

  const b223Moves = [];
  const pDF = _bfsMoves(s, st => is222(st) && _E_SOLVED.DF(st),
    st => findEdgeKey(st, ['w', 'r']) + '', ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2'], 6);
  if (!pDF) return null;
  s = runMoveList(s, pDF); b223Moves.push(...pDF);
  const pDFLc = _bfsMoves(s, st => is222(st) && _E_SOLVED.DF(st) && _C_SOLVED.DFL(st),
    st => findEdgeKey(st, ['w', 'r']) + ':' + findCornerKey(st, ['w', 'b', 'r']),
    ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2'], 6);
  if (!pDFLc) return null;
  s = runMoveList(s, pDFLc); b223Moves.push(...pDFLc);
  const is223 = st => is222(st) && _E_SOLVED.DF(st) && _C_SOLVED.DFL(st) && _E_SOLVED.FL(st);
  const pFLe = bfsSolveMacros(s, is223, st => findEdgeKey(st, ['b', 'r']) + '', [
    ['U'], ["U'"], ['U2'], ['R'], ["R'"], ['R2'],
    ['U', 'F', "U'", "F'", "U'", "L'", 'U', 'L'],
    ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"],
    ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
    ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R']
  ], 5);
  if (!pFLe) return null;
  s = runMoveList(s, pFLe); b223Moves.push(...pFLe);

  const eoMoves = [];
  const eoMacros = [
    ['U'], ["U'"], ['U2'], ['R'], ["R'"], ['R2'],
    ['F', 'U', "F'"], ['F', "U'", "F'"], ['F', 'U2', "F'"],
    ["F'", "U'", 'F'], ["F'", 'U', 'F'], ["F'", 'U2', 'F']
  ];
  for (let guard = 0; guard < 8; guard++) {
    const b = _badEdgesList(s);
    if (b.length === 0) break;
    let step = bfsSolveMacros(s, st => is223(st) && _badEdgesList(st).length < b.length,
      st => _badEdgesList(st).join(','), eoMacros, 4);
    if (!step) {
      step = bfsSolveMacros(s, st => is223(st) && _badEdgesList(st).length === 4,
        st => _badEdgesList(st).join(','), eoMacros, 4);
    }
    if (!step) return null;
    s = runMoveList(s, step); eoMoves.push(...step);
  }
  if (_badEdgesList(s).length !== 0) return null;

  const f2lMoves = [];
  const mDR = _bfsMoves(s, st => is223(st) && _E_SOLVED.DR(st),
    st => findEdgeKey(st, ['w', 'g']) + '', ['U', "U'", 'U2', 'R', "R'", 'R2'], 6);
  if (!mDR) return null;
  s = runMoveList(s, mDR); f2lMoves.push(...mDR);
  const mFR = bfsSolveMacros(s, st => is223(st) && _E_SOLVED.DR(st) && _C_SOLVED.DFR(st) && _E_SOLVED.FR(st),
    st => findCornerKey(st, ['w', 'r', 'g']) + ':' + findEdgeKey(st, ['r', 'g']),
    [['U'], ["U'"], ['U2'], ['R', 'U', "R'"], ['R', "U'", "R'"], ['R', 'U2', "R'"], ["R'", 'U', 'R'], ["R'", "U'", 'R'], ["R'", 'U2', 'R']], 6);
  if (!mFR) return null;
  s = runMoveList(s, mFR); f2lMoves.push(...mFR);
  const mBR = bfsSolveMacros(s, st => is223(st) && _E_SOLVED.DR(st) && _C_SOLVED.DFR(st) && _E_SOLVED.FR(st) && _C_SOLVED.DBR(st) && _E_SOLVED.BR(st),
    st => findCornerKey(st, ['w', 'g', 'o']) + ':' + findEdgeKey(st, ['g', 'o']),
    [['U'], ["U'"], ['U2'], ["R'", 'U', 'R'], ["R'", "U'", 'R'], ["R'", 'U2', 'R']], 6);
  if (!mBR) return null;
  s = runMoveList(s, mBR); f2lMoves.push(...mBR);

  const ll = _solveLLFromCross(s);
  if (!ll) return null;
  return [
    { id: 'petrus-222', title: '1. Khối 2×2×2 (DBL)', moves: simplifyMoves(b222Moves) },
    { id: 'petrus-223', title: '2. Mở rộng khối 2×2×3', moves: simplifyMoves(b223Moves) },
    { id: 'petrus-eo', title: '3. Định hướng cạnh còn lại (EO)', moves: simplifyMoves(eoMoves) },
    { id: 'petrus-f2l', title: '4. Hoàn thiện F2L chỉ bằng R, U', moves: simplifyMoves(f2lMoves) },
    { id: 'petrus-ll', title: '5. Tầng cuối (OCLL + PLL)', moves: simplifyMoves([...ll.oll, ...ll.pll]) }
  ];
}

// Method 7: Roux (First Block -> Second Block <R,U,M> -> CMLL -> LSE <M,U>)
function solveCubeRoux(initial) {
  const ALG_DB = getAlgDB();
  let s = [...initial];
  const fbMoves = [];
  const pDL = _bfsMoves(s, _E_SOLVED.DL, st => findEdgeKey(st, ['w', 'b']) + '', ALL18_MOVES, 6);
  if (!pDL) return null;
  s = runMoveList(s, pDL); fbMoves.push(...pDL);

  const isDFL = st => _E_SOLVED.DL(st) && _C_SOLVED.DFL(st) && _E_SOLVED.FL(st);
  const pDFLc = _bfsMoves(s, st => _E_SOLVED.DL(st) && _C_SOLVED.DFL(st),
    st => findEdgeKey(st, ['w', 'b']) + ':' + findCornerKey(st, ['w', 'b', 'r']),
    ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2', 'L', "L'", 'L2', 'B', "B'", 'B2'], 6);
  if (!pDFLc) return null;
  s = runMoveList(s, pDFLc); fbMoves.push(...pDFLc);
  const pFLe = bfsSolveMacros(s, isDFL, st => findEdgeKey(st, ['b', 'r']) + ':' + findCornerKey(st, ['w', 'b', 'r']), [
    ['U'], ["U'"], ['U2'], ['R'], ["R'"], ['R2'], ['B'], ["B'"], ['B2'], ['M'], ["M'"], ['M2'],
    ['U', 'F', "U'", "F'", "U'", "L'", 'U', 'L'],
    ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"],
    ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
    ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B']
  ], 5);
  if (!pFLe) return null;
  s = runMoveList(s, pFLe); fbMoves.push(...pFLe);

  const isFB = st => isDFL(st) && _C_SOLVED.DBL(st) && _E_SOLVED.BL(st);
  const pDBLc = _bfsMoves(s, st => isDFL(st) && _C_SOLVED.DBL(st),
    st => findCornerKey(st, ['w', 'o', 'b']) + '',
    ['U', "U'", 'U2', 'R', "R'", 'R2', 'B', "B'", 'B2', 'L', "L'", 'L2'], 6);
  if (!pDBLc) return null;
  s = runMoveList(s, pDBLc); fbMoves.push(...pDBLc);
  const pBLe = bfsSolveMacros(s, isFB, st => findEdgeKey(st, ['o', 'b']) + ':' + findCornerKey(st, ['w', 'o', 'b']), [
    ['U'], ["U'"], ['U2'], ['R'], ["R'"], ['R2'], ['M'], ["M'"], ['M2'],
    ['U', 'L', "U'", "L'", "U'", "B'", 'U', 'B'],
    ["U'", "B'", 'U', 'B', 'U', 'L', "U'", "L'"],
    ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
    ['U', 'B', "U'", "B'", "U'", "R'", 'U', 'R']
  ], 5);
  if (!pBLe) return null;
  s = runMoveList(s, pBLe); fbMoves.push(...pBLe);

  const sbMoves = [];
  const RUM = ['R', "R'", 'R2', 'U', "U'", 'U2', 'M', "M'", 'M2'];
  const pDR = _bfsMoves(s, st => isFB(st) && _E_SOLVED.DR(st) && st[4] === 'y',
    st => findEdgeKey(st, ['w', 'g']) + ':' + st[4], RUM, 6);
  if (!pDR) return null;
  s = runMoveList(s, pDR); sbMoves.push(...pDR);

  const isFR = st => isFB(st) && _E_SOLVED.DR(st) && st[4] === 'y' && _C_SOLVED.DFR(st) && _E_SOLVED.FR(st);
  const isSB = st => isFR(st) && _C_SOLVED.DBR(st) && _E_SOLVED.BR(st);
  const RUM_SB_MACROS = [
    ['U'], ["U'"], ['U2'], ['R'], ["R'"], ['R2'], ['M'], ["M'"], ['M2'],
    ['R', 'U', "R'"], ['R', "U'", "R'"], ['R', 'U2', "R'"],
    ["R'", 'U', 'R'], ["R'", "U'", 'R'], ["R'", 'U2', 'R'],
    ['M', 'U', "M'"], ['M', "U'", "M'"], ["M'", 'U', 'M'], ["M'", "U'", 'M']
  ];
  const pDFRc = _bfsMoves(s, st => isFB(st) && _E_SOLVED.DR(st) && st[4] === 'y' && _C_SOLVED.DFR(st),
    st => findCornerKey(st, ['w', 'r', 'g']) + ':' + findEdgeKey(st, ['w', 'g']) + ':' + st[4],
    ['R', "R'", 'R2', 'U', "U'", 'U2'], 10);
  if (!pDFRc) return null;
  s = runMoveList(s, pDFRc); sbMoves.push(...pDFRc);
  const pFRe = bfsSolveMacros(s, isFR,
    st => findEdgeKey(st, ['r', 'g']) + ':' + findEdgeKey(st, ['w', 'g']) + ':' + st[4] + ':' + findCornerKey(st, ['w', 'r', 'g']),
    RUM_SB_MACROS, 6);
  if (!pFRe) return null;
  s = runMoveList(s, pFRe); sbMoves.push(...pFRe);

  const pDBRc = _bfsMoves(s, st => isFR(st) && _C_SOLVED.DBR(st),
    st => findCornerKey(st, ['w', 'g', 'o']) + ':' + findEdgeKey(st, ['w', 'g']) + ':' + findEdgeKey(st, ['r', 'g']) + ':' + st[4],
    ['R', "R'", 'R2', 'U', "U'", 'U2'], 10);
  if (!pDBRc) return null;
  s = runMoveList(s, pDBRc); sbMoves.push(...pDBRc);
  const pBRe = bfsSolveMacros(s, isSB,
    st => findEdgeKey(st, ['g', 'o']) + ':' + findEdgeKey(st, ['w', 'g']) + ':' + st[4] + ':' + findCornerKey(st, ['w', 'g', 'o']),
    RUM_SB_MACROS, 7);
  if (!pBRe) return null;
  s = runMoveList(s, pBRe); sbMoves.push(...pBRe);

  const cmllMoves = [];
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
    s = bestSt; cmllMoves.push(...best);
  }
  const cornersAligned = st => st[18] === st[20] && st[9] === st[11] && st[45] === st[47] && st[36] === st[38];
  if (!cornersAligned(s)) {
    const T_PERM = ALG_DB.PLL_21.find(x => x.id === 'T').alg;
    const Y_PERM = ALG_DB.PLL_21.find(x => x.id === 'Y').alg;
    const head = findUAlign(s, st => st[36] === st[38]);
    if (head) { s = runMoveList(head.state, T_PERM); cmllMoves.push(...head.moves, ...T_PERM); }
    else { s = runMoveList(s, Y_PERM); cmllMoves.push(...Y_PERM); }
  }
  const aufC = findUAlign(s, st => st[20] === 'r');
  if (aufC) { s = aufC.state; cmllMoves.push(...aufC.moves); }

  const MU = ['M', "M'", 'M2', 'U', "U'", 'U2'];
  const lseMoves = [];
  const isLseSolved = st => st.every((v, i) => v === SOLVED[i]);
  const lseEdgeKey = st => [st[1], st[3], st[5], st[7], st[19], st[10], st[46], st[37], st[28], st[25], st[34], st[52], st[4], st[22]].join('');
  const isLseEO = st => {
    const ud = c => c === 'y' || c === 'w';
    return (st[4] === 'y' || st[4] === 'w')
      && ud(st[1]) && ud(st[3]) && ud(st[5]) && ud(st[7]) && ud(st[28]) && ud(st[34]);
  };
  const mEO = _bfsMoves(s, isLseEO,
    st => [st[1], st[3], st[5], st[7], st[28], st[34], st[4], st[22]].map(c => c === 'y' || c === 'w' ? 1 : 0).join('') + ':' + st[4] + st[22],
    MU, 11);
  if (!mEO) return null;
  s = runMoveList(s, mEO); lseMoves.push(...mEO);

  const isULURWithCorners = st => isLseEO(st) && st[3] === 'y' && st[5] === 'y' && st[37] === st[36] && st[10] === st[9];
  const mULUR = _bfsMoves(s, isULURWithCorners, lseEdgeKey, MU, 10);
  if (mULUR) { s = runMoveList(s, mULUR); lseMoves.push(...mULUR); }
  const aufLse = findUAlign(s, st => st[20] === 'r');
  if (aufLse) { s = aufLse.state; lseMoves.push(...aufLse.moves); }

  const MU_END = ['M', "M'", 'M2', 'U2'];
  let mEnd = _bfsMoves(s, isLseSolved, lseEdgeKey, MU_END, 12);
  if (!mEnd) {
    const M_H = ['M2', 'U', 'M2', 'U2', 'M2', 'U', 'M2'];
    const sh = runMoveList(s, M_H);
    const tail = _bfsMoves(sh, isLseSolved, lseEdgeKey, MU_END, 10)
      || _bfsMoves(sh, isLseSolved, lseEdgeKey, ['M2', 'U', "U'", 'U2'], 10);
    if (tail) mEnd = [...M_H, ...tail];
  }
  if (!mEnd) mEnd = _bfsMoves(s, isLseSolved, lseEdgeKey, MU, 12);
  if (!mEnd) {
    const M_SWAP = ['M2', 'U2', 'M2', 'U', 'M2', 'U2', 'M2', 'U'];
    const sw = runMoveList(s, M_SWAP);
    const tail = _bfsMoves(sw, isLseSolved, lseEdgeKey, MU_END, 10);
    if (tail) mEnd = [...M_SWAP, ...tail];
  }
  if (!mEnd) return null;
  s = runMoveList(s, mEnd); lseMoves.push(...mEnd);
  if (!isLseSolved(s)) return null;

  return [
    { id: 'roux-fb', title: '1. First Block (Khối 1×2×3 bên Trái)', moves: simplifyMoves(fbMoves) },
    { id: 'roux-sb', title: '2. Second Block (Khối 1×2×3 bên Phải)', moves: simplifyMoves(sbMoves) },
    { id: 'roux-cmll', title: '3. CMLL (Giải 4 góc tầng trên)', moves: simplifyMoves(cmllMoves) },
    { id: 'roux-lse', title: '4. LSE (Giải 6 cạnh cuối bằng M, U)', moves: simplifyMoves(lseMoves) }
  ];
}
