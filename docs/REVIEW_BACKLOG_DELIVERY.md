# Bàn giao backlog review 794e9bc

## Đã triển khai

- P1-01/03: tách kết quả theo dự trù khỏi danh sách cần xác nhận. Chỉ mở danh sách sau hành động của người dùng. `suggestedGroupSize` khác `verifiedCapacity`; nhóm đông vẫn khám phá được địa điểm chưa rõ sức chứa. Không bảo đảm ngân sách/sức chứa cho kết quả unknown.
- P1-04: constraints v1 tùy chọn, cảnh báo tổng ngân sách, nhóm, khoản chưa biết, thời lượng, thứ tự và di chuyển. Đổi người/ngày/stop sẽ tính lại. Đổi thứ tự/kéo thả giữ nguyên giờ thủ công, có nút sắp theo giờ. Thêm điểm luôn tính từ giờ kết thúc muộn nhất. Phác thảo được thêm nguyên khối trong một cập nhật.
- P1-02: `SongRecommendContext`, setlist ba pha khởi động/cao trào/kết buổi, nhiều thế hệ tự chọn, kiểu hát/mood/số bài/thời lượng/tối đa bài mỗi ca sĩ. Có lý do, lưu playlist, đổi thứ tự, xuất JSON metadata và văn bản gửi nhóm. Chưa có bằng chứng âm vực/độ khó: luôn unknown. Không lấy thế hệ làm giới hạn tuổi.
- P1-05: `SourceEvidence`, loại nguồn, ngày ISO, facts được hỗ trợ, sourced khác directly_confirmed, hạn review. Từ chối ngày sai/tương lai, URL nguồn trùng, verified geo/capacity thiếu evidence. Nguồn cũ có adapter phạm vi hẹp; không tự nâng thành directly_confirmed.
- P1-06: model chất lượng pin/độ chính xác, strict radius đòi evidence, khám phá khoảng cách xấp xỉ có nhãn, cluster pin trùng và điều khiển bằng bàn phím. Hàng đợi 20 nơi với ứng viên OSM và nguồn gốc. **Chưa đủ bằng chứng để nghiệm thu 20 pin verified**; không đánh đồng tọa độ map/centroid với cửa vào đã xác minh.
- P1-07/P2-06: unit/content/type/build và Playwright thành CI bắt buộc trong check-build. Workflow Cloudflare có staging, browser, đối chiếu release SHA/hash trước production và health check sau deploy; chỉ chạy khi bật biến và có token riêng. `release.json` công khai SHA cùng hash tài sản; script chỉ ghi bằng chứng thành công sau khi kiểm tra toàn bộ tài sản.
- P2-01: UID ICS an toàn từ UTF-8 hex, chuẩn hóa CR/LF, bỏ control ASCII, escape text và gấp dòng 75 octet theo UTF-8.
- P2-02: link mới nén gzip + schema gọn, giới hạn 4.000 ký tự; fallback JSON/văn bản. Vẫn đọc link base64 v1; giới hạn giải nén 100 KB. Không có bảo mật nội dung/thu hồi link trong bản static.
- P2-03: 227 trang HTML public theo loại nội dung, canonical, OG, sitemap/robots; hash URL cũ vẫn hoạt động. HTML có tên/mô tả/hướng dẫn/nguồn trước JS. Có base riêng cho Pages project, không phá hosting dưới thư mục.
- P2-04: `WikiEntry` là union Song/Game/Activity/Venue và `WikiBase` chỉ chứa trường chung. `wikiCatalog` là mô hình mới; `Entry` phẳng và adapter hiển thị/import v1 được giữ để tương thích. Song canonical không còn people/cost/space; venue tách suggested và verified. UI cũ chuyển dần qua adapter, không buộc xóa localStorage.
- P2-05: parentVenueId cho các gian hàng xác định cùng tòa nhà, liên kết hai chiều ở chi tiết, cluster pin. Không bịa tầng/cửa vào.
- P2-07: đồng hồ dựa deadline `performance.now()`, cập nhật khi tab trở lại; pause/resume không đếm số tick. Có test bỏ qua nhiều tick.
- P2-08: queue/audit công khai, nguồn/ngày/phạm vi, review due và báo đính chính. Đối chiếu tọa độ trực tiếp hoặc liên hệ cơ sở vẫn là việc thu thập bằng chứng, chưa được giả lập hoàn tất.

- Next: bình chọn sở thích trên cùng thiết bị và snapshot kết quả chỉ đọc; không tự gom phiếu từ xa, không tài khoản/PII bắt buộc. Có validation giới hạn và lưu bản riêng chủ động. Chủ đề tương tự, nguồn/đính chính và cluster được nối vào chi tiết/map. Ước lượng thời gian/quãng đường đi xe vẫn chưa có nguồn, không giả thành ETA.

## Nội dung và bối cảnh

Thêm 50 metadata bài hát từ Apple iTunes Search API (tên bài, nghệ sĩ, link bản phát), loại tên trùng và bản remix/live theo bộ lọc biên tập; không tải audio/lyrics/ảnh. Mood, kiểu hát, thế hệ là gợi ý biên tập. Thêm 20 biến thể trò chơi do dự án biên soạn với chuẩn bị, luật, kết thúc và lưu ý quyền bỏ lượt. Tổng 227 mục: 18 hoạt động, 38 trò chơi, 80 bài hát, 91 địa điểm; 25 danh mục, 8 tuyển tập.

Năm scenario: ngày mưa, họp lớp, sinh nhật, buổi hẹn đầu, nhóm mới gặp. Quan hệ typed hoạt động–venue–song và scenario–activity. Outline 2–3 điểm giữ giới hạn tổng thời lượng/dự trù đã biết; không tự xác nhận quán trống. Hoạt động không có venue vẫn cần nhóm chọn nơi tổ chức. Bối cảnh 6 người / Cầu Giấy / 300k / 3 giờ có regression outline trong nhà; setlist 9x/2k là lựa chọn độc lập.

## Giới hạn cần đầu vào bên ngoài

1. Pin/giá/sức chứa/giờ hoạt động thực tế: 91 địa điểm vẫn chưa có giá hoặc sức chứa xác nhận trực tiếp; các pin vẫn approximate. Dữ liệu ứng viên OSM không tự đạt verified. Chỉ bật strict radius với bản ghi có đủ evidence địa chỉ/geo và precision phù hợp.
2. Cloudflare tự động: cần `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` dạng secrets, environment `cloudflare-production` và variable `ENABLE_CLOUDFLARE=true`. Không dùng OAuth cá nhân làm secret CI. Khi chưa cấu hình, job bị skip rõ ràng; phát hành thủ công vẫn phải chạy gate staging/live.
3. Không triển khai các mục Later cần DB/tài khoản/shortlink thu hồi/booking, vì chưa có nhu cầu hoặc ủy quyền đổi kiến trúc. Không gọi đây là xong toàn bộ kiểm chứng thực địa.

## Kiểm tra và phát hành

Chạy `npm ci`, `npm test`, `npm run build`, `npm run test:browser`. Chrome được dùng ở Windows; CI cài Chromium. Ảnh/trace nằm trong output, không đưa lịch cá nhân vào Git.

Sau commit, build lại để release SHA đúng commit. Deploy Worker staging `chot-keo-wiki-staging`, chạy browser bằng `E2E_BASE_URL`, `node scripts/verify-release.mjs <staging-url>`. Chỉ khi staging qua mới deploy production rồi chạy script đối chiếu production. Một CI xanh không thay cho release gate.

Rollback: checkout commit đã nghiệm thu trong nhánh khôi phục sạch, `npm ci`, build/browser, deploy và kiểm tra **staging** trước, rồi deploy production và đối chiếu SHA/hash. Không sửa JSON release bằng tay. Không phục hồi bản dựng chưa kiểm tra hoặc ghi nhận success khi deploy/health check lỗi. Đọc release hiện tại tại `/release.json`; nguồn bằng chứng local ở `output/release-verified.json`.

## Dữ liệu bản đồ ứng viên

`src/data/geoReviewCandidates.json` là phần dữ liệu ứng viên được trích từ OpenStreetMap qua Overpass, © OpenStreetMap contributors, ODbL 1.0. Bản public `/geo-review-candidates.json` giữ source URL/license và định danh địa vật để đối chiếu; không phải nguồn tọa độ confirmed của app. Không sử dụng dữ liệu Google Places hoặc tải ảnh của quán.
`n## Nâng cấp tiếp theo theo B82D016`n`nĐã thay chính sách geo từ metadata sang hồ sơ duyệt còn hạn; điểm tòa nhà tách riêng cửa vào. URL canonical public và link công cụ root-aware; release manifest cuối build kiểm toàn bộ public assets. Proposal ghép hoạt động/quán, tổng known/unknown, đổi điểm và giới hạn ngày; nguồn định kỳ được triage read-only. Xem NEXT_PHASE_DELIVERY.md cho kết quả thực thi và các mục HOLD_EXTERNAL. Không nâng 0 pin thật thành verified hoặc bật dedicated CI secrets khi chưa được cấp.
