// Method Descriptions, Detailed Guides & Per-Stage Reasoning Notes

 const METHOD_DESCRIPTIONS = {
  lbl: '<strong>LBL:</strong> Giải tuần tự Dấu thập → Góc tầng 1 → Cạnh tầng 2 → Dấu thập Vàng → Đúng tâm cạnh → Đúng chỗ góc → Lật góc.',
  cfop: '<strong>CFOP:</strong> Ghép <strong>cặp góc-cạnh (F2L)</strong> để hoàn thành 2 tầng đầu cùng lúc, rồi dùng 2-Look OLL &amp; 2-Look PLL giải tầng cuối.',
  keyhole: '<strong>Keyhole:</strong> Chừa trống góc DFR làm khe làm việc để nhét 3 cạnh tầng 2 chỉ trong 3–4 nước mỗi cạnh, rồi đóng cặp cuối.',
  corners: '<strong>Corners-First:</strong> Giải hoàn chỉnh cả 8 góc trước, rồi dùng các tổ hợp bảo toàn góc để đưa 12 cạnh về vị trí.'
};
 const METHOD_DETAILS = {
  lbl: `
    <h4>1. Phương pháp LBL (Layer-by-Layer — Từng tầng cơ bản)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Chia khối 3x3 thành 3 tầng độc lập (Đáy → Giữa → Đỉnh) để không phải suy nghĩ quá nhiều mảnh cùng lúc. Mỗi giai đoạn chỉ dùng 1–2 công thức ngắn dạng giao hoán tử <code>[A, B]</code>.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa (Bước 2 — Lắp góc tầng 1):</strong> Để đưa góc Trắng–Đỏ–Xanh dương từ trên xuống đáy mà không phá dấu thập trắng, bạn chỉ cần lặp <code>R U R' U'</code> (1, 3 hoặc 5 lần). Mỗi lần <code>R</code> mở khe, <code>U</code> xoay góc vào, <code>R'</code> đóng đáy và <code>U'</code> trả tầng trên.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Rất dễ học, ít công thức (chỉ ~5–6 mẫu), nhưng số nước xoay hơi dài (~120–190 bước).</p>
  `,
  cfop: `
    <h4>2. Phương pháp CFOP (Cross → F2L → 2-Look OLL → 2-Look PLL)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Thay vì lắp góc tầng 1 xong mới tìm cạnh tầng 2, CFOP ghép đôi <strong>1 góc + 1 cạnh thành 1 cặp F2L</strong> trên tầng <code>U</code> rồi đưa cả đôi xuống khe cùng lúc — rút ngắn gần 50% số bước.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa (F2L cơ bản):</strong> Khi góc Trắng–Đỏ–Xanh dương và cạnh Đỏ–Xanh dương đứng kề nhau đúng cặp trên tầng <code>U</code>, chỉ cần 3 nước <code>R U R'</code> (hoặc <code>U R U' R'</code>) là lắp xong cả góc tầng 1 lẫn cạnh tầng 2 trong một nhịp.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Rất nhanh (~75–95 bước), là chuẩn của giải tốc độ (Speedcubing), đòi hỏi quan sát đồng thời 2 mảnh.</p>
  `,
  keyhole: `
    <h4>3. Phương pháp Keyhole (Tư duy khe trống)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Giữ nguyên tư duy suy luận tự nhiên: giải 3 góc tầng 1, cố tình <strong>chừa lại 1 góc trống (DFR)</strong> làm "lỗ khóa". Nhờ lỗ khóa đó, bạn xoay tầng đáy <code>D</code> để đưa các khe tầng 2 vào dưới lỗ khóa và nhét cạnh tầng 2 chỉ trong <strong>3 nước</strong>.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa:</strong> Muốn đưa cạnh Xanh lá–Đỏ vào khe Trước–Trái, ta xoay <code>D'</code> đưa khe đó sang dưới lỗ khóa phải, nhét cạnh xuống bằng <code>L' U' L</code> (hoặc <code>F U F'</code>), rồi trả <code>D</code> về — không cần thuộc công thức 8 bước!</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Giảm đáng kể số bước so với LBL mà hầu như không phải học thêm công thức mới.</p>
  `,
  corners: `
    <h4>4. Phương pháp Corners-First (Giải 8 góc trước → 12 cạnh sau)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Đi ngược lại thói quen thông thường: hoàn thiện toàn bộ <strong>8 viên góc</strong> trước (vì góc chỉ có 8 viên, rất dễ nhìn), sau đó chỉ dùng các chuỗi hoán đổi <strong>bảo toàn 8 góc</strong> để đưa 12 viên cạnh về đúng chỗ.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa:</strong> Chuỗi <code>(R2 U2) × 3</code> hoặc <code>Ua-Perm</code> (<code>R2 U' R' U' R U R U R U' R</code>) chỉ đổi chỗ các cạnh mà giữ nguyên hoàn toàn 8 viên góc ở 2 tầng.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Thể hiện rất rõ tính chất toán học của giao hoán tử và bảo toàn cấu trúc; số bước dài hơn vì các tổ hợp bảo toàn góc dài.</p>
  `
};
 const STAGE_NOTES = {
  '1': {
    idea: 'Đưa 4 cạnh chứa màu Trắng về đáy sao cho cả màu Trắng lẫn màu mặt bên đều khớp 4 tâm.',
    attention: 'Không chỉ tạo hình chữ thập Trắng ở đáy — luôn kiểm tra màu bên cạnh Trắng có trùng tâm R/F/L/B chưa.',
    reasoning: 'Nếu xoay một mặt sẽ hất cạnh Trắng đã đúng chỗ, hãy xoay D để giấu cạnh cũ ra ngoài trước rồi mới hạ cạnh mới.'
  },
  '2': {
    idea: 'Lắp từng viên góc Trắng từ tầng U xuống đúng giao điểm 3 tâm của tầng 1.',
    attention: 'Luôn kết thúc trọn vẹn bước U\' cuối cùng của chuỗi R U R\' U\'. Nếu góc kẹt ở đáy, làm 1 lần R U R\' U\' để đẩy lên.',
    reasoning: 'R mở khe đáy lên U, U đưa góc vào vị trí, R\' đóng đáy lại, U\' trả tầng trên — chỉ tác động đúng vùng giao R∩U.'
  },
  '3': {
    idea: 'Đưa 4 cạnh không có màu Vàng vào 4 khe ở tầng giữa mà không làm hỏng tầng 1.',
    attention: 'Đẩy cạnh ngược hướng khe đích trước khi mở khe đón góc (ví dụ muốn vào Phải thì đẩy U sang Trái).',
    reasoning: 'Bước đẩy ngược giữ cho cạnh mục tiêu không bị kéo lệch khi ta nâng góc tầng 1 lên để ghép cặp góc-cạnh.'
  },
  '4a': {
    idea: 'Lật 4 cạnh mặt trên về màu Vàng để tạo dấu thập Vàng ở tầng U.',
    attention: 'Cầm chữ L ở góc 9h–12h và cầm thanh thẳng nằm ngang (9h–3h) trước khi chạy F R U R\' U\' F\'.',
    reasoning: 'F mở mặt trước, R U R\' U\' lật 2 cạnh kề, F\' đóng lại nên tầng 1–2 vẫn nguyên vẹn hoàn toàn.'
  },
  '4b-1': {
    idea: 'Hoán vị 4 cạnh tầng U để màu bên của chúng trùng với 4 tâm xung quanh.',
    attention: 'Xoay U để đặt 2 cạnh đã khớp tâm ở mặt Sau và Phải; công thức sẽ giữ 2 cạnh này và đổi 2 cạnh Trước ↔ Trái.',
    reasoning: 'Dùng chuỗi Sune + U để xoay vòng 3 cạnh trên tầng U mà không ảnh hưởng đến tầng 1 và tầng 2.'
  },
  '4b-2': {
    idea: 'Đưa 4 viên góc tầng U về đúng giao điểm 3 tâm (chưa cần lật mặt Vàng lên trên).',
    attention: 'Giữ 1 góc đã đúng chỗ ở góc Trên–Trước–Phải; nếu chưa có góc nào đúng thì xoay 1 lần từ góc bất kỳ.',
    reasoning: 'Công thức Niklas (U R U\' L\' U R\' U\' L) là giao hoán tử giữa 2 cột R và L, chỉ xoay vòng 3 góc trên tầng U.'
  },
  '4c': {
    idea: 'Lật tại chỗ từng viên góc tầng U cho mặt Vàng hướng lên trên.',
    attention: 'Giữ cố định mặt Trước, KHÔNG xoay cả khối; làm xong 1 góc nhớ hoàn thành đủ bước D cuối rồi chỉ xoay U.',
    reasoning: 'Hai tầng dưới tạm rối trong lúc lặp R\' D\' R D nhưng sẽ tự khôi phục đúng mỗi khi tổng số lần lặp chia hết cho 6 (2+4).'
  },
  'cfop-cross': {
    idea: 'Tạo dấu thập trắng ở đáy trực tiếp với ít bước nhất.',
    attention: 'Ưu tiên giải các cạnh Đỏ–Xanh dương–Cam–Xanh lá đúng thứ tự tương đối quanh tâm đáy.',
    reasoning: 'Các nước xoay D có thể căn chỉnh đồng thời nhiều cạnh trước khi khóa lại về tâm.'
  },
  'cfop-f2l': {
    idea: 'Ghép đồng thời góc tầng 1 + cạnh tầng 2 thành từng cặp (F2L) rồi đưa xuống 4 khe.',
    attention: 'Chỉ thao tác trên tầng U và các khe chưa giải để không phá vỡ các cặp F2L đã hoàn thiện.',
    reasoning: 'Tách hoặc nối cặp góc-cạnh trên tầng U, sau đó chèn cả đôi vào khe chỉ bằng 3–4 nước (R U R\' hoặc F\' U\' F).'
  },
  'cfop-oll': {
    idea: 'Lật toàn bộ mặt trên về màu Vàng chỉ trong 2 nhịp (2-Look OLL: Thập → 7 mẫu góc).',
    attention: 'Nhận diện đúng hình 7 mẫu góc (Sune, Antisune, H, Pi, U, T, L) sau khi đã có dấu thập Vàng.',
    reasoning: 'Mỗi mẫu góc OLL được thiết kế để lật đồng thời tất cả góc chưa Vàng mà vẫn giữ nguyên 2 tầng dưới.'
  },
  'cfop-pll': {
    idea: 'Hoán vị tầng 3 trong 2 nhịp (2-Look PLL: xếp góc bằng T/Y-Perm → xếp cạnh bằng Ua/Ub/H/Z-Perm).',
    attention: 'Tìm cặp "đèn pha" (2 góc cùng màu trên 1 mặt) đặt bên Trái để chạy T-Perm; không có thì dùng Y-Perm.',
    reasoning: 'Tách riêng hoán vị góc và hoán vị cạnh giúp giảm số công thức PLL từ 21 xuống chỉ còn 6 công thức.'
  },
  'kh-cross': {
    idea: 'Hoàn thành dấu thập trắng làm nền cố định ở đáy.',
    attention: 'Kiểm tra kỹ 4 cạnh đáy đều khớp với 4 tâm xung quanh.',
    reasoning: 'Dấu thập chuẩn là điểm tựa để các bước xoay D ở giai đoạn khe trống không làm lệch chuẩn.'
  },
  'kh-c3': {
    idea: 'Giải 3 góc tầng 1 và cố tình chừa trống góc Trước–Phải (DFR) làm "lỗ khóa".',
    attention: 'Tuyệt đối giữ nguyên khe DFR chưa lắp để tầng D có thể xoay tự do đưa các khe tầng 2 vào làm việc.',
    reasoning: 'Khi có 1 góc trống, việc nâng/hạ cột R hoặc F sẽ không làm hỏng bất kỳ góc nào đã giải.'
  },
  'kh-m3': {
    idea: 'Xoay D đưa từng khe tầng 2 xuống dưới lỗ khóa DFR, nhét cạnh chỉ trong 3 nước rồi trả D.',
    attention: 'Nhớ trả đúng chiều mặt D sau khi chèn mỗi cạnh để các góc tầng 1 khớp lại tâm.',
    reasoning: 'Lợi dụng khe trống DFR giúp rút công thức tầng 2 từ 8 nước xuống còn 3 nước (kiểu Setup D → Chèn 3 nước → Undo D\').'
  },
  'kh-last': {
    idea: 'Đóng cặp góc-cạnh cuối cùng (DFR + FR) để hoàn thiện trọn vẹn 2 tầng đầu.',
    attention: 'Chỉ dùng tầng U và các nhịp nâng/hạ tại góc Trước–Phải để bảo vệ 3 khe đã xong.',
    reasoning: 'Ghép cặp cuối trên tầng U rồi đưa xuống khe cuối cùng.'
  },
  'kh-ll': {
    idea: 'Hoàn thiện tầng cuối Vàng bằng chuỗi 4 bước (Thập Vàng → Đổi cạnh → Đổi góc → Lật góc).',
    attention: 'Giữ nguyên hướng khối ở bước lật góc cuối cùng và chỉ xoay U.',
    reasoning: 'Áp dụng giao hoán tử tầng trên bảo toàn toàn bộ 2 tầng dưới đã hoàn thiện.'
  },
  'cf-d': {
    idea: 'Đưa 4 viên góc có màu Trắng về đúng vị trí và đúng hướng ở tầng đáy.',
    attention: 'Ở giai đoạn này chưa cần quan tâm đến các viên cạnh — thoải mái xoay mà không sợ hỏng cạnh.',
    reasoning: 'Không bị ràng buộc bởi dấu thập nên có thể lắp góc đáy rất tự do.'
  },
  'cf-u': {
    idea: 'Lật mặt Vàng và hoán vị 4 góc tầng trên để hoàn thành toàn bộ 8 viên góc.',
    attention: 'Kiểm tra cả 4 mặt bên của 8 góc đã khớp tâm chuẩn chưa trước khi chuyển sang giải cạnh.',
    reasoning: 'Khi 8 góc đã đúng hết, ta có khung tham chiếu cố định cho toàn bộ khối Rubik.'
  },
  'cf-e': {
    idea: 'Đưa 4 cạnh tầng giữa (FR, FL, BL, BR) về đúng chỗ bằng các tổ hợp bảo toàn 8 góc.',
    attention: 'Mỗi tổ hợp đều kết thúc bằng việc trả 8 góc về nguyên trạng.',
    reasoning: 'Sử dụng liên hợp (A B A\') của chu kỳ 3 cạnh Ua/Ub và các phép lật cạnh đối xứng.'
  },
  'cf-ud': {
    idea: 'Sắp xếp 8 cạnh còn lại ở tầng Đáy và tầng Đỉnh để hoàn tất toàn bộ khối.',
    attention: 'Chỉ dùng các phép đổi cạnh giữ nguyên 8 góc và 4 cạnh tầng giữa.',
    reasoning: 'Các giao hoán tử cạnh giúp đưa từng cặp cạnh về đúng tâm cuối cùng.'
  }
};
