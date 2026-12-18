/**
 * Bộ dữ liệu công thức Rubik 3x3 chuẩn quốc tế (thuần 6 mặt U, D, R, L, F, B)
 * Quy ước hệ trục chuẩn của ứng dụng:
 *   U = Vàng (y), F = Đỏ (r), R = Xanh dương (b), D = Trắng (w), L = Xanh lá (g), B = Cam (o)
 */
(function (global) {
  'use strict';

  const RUBIK_ALG_DATA = {
    meta: {
      version: '1.0.0',
      notation: 'Singmaster 6-face (U, D, R, L, F, B)',
      sources: ['Speedsolving Wiki', 'J Perm CFOP/PLL/OLL', 'CubeSkills']
    },

    // 1. Góc tầng 1 (LBL / Keyhole): thay cho vòng lặp R U R' U' tối đa 5 lần (20 bước)
    // Mỗi góc có 3 hướng khi đang ở vị trí U phía trên khe D:
    //   upTop: màu Trắng hướng lên U -> 7 bước
    //   upSideA: màu Trắng hướng về mặt thứ 2 -> 3 bước
    //   upSideB: màu Trắng hướng về mặt thứ 3 -> 4 bước (hoặc 3 bước)
    LBL_CORNER_INSERTS: [
      {
        name: 'DFR', dIdx: [29, 26, 15], uIdx: [8, 20, 9], want: ['w', 'r', 'b'],
        pop: ['R', 'U', "R'"],
        insertByWhitePos: {
          0: ['R', 'U2', "R'", "U'", 'R', 'U', "R'"], // White on U (idx 8)
          1: ['U', 'R', "U'", "R'"],                   // White on F (idx 20)
          2: ['R', 'U', "R'"]                          // White on R (idx 9)
        }
      },
      {
        name: 'DFL', dIdx: [27, 44, 24], uIdx: [6, 38, 18], want: ['w', 'g', 'r'],
        pop: ["L'", "U'", 'L'],
        insertByWhitePos: {
          0: ["L'", 'U2', 'L', 'U', "L'", "U'", 'L'], // White on U (idx 6)
          1: ["L'", "U'", 'L'],                        // White on L (idx 38)
          2: ["U'", "L'", 'U', 'L']                    // White on F (idx 18)
        }
      },
      {
        name: 'DBL', dIdx: [33, 53, 42], uIdx: [0, 47, 36], want: ['w', 'o', 'g'],
        pop: ["B'", "U'", 'B'],
        insertByWhitePos: {
          0: ["B'", 'U2', 'B', 'U', "B'", "U'", 'B'], // White on U (idx 0)
          1: ["B'", "U'", 'B'],                        // White on B (idx 47)
          2: ["U'", "B'", 'U', 'B']                    // White on L (idx 36)
        }
      },
      {
        name: 'DBR', dIdx: [35, 17, 51], uIdx: [2, 11, 45], want: ['w', 'b', 'o'],
        pop: ["R'", "U'", 'R'],
        insertByWhitePos: {
          0: ["R'", 'U2', 'R', 'U', "R'", "U'", 'R'], // White on U (idx 2)
          1: ["R'", "U'", 'R'],                        // White on R (idx 11)
          2: ["U'", "R'", 'U', 'R']                    // White on B (idx 45)
        }
      }
    ],

    // 2. EOLL - Dấu thập vàng (3 mẫu chuẩn)
    EOLL_CROSS: {
      line: ['F', 'R', 'U', "R'", "U'", "F'"],
      lShape: ['F', 'U', 'R', "U'", "R'", "F'"], // L ở vị trí 9h và 12h (u1 && u3)
      dot: ['F', 'R', 'U', "R'", "U'", "F'", 'U2', 'F', 'U', 'R', "U'", "R'", "F'"]
    },

    // 3. OCLL - 7 công thức lật góc tầng cuối (chuần 6 mặt, bảo toàn F2L)
    OCLL_7: [
      { id: 'OLL-27', name: 'Sune',       alg: ['R', 'U', "R'", 'U', 'R', 'U2', "R'"] },
      { id: 'OLL-26', name: 'Antisune',   alg: ['R', 'U2', "R'", "U'", 'R', "U'", "R'"] },
      { id: 'OLL-21', name: 'H (Cross)',  alg: ['R', 'U', "R'", 'U', 'R', "U'", "R'", 'U', 'R', 'U2', "R'"] },
      { id: 'OLL-22', name: 'Pi',         alg: ['R', 'U2', 'R2', "U'", 'R2', "U'", 'R2', 'U2', 'R'] },
      { id: 'OLL-23', name: 'Headlights', alg: ['R2', 'D', "R'", 'U2', 'R', "D'", "R'", 'U2', "R'"] },
      { id: 'OLL-24', name: 'T',          alg: ['L', 'F', "R'", "F'", "L'", 'F', 'R', "F'"] },
      { id: 'OLL-25', name: 'Bowtie',     alg: ['F', "R'", "F'", 'L', 'F', 'R', "F'", "L'"] }
    ],

    // 4. OLL phổ biến 1-Look (bổ sung cho CFOP khi gặp các mẫu hay gặp như T, Small L, Square, Fish, Line)
    OLL_COMMON: [
      { id: 'OLL-33', name: 'T-Shape 1',  alg: ['R', 'U', "R'", "U'", "R'", 'F', 'R', "F'"] },
      { id: 'OLL-37', name: 'Fish/Mount', alg: ['F', "R'", "F'", 'R', 'U', 'R', "U'", "R'"] },
      { id: 'OLL-45', name: 'T-Shape 2',  alg: ['F', 'R', 'U', "R'", "U'", "F'"] },
      { id: 'OLL-44', name: 'P-Shape',    alg: ['F', 'U', 'R', "U'", "R'", "F'"] },
      { id: 'OLL-31', name: 'P-Inv',      alg: ["R'", "U'", 'F', 'U', 'R', "U'", "R'", "F'", 'R'] },
      { id: 'OLL-32', name: 'P-Mirror',   alg: ['L', 'U', "F'", "U'", "L'", 'U', 'L', 'F', "L'"] },
      { id: 'OLL-35', name: 'Fish-2',     alg: ['R', 'U2', 'R2', 'F', 'R', "F'", 'R', 'U2', "R'"] },
      { id: 'OLL-46', name: 'C-Shape',    alg: ["R'", "U'", "R'", 'F', 'R', "F'", 'U', 'R'] },
      { id: 'OLL-48', name: 'Awkward-1',  alg: ['F', 'R', 'U', "R'", "U'", 'R', 'U', "R'", "U'", "F'"] },
      { id: 'OLL-51', name: 'Line-2',     alg: ['F', 'U', 'R', "U'", "R'", 'U', 'R', "U'", "R'", "F'"] },
      { id: 'OLL-9',  name: 'Fish-3',     alg: ['R', 'U', "R'", "U'", "R'", 'F', 'R2', 'U', "R'", "U'", "F'"] },
      { id: 'OLL-10', name: 'Fish-4',     alg: ['R', 'U', "R'", 'U', "R'", 'F', 'R', "F'", 'R', 'U2', "R'"] },
      { id: 'OLL-14', name: 'Fish-5',     alg: ["R'", 'F', 'R', 'U', "R'", "F'", 'R', 'F', "U'", "F'"] },
      { id: 'OLL-18', name: 'Crown',      alg: ['R', 'U2', 'R2', 'F', 'R', "F'", 'U2', "R'", 'F', 'R', "F'"] }
    ],

    // 5. Đầy đủ 21 PLL chuẩn quốc tế (thuần 6 mặt, bảo toàn 6 tâm)
    PLL_21: [
      // 4 Edges-only
      { id: 'Ua', group: 'Edges', alg: ['R2', "U'", "R'", "U'", 'R', 'U', 'R', 'U', 'R', "U'", 'R'] },
      { id: 'Ub', group: 'Edges', alg: ["R'", 'U', "R'", "U'", "R'", "U'", "R'", 'U', 'R', 'U', 'R2'] },
      { id: 'H',  group: 'Edges', alg: ['R2', 'U2', 'R', 'U2', 'R2', 'U2', 'R2', 'U2', 'R', 'U2', 'R2'] },
      { id: 'Z',  group: 'Edges', alg: ["R'", "U'", 'R', "U'", 'R', 'U', 'R', "U'", "R'", 'U', 'R', 'U', 'R2', "U'", "R'"] },
      // 3 Corners-only
      { id: 'Aa', group: 'Corners', alg: ["R'", 'F', "R'", 'B2', 'R', "F'", "R'", 'B2', 'R2'] },
      { id: 'Ab', group: 'Corners', alg: ['R2', 'B2', 'R', 'F', "R'", 'B2', 'R', "F'", 'R'] },
      { id: 'E',  group: 'Corners', alg: ['R', "B'", "R'", 'F', 'R', 'B', "R'", "F'", 'R', 'B', "R'", 'F', 'R', "B'", "R'", "F'"] },
      // 6 Adjacent Corner Swaps
      { id: 'T',  group: 'Adj', alg: ['R', 'U', "R'", "U'", "R'", 'F', 'R2', "U'", "R'", "U'", 'R', 'U', "R'", "F'"] },
      { id: 'Jb', group: 'Adj', alg: ['R', 'U', "R'", "F'", 'R', 'U', "R'", "U'", "R'", 'F', 'R2', "U'", "R'"] },
      { id: 'Ja', group: 'Adj', alg: ["R'", 'U', "L'", 'U2', 'R', "U'", "R'", 'U2', 'R', 'L'] },
      { id: 'F',  group: 'Adj', alg: ["R'", "U'", "F'", 'R', 'U', "R'", "U'", "R'", 'F', 'R2', "U'", "R'", "U'", 'R', 'U', "R'", 'U', 'R'] },
      { id: 'Ra', group: 'Adj', alg: ['R', "U'", "R'", "U'", 'R', 'U', 'R', 'D', "R'", "U'", 'R', "D'", "R'", 'U2', "R'"] },
      { id: 'Rb', group: 'Adj', alg: ["R'", 'U2', 'R', 'U2', "R'", 'F', 'R', 'U', "R'", "U'", "R'", "F'", 'R2'] },
      // 4 Diagonal Corner Swaps
      { id: 'Y',  group: 'Diag', alg: ['F', 'R', "U'", "R'", "U'", 'R', 'U', "R'", "F'", 'R', 'U', "R'", "U'", "R'", 'F', 'R', "F'"] },
      { id: 'V',  group: 'Diag', alg: ["R'", 'U', "R'", "U'", "B'", "R'", 'B2', "U'", "B'", 'U', "B'", 'R', 'B', 'R'] },
      { id: 'Na', group: 'Diag', alg: ['R', 'U', "R'", 'U', 'R', 'U', "R'", "F'", 'R', 'U', "R'", "U'", "R'", 'F', 'R2', "U'", "R'", 'U2', 'R', "U'", "R'"] },
      { id: 'Nb', group: 'Diag', alg: ["R'", 'U', 'R', "U'", "R'", "F'", "U'", 'F', 'R', 'U', "R'", 'F', "R'", "F'", 'R', "U'", 'R'] },
      // 4 G-Perms (thuần R, U, D - không rotation)
      { id: 'Ga', group: 'G', alg: ['R2', 'U', "R'", 'U', "R'", "U'", 'R', "U'", 'R2', 'D', "U'", "R'", 'U', 'R', "D'"] },
      { id: 'Gb', group: 'G', alg: ["F'", "U'", 'F', 'R2', 'D', "B'", 'U', 'B', "U'", 'B', "D'", 'R2'] },
      { id: 'Gc', group: 'G', alg: ['R2', "U'", 'R', "U'", 'R', 'U', "R'", 'U', 'R2', "D'", 'U', 'R', "U'", "R'", 'D'] },
      { id: 'Gd', group: 'G', alg: ['R', 'U', "R'", "U'", 'D', 'R2', "U'", 'R', "U'", "R'", 'U', "R'", 'U', 'R2', "D'"] }
    ]
  };

  global.RUBIK_ALG_DATA = RUBIK_ALG_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
