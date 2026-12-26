# Rubik 3x3 Studio

Bộ tài liệu tự học và công cụ mô phỏng giải Rubik 3x3 tương tác 3D (chạy offline trực tiếp trên trình duyệt, sử dụng 100% đường dẫn tương đối).

## Mở nhanh
- Mở **`index.html`** để chọn nhanh giữa 3 phân hệ:
  1. `curriculum.html` — Giáo trình 10 chương (+ Quy ước &amp; Phụ lục) từ Beginner đến Speedcubing, có 99 nút Demo 3D dạng popup.
  2. `guide.html` — Tài liệu hướng dẫn trực quan theo nguyên lý & suy luận (SVG 3D).
  3. `sim3d/rubik_3d_simulator_solver.html` — Module Mô phỏng 3D & Bộ giải khối mẫu độc lập (hỗ trợ `?embed=1`, `?demo=1`, `?method=lbl|cfop|keyhole|corners|zz|petrus|roux`, `?scramble=...`).

## Cấu trúc thư mục
```text
├── index.html
├── curriculum.html
├── guide.html
├── sim3d/
│   └── rubik_3d_simulator_solver.html
├── css/
│   ├── common.css
│   └── curriculum.css
├── js/
│   ├── core/
│   │   ├── cube_engine.js      # Trạng thái 54 sticker, stepMove, simplifyMoves, validateCubeState
│   │   └── alg_data.js         # Bộ công thức chuẩn (LBL, EOLL, OCLL_7, OLL, PLL_21)
│   ├── solvers/
│   │   ├── solver_methods.js   # LBL, CFOP, Keyhole, Corners-First, ZZ, Petrus, Roux
│   │   └── solver_notes.js     # Giải thích từng phương pháp & từng giai đoạn
│   └── ui/
│       ├── svg_iso.js          # Bộ vẽ khối 3D isometric SVG dùng chung
│       ├── sim3d_app.js        # Điều khiển 3D, bản trải 2D và playback từng bước
│       ├── curriculum_app.js   # Scrollspy, checklist localStorage và popup Demo 3D
│       └── sidebar_nav.js      # Thu gọn / mở rộng menu điều hướng & scrollspy dùng chung
├── todo/
│   └── roux-solver.md          # Ghi chú kế hoạch tích hợp solver Roux
└── tests/
    └── verify_all.js           # Kiểm thử tự động bằng Node.js
```

## Kiểm thử (tùy chọn, cần Node.js)
```bash
node tests/verify_all.js
```
