# TODO: Tích hợp solver Roux vào mô phỏng 3D

## Mục tiêu

Thêm Roux như một phương pháp giải thực sự trong dropdown **Chọn phương pháp giải**. Solver phải giải được trạng thái cube hợp lệ bất kỳ, phát được từng bước trên mô hình 3D, và không chỉ đổi nhãn các bước của solver LBL/CFOP.

Hiện dropdown trong [`sim3d/rubik_3d_simulator_solver.html`](../sim3d/rubik_3d_simulator_solver.html) chỉ có LBL, CFOP, Keyhole và Corners-First. Điều phối solver nằm trong [`js/ui/sim3d_app.js`](../js/ui/sim3d_app.js); các solver hiện có nằm trong [`js/solvers/solver_methods.js`](../js/solvers/solver_methods.js). Chưa có mã Roux từ nguồn MIT được chép vào project.

## Cách solver Roux tham khảo hoạt động

Solver chia bài toán thành bốn giai đoạn và kiểm tra điều kiện cuối mỗi giai đoạn:

1. **First Block:** dựng block 1×2×3 bên trái, gồm các cạnh DL/FL/BL và góc DLF/DBL. Tìm đường trên các lượt 18 mặt ngoài.
2. **Second Block:** dựng block bên phải, gồm DR/FR/BR và DFR/DRB, bằng R/U/M trong khi giữ First Block nguyên vẹn; cuối giai đoạn căn chỉnh lại tâm.
3. **CMLL:** giải bốn góc tầng trên bằng một trong 42 thuật toán CMLL, đồng thời giữ hai block.
4. **LSE:** giải sáu cạnh còn lại chỉ với M/U, chia thành định hướng cạnh, đưa hai cạnh bên về vị trí, rồi hoàn tất các cạnh giữa.

Solver tham khảo dùng trạng thái cubie `{cp, co, ep, eo}` (hoán vị/hướng góc và cạnh). Các bảng block lưu khoảng cách modulo 3 bằng 2 bit mỗi trạng thái; solver chọn nước giảm khoảng cách về đích. Bảng LSE định hướng bao phủ 737,280 mã, trong đó 184,320 trạng thái đạt được. Hai bảng LSE cuối được dựng khi khởi tạo.

## Nguồn tham khảo và license

- Repository: [xiaolai/cubus](https://github.com/xiaolai/cubus)
- Bản đã xem: [solver Roux](https://github.com/xiaolai/cubus/blob/d34eb5c556e52ec4e3d9e207efcf84ac2d348663/apps/web/lib/methods/roux.js)
- License nguồn: MIT. Khi tích hợp, giữ lại license và attribution tương ứng; không tải code động từ GitHub/CDN trong lúc chạy.
- File nguồn liên quan trong repository tham khảo:
  - `apps/web/lib/methods/roux.js`
  - `apps/web/lib/methods/roux-blocks.js`
  - `apps/web/lib/methods/roux-build.js`
  - `apps/web/lib/methods/roux-load.js`
  - `apps/web/lib/methods/roux-tables.js`
  - `apps/web/lib/data/cmll-algs.js`
  - `apps/web/lib/data/roux-manifest.js`

Ba bảng nhị phân đi kèm có kích thước:

| Bảng | Bytes | Mục đích |
|---|---:|---|
| `first-block.bin` | 1,330,560 | Dựng First Block |
| `second-block.bin` | 272,160 | Dựng Second Block |
| `lse-orient.bin` | 184,320 | Định hướng sáu cạnh cuối |

Hai bảng nhỏ cho các pha LSE còn lại được dựng lúc khởi tạo. Bảng tải lên cần được kiểm tra kích thước và checksum như loader nguồn.

## Việc cần làm khi triển khai

- [ ] Chốt phạm vi mã MIT cần vendoring; ghi rõ attribution/license trong project.
- [ ] Viết adapter chuyển trạng thái 54 sticker của project sang `{cp, co, ep, eo}` và ngược lại. Kiểm tra quy ước hướng cạnh/góc; không giả định thứ tự màu hay mặt của hai project giống nhau.
- [ ] Đối chiếu quy ước M-slice của solver với engine hiện tại. Engine project giữ tâm cố định và xoay sticker cạnh lớp giữa; solver Roux có khái niệm frame/hold và căn chỉnh tâm ở ranh giới phase.
- [ ] Hỗ trợ đầy đủ ký hiệu nước xoay mà các bước Roux có thể trả về, bao gồm M, M2 và các lượt wide như `r`/`r'` nếu repertoire CMLL sử dụng. Đồng bộ engine trạng thái, animation 3D, undo/playback và parser.
- [ ] Chọn cách nạp bảng tương thích với cách mở trang hiện tại. Trang dùng đường dẫn tương đối và có thể được mở bằng `file://`; không mặc định `fetch()` file nhị phân hoạt động dưới `file://`. Có thể cần nhúng/đóng gói bảng hoặc chuyển sang luồng phục vụ cục bộ.
- [ ] Chuẩn hóa đầu ra Roux thành danh sách stage mà UI hiện tại đọc được; giữ tên/giải thích riêng cho First Block, Second Block, CMLL và LSE.
- [ ] Chỉ thêm option Roux vào dropdown sau khi solver đã nối end-to-end và báo lỗi trạng thái không hợp lệ rõ ràng.

## Kiểm thử chấp nhận

- [ ] Trạng thái solved trả về lời giải rỗng hoặc stage rỗng hợp lệ.
- [ ] Nhiều scramble ngẫu nhiên hợp lệ được giải và chạy toàn bộ lời giải thì khớp chính xác trạng thái solved.
- [ ] Kiểm tra invariant sau từng phase: First Block; cả hai block; hai block cùng bốn góc; cuối cùng toàn khối solved.
- [ ] Kiểm tra các lượt M/wide trong engine khớp với kết quả animation và không làm lệch tâm ở ranh giới phase.
- [ ] Kiểm tra từng bước, phát/tạm dừng, lùi bước, hoàn tất, cùng trường hợp bảng thiếu/hỏng hoặc trạng thái cube bất hợp lệ.
- [ ] Đo thời gian khởi tạo bảng và thời gian giải trên browser; tránh khóa giao diện lâu mà không báo trạng thái.

