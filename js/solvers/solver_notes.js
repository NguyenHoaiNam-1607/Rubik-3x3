// Method Descriptions, Detailed Guides & Per-Stage Reasoning Notes

 const METHOD_DESCRIPTIONS = {
  lbl: '<strong>LBL:</strong> Giải tuần tự Dấu thập → Góc tầng 1 → Cạnh tầng 2 → Dấu thập Vàng → Đúng tâm cạnh → Đúng chỗ góc → Lật góc.',
  cfop: '<strong>CFOP:</strong> Ghép <strong>cặp góc-cạnh (F2L)</strong> để hoàn thành 2 tầng đầu cùng lúc, rồi dùng OLL (1-Look rút gọn / 2-Look) &amp; Full 21 PLL giải tầng cuối.',
  keyhole: '<strong>Keyhole:</strong> Chừa trống góc DFR làm khe làm việc để nhét 3 cạnh tầng 2 chỉ trong 3–4 nước mỗi cạnh, rồi đóng cặp cuối.',
  corners: '<strong>Corners-First:</strong> Giải hoàn chỉnh cả 8 góc trước, rồi dùng các tổ hợp bảo toàn góc để đưa 12 cạnh về vị trí.',
  zz: '<strong>ZZ:</strong> Định hướng cả 12 cạnh ngay đầu (EOLine), hoàn thiện ZZF2L chỉ bằng <code>R, U, L</code> rồi giải OCLL &amp; PLL.',
  petrus: '<strong>Petrus:</strong> Dựng khối 2×2×2 → mở rộng 2×2×3 → định hướng cạnh còn lại → hoàn thiện F2L chỉ bằng <code>R, U</code>.',
  roux: '<strong>Roux:</strong> Dựng 2 khối 1×2×3 trái/phải (không làm dấu thập), giải 4 góc tầng trên (CMLL) rồi giải 6 cạnh cuối (LSE) chỉ bằng <code>M, U</code>.'
};
 const METHOD_DETAILS = {
  lbl: `
    <h4>1. Phương pháp LBL (Layer-by-Layer — Từng tầng cơ bản)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Chia khối 3x3 thành 3 tầng độc lập (Đáy → Giữa → Đỉnh) để không phải suy nghĩ quá nhiều mảnh cùng lúc. Mỗi giai đoạn chỉ dùng 1–2 công thức ngắn dạng giao hoán tử <code>[A, B]</code>.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa (Bước 2 — Lắp góc tầng 1):</strong> Người mới có thể lặp <code>R U R' U'</code> (1, 3 hoặc 5 lần). Bộ giải tự động dùng bản chèn trực tiếp ngắn hơn 3–7 bước tùy hướng mặt Trắng (<code>R U R'</code>, <code>U R U' R'</code>, hoặc <code>R U2 R' U' R U R'</code>).</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Rất dễ học, ít công thức (chỉ ~5–6 mẫu), số nước xoay trung bình của bộ giải ~125 bước (thực hành tay thường ~120–170 bước).</p>
  `,
  cfop: `
    <h4>4. Phương pháp CFOP (Cross → F2L → OLL → PLL)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Thay vì lắp góc tầng 1 xong mới tìm cạnh tầng 2, CFOP ghép đôi <strong>1 góc + 1 cạnh thành 1 cặp F2L</strong> trên tầng <code>U</code> rồi đưa cả đôi xuống khe cùng lúc — rút ngắn gần 50% số bước.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa (F2L cơ bản):</strong> Khi góc Trắng–Đỏ–Xanh lá và cạnh Đỏ–Xanh lá đứng kề nhau đúng cặp trên tầng <code>U</code>, chỉ cần 3 nước <code>R U R'</code> (hoặc <code>U R U' R'</code>) là lắp xong cả góc tầng 1 lẫn cạnh tầng 2 trong một nhịp.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Rất nhanh (~65 bước trung bình trong bộ giải nhờ F2L + 1-Look OLL rút gọn / 2-Look dự phòng + Full 21 PLL), là chuẩn của giải tốc độ (Speedcubing).</p>
  `,
  keyhole: `
    <h4>2. Phương pháp Keyhole (Tư duy khe trống)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Giữ nguyên tư duy suy luận tự nhiên: giải 3 góc tầng 1, cố tình <strong>chừa lại 1 góc trống (DFR)</strong> làm "lỗ khóa". Nhờ lỗ khóa đó, bạn xoay tầng đáy <code>D</code> để đưa các khe tầng 2 vào dưới lỗ khóa và nhét cạnh tầng 2 chỉ trong <strong>3 nước</strong>.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa:</strong> Muốn đưa cạnh Xanh dương–Đỏ vào khe Trước–Trái, ta xoay <code>D'</code> đưa khe đó sang dưới lỗ khóa phải, nhét cạnh xuống bằng <code>L' U' L</code> (hoặc <code>F U F'</code>), rồi trả <code>D</code> về — không cần thuộc công thức 8 bước!</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Giảm đáng kể số bước so với LBL mà hầu như không phải học thêm công thức mới.</p>
  `,
  corners: `
    <h4>3. Phương pháp Corners-First (Giải 8 góc trước → 12 cạnh sau)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Đi ngược lại thói quen thông thường: hoàn thiện toàn bộ <strong>8 viên góc</strong> trước (vì góc chỉ có 8 viên, rất dễ nhìn), sau đó chỉ dùng các chuỗi hoán đổi <strong>bảo toàn 8 góc</strong> để đưa 12 viên cạnh về đúng chỗ.</p>
    <p style="margin:0 0 8px;"><strong>Ví dụ minh họa:</strong> Chuỗi <code>(R2 U2) × 3</code> hoặc <code>Ua-Perm</code> (<code>R2 U' R' U' R U R U R U' R</code>) chỉ đổi chỗ các cạnh mà giữ nguyên hoàn toàn 8 viên góc ở 2 tầng.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Thể hiện rất rõ tính chất toán học của giao hoán tử và bảo toàn cấu trúc; số bước dài hơn vì các tổ hợp bảo toàn góc dài.</p>
  `,
  zz: `
    <h4>7. Phương pháp ZZ (EOLine → ZZF2L → OCLL → PLL)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Định hướng toàn bộ <strong>12 viên cạnh ngay ở bước đầu tiên</strong> kết hợp đặt 2 cạnh <code>DF</code>/<code>DB</code> (tạo EOLine). Nhờ tất cả cạnh đã "tốt", toàn bộ 2 tầng đầu còn lại giải <strong>thuần <code>R, U, L</code></strong> không cần xoay <code>F/B</code> hay đảo khối.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Số bước rất thấp (~65 bước trung bình), tầng cuối luôn có sẵn dấu thập Vàng (chỉ cần 7 OCLL + PLL). Đòi hỏi làm quen khái niệm định hướng cạnh (EO).</p>
  `,
  petrus: `
    <h4>6. Phương pháp Petrus (2×2×2 → 2×2×3 → EO → F2L → LL)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Thay vì xây dấu thập trước, Petrus <strong>mở rộng dần từ một khối góc 2×2×2</strong> lên 2×2×3, sau đó định hướng 7 cạnh còn lại (EO) để hoàn thiện toàn bộ F2L chỉ bằng 2 mặt <code>R, U</code>.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Hiệu quả cao (~76 bước trung bình), rất tối ưu cho giải ít bước (FMC) và rèn tư duy không gian blockbuilding.</p>
  `,
  roux: `
    <h4>5. Phương pháp Roux (First Block → Second Block → CMLL → LSE)</h4>
    <p style="margin:0 0 8px;"><strong>Bản chất:</strong> Không làm dấu thập trắng. Dựng <strong>khối 1×2×3 bên Trái (FB)</strong>, dựng <strong>khối 1×2×3 bên Phải (SB)</strong> bằng <code>R, U, M</code>, giải 4 góc tầng trên (<strong>CMLL</strong>) rồi hoàn tất 6 cạnh cuối (<strong>LSE</strong>) chỉ bằng <code>M, U</code>.</p>
    <p style="margin:0;"><strong>Ưu / Nhược:</strong> Rất ít phải học công thức cứng, thao tác lát giữa <code>M</code> mượt và độc lập hoàn toàn với CFOP (~86 bước trung bình trong bộ giải tự động).</p>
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
    attention: 'Bộ giải dùng công thức chèn trực tiếp 3–7 nước theo hướng mặt Trắng (hoặc bạn có thể tự lặp R U R\' U\'). Nếu góc kẹt ở đáy, đẩy lên tầng U trước.',
    reasoning: 'Mở khe đáy lên U, ghép/đặt góc vào vị trí rồi đóng khe lại — chỉ tác động đúng vùng giao của khe mục tiêu và tầng U.'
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
    attention: 'Giữ cố định mặt Trước, KHÔNG xoay cả khối; bộ giải tự chọn chiều ngắn hơn giữa R\' D\' R D (CW) và D\' R\' D R (CCW) để chỉ cần lặp 2 lần thay vì 4 lần.',
    reasoning: 'Hai tầng dưới tạm rối trong lúc lặp nhưng sẽ tự khôi phục đúng mỗi khi tổng số lần lặp chia hết cho 6 (hoặc bù trừ CW/CCW).'
  },
  'cfop-cross': {
    idea: 'Tạo dấu thập trắng ở đáy trực tiếp với ít bước nhất.',
    attention: 'Ưu tiên giải các cạnh Đỏ–Xanh lá–Cam–Xanh dương đúng thứ tự tương đối quanh tâm đáy.',
    reasoning: 'Các nước xoay D có thể căn chỉnh đồng thời nhiều cạnh trước khi khóa lại về tâm.'
  },
  'cfop-f2l': {
    idea: 'Ghép đồng thời góc tầng 1 + cạnh tầng 2 thành từng cặp (F2L) rồi đưa xuống 4 khe.',
    attention: 'Chỉ thao tác trên tầng U và các khe chưa giải để không phá vỡ các cặp F2L đã hoàn thiện.',
    reasoning: 'Tách hoặc nối cặp góc-cạnh trên tầng U, sau đó chèn cả đôi vào khe chỉ bằng 3–4 nước (R U R\' hoặc F\' U\' F).'
  },
  'cfop-oll': {
    idea: 'Lật toàn bộ mặt trên về màu Vàng: ưu tiên 1-Look OLL (từ 21 mẫu phổ biến), nếu chưa khớp sẽ chuyển sang 2-Look OLL (Thập → 7 mẫu góc).',
    attention: 'Khi giải 2-Look OLL, nhận diện đúng 7 mẫu góc (Sune, Antisune, H, Pi, Headlights, T, Bowtie) sau khi đã có dấu thập Vàng.',
    reasoning: 'Mỗi mẫu OLL được thiết kế để lật đồng thời các sticker Vàng chưa hướng lên mà vẫn giữ nguyên 2 tầng dưới.'
  },
  'cfop-pll': {
    idea: 'Hoán vị tầng 3 trong 1 nhịp bằng bộ đầy đủ 21 công thức PLL chuẩn quốc tế (thuần 6 mặt, không xoay cả khối).',
    attention: 'Nếu chưa thuộc hết 21 PLL, bạn có thể giải 2-Look PLL (xếp góc bằng T/Y-Perm → xếp cạnh bằng Ua/Ub/H/Z-Perm).',
    reasoning: 'Bộ giải thử cả 4 góc đặt U và chọn công thức PLL ngắn nhất sau khi rút gọn nước xoay.'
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
    idea: 'Hoàn thiện tầng cuối Vàng bằng bộ OLL/PLL của CFOP (giúp tổng số bước trung bình chỉ ~78 bước).',
    attention: 'Có thể thay bằng 4 bước LBL (Thập Vàng → Đổi cạnh → Đổi góc → Lật góc) nếu bạn chưa thuộc OLL/PLL.',
    reasoning: 'Áp dụng công thức tầng trên bảo toàn toàn bộ 2 tầng dưới đã hoàn thiện.'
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
  },
  'zz-eoline': {
    idea: 'Định hướng toàn bộ 12 cạnh về trạng thái "tốt" (giải được không cần xoay F/B) rồi đặt 2 cạnh DF & DB ở đáy.',
    attention: 'Sau EOLine, toàn bộ 12 cạnh đều có thể giải mà không bao giờ phải dùng F hoặc B.',
    reasoning: 'Dùng BFS 12-bit tìm chuỗi EO ngắn nhất (tối đa ~7 nước), sau đó đặt DF/DB bằng <U, D, R, L, F2, B2>.'
  },
  'zz-f2l': {
    idea: 'Đưa DL, DR và 4 cặp F2L bên trái/phải về đúng khe chỉ bằng 3 mặt R, U, L.',
    attention: 'Không xoay mặt F hay B để bảo toàn định hướng cạnh đã làm ở EOLine.',
    reasoning: 'Nhờ EO xong sớm, dấu thập Vàng ở tầng U chắc chắn hoàn thành khi kết thúc ZZF2L.'
  },
  'zz-ocll': {
    idea: 'Lật 4 góc mặt trên về màu Vàng chỉ bằng 1 trong 7 công thức OCLL.',
    attention: 'Không cần bước tạo dấu thập Vàng (EOLL) nữa vì cạnh tầng trên đã định hướng sẵn.',
    reasoning: 'Giảm số trường hợp OLL từ 57 xuống chỉ còn 7 mẫu góc.'
  },
  'zz-pll': {
    idea: 'Hoán vị tầng cuối bằng bộ 21 PLL chuẩn quốc tế.',
    attention: 'Kiểm tra AUF (xoay U cuối) để cả 4 mặt bên khớp tâm.',
    reasoning: 'Chọn công thức PLL ngắn nhất sau khi thử 4 góc đặt tầng U.'
  },
  'petrus-222': {
    idea: 'Dựng khối 2×2×2 ở góc Đáy–Sau–Trái (DBL + DL + DB + BL).',
    attention: 'Chưa cần tạo dấu thập đầy đủ; tập trung ghép gọn 1 góc và 3 cạnh kề nhau.',
    reasoning: 'Khối 2×2×2 làm mỏ neo cố định giúp tự do thao tác 3 mặt R, U, F còn lại.'
  },
  'petrus-223': {
    idea: 'Mở rộng khối 2×2×2 thành khối 2×2×3 bằng cách thêm DF, DFL và FL.',
    attention: 'Giữ nguyên khối 2×2×2 đã hoàn thành ở phía sau-trái.',
    reasoning: 'Khi có khối 2×2×3, ta chỉ còn thao tác chủ yếu trên 2 mặt R và U.'
  },
  'petrus-eo': {
    idea: 'Định hướng 7 cạnh còn lại chưa thuộc khối 2×2×3.',
    attention: 'Dùng các nhịp F U F\' / F\' U F để lật cạnh xấu mà vẫn bảo vệ khối 2×2×3.',
    reasoning: 'Đưa toàn bộ cạnh về trạng thái tốt để bước F2L cuối cùng hoàn toàn thuần R, U.'
  },
  'petrus-f2l': {
    idea: 'Đưa cạnh DR và 2 cặp DFR+FR, DBR+BR vào khe chỉ bằng R và U.',
    attention: 'Không cần xoay F, B hay L — mọi nước xoay đều rất mượt trên tay phải.',
    reasoning: 'Sau khi xong F2L, dấu thập Vàng ở tầng U cũng tự động hoàn tất.'
  },
  'petrus-ll': {
    idea: 'Hoàn thiện tầng cuối bằng 7 OCLL + 21 PLL.',
    attention: 'Vì EO đã làm từ bước 3, bạn bỏ qua hoàn toàn bước tạo dấu thập Vàng.',
    reasoning: 'Tối ưu số bước và dễ chuyển tiếp sang ZBLL ở trình độ cao.'
  },
  'roux-fb': {
    idea: 'Dựng khối 1×2×3 bên Trái (DL, DFL, FL, DBL, BL).',
    attention: 'Hoàn toàn không làm dấu thập Trắng — để trống lát giữa M để xoay tự do.',
    reasoning: 'Khối bên Trái làm khung tham chiếu cố định cho Second Block và LSE.'
  },
  'roux-sb': {
    idea: 'Dựng khối 1×2×3 bên Phải (DR, DFR, FR, DBR, BR) chỉ bằng R, U, M.',
    attention: 'Không dùng F, B hay L để giữ nguyên First Block bên Trái.',
    reasoning: 'Lát giữa M và tầng U vẫn tự do, giúp ghép và đưa cặp bên Phải cực gọn.'
  },
  'roux-cmll': {
    idea: 'Định hướng và hoán vị 4 viên góc tầng trên (bỏ qua 6 cạnh chưa giải ở tầng U và lát M).',
    attention: 'Bảo toàn cả 2 khối 1×2×3 bên Trái và bên Phải.',
    reasoning: 'Dùng OCLL + T/Y-Perm giữ nguyên 2 block để chuyển sang pha LSE.'
  },
  'roux-lse': {
    idea: 'Giải 6 cạnh cuối cùng (UF, UR, UB, UL, DF, DB) và căn tâm chỉ bằng M và U.',
    attention: 'Định hướng 6 cạnh (4a) → đưa UL/UR khớp góc (4b) → hoàn tất lát giữa M (4c).',
    reasoning: 'Toàn bộ không gian LSE gói gọn trong 2 thao tác M và U, không cần phá 2 block.'
  }
};
