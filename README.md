# Chốt Kèo Wiki — Hà Nội, mình đi đâu?

**Web đang chạy:** https://chot-keo-wiki.motoyugi15.workers.dev · Repository công khai; Cloudflare Workers Static Assets, không database.

Web wiki và công cụ lên lịch tụ họp, **không database, không tài khoản, không API trả phí**. React 19 + TypeScript + Vite. Dữ liệu biên tập được version trong Git; ý tưởng đã lưu, playlist và lịch trình nằm trong trình duyệt. Hash routing hoạt động với GitHub Pages và Cloudflare Workers Static Assets.

## Trải nghiệm nhanh

1. Mở [website](https://chot-keo-wiki.motoyugi15.workers.dev).
2. Chọn hoạt động theo số người, ngân sách và thời lượng.
3. Tạo lịch trình nhóm, kiểm tra dự trù chi phí và chia sẻ bản sao chỉ đọc.

**Engineering highlights:** deterministic constraint-based recommendations, offline-first PWA, typed content validation, browser E2E tests and reproducible release verification.

[![Build and checks](https://github.com/MMSsy596/hanoi-wiki/actions/workflows/deploy.yml/badge.svg)](https://github.com/MMSsy596/hanoi-wiki/actions/workflows/deploy.yml)

## Chạy trên máy

Yêu cầu Node.js 24 và npm.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run check:data
npm run build
npm run preview
npm run test:browser
```

## Những luồng có sẵn

- Trang chủ, 11 chủ đề và 25 danh mục chi tiết, 8 tuyển tập theo bối cảnh, wiki hoạt động/trò chơi/karaoke/địa điểm.
- Tìm kiếm tiếng Việt có/không dấu; bộ lọc kết hợp số người, không gian, mood, ngân sách, thời lượng, thế hệ/cách hát, đạo cụ và khu vực.
- Chi tiết có hướng dẫn, cách thắng, lưu ý, nguồn và thời điểm đối chiếu; đồng hồ chơi game.
- Gợi ý xác định theo ràng buộc cứng trước khi chấm điểm, kèm lý do; không tự nới ngân sách hay bịa kết quả.
- Lập lịch nhiều điểm, thêm/xóa/đổi thứ tự/đổi giờ/ghi chú; cảnh báo trùng giờ; chi phí chưa biết tách khỏi tổng; chia tiền nhanh.
- Link lịch trình chỉ đọc chứa snapshot trong URL; lưu bản riêng; nhập/xuất JSON; xuất lịch ICS theo giờ Hà Nội (UTC+7).
- Lưu ý tưởng, playlist sắp thứ tự và xuất danh sách nhạc.
- Danh sách/sơ đồ địa điểm, GPS chỉ khi người dùng bấm; xếp gần trước theo pin xấp xỉ; bản đồ OSM mở tùy chọn, chỉ đường ngoài qua địa chỉ.
- Workbench `/admin` hoặc `/bien-tap`: kiểm tra JSON, phát hiện mã trùng, kiểm tra bằng chứng bắt buộc, xuất bản nháp để review qua Git.
- PWA shell offline sau lần tải đầu trên HTTPS/localhost; không cache bản đồ bên thứ ba.

Kho hiện tại: **227 mục** gồm 18 hoạt động, 38 trò chơi, 80 bài hát, 91 địa điểm; 8 tuyển tập. Các con số là dữ liệu trong repo, không phải người dùng hay chỉ số thành công. Đợt bổ sung có nguồn cơ sở/đơn vị vận hành, danh bạ nhà phát hành và bài gợi ý du lịch; từng nguồn ghi rõ phạm vi đối chiếu.

## Hosting miễn phí

### GitHub Pages

Workflow `.github/workflows/deploy.yml` chạy test, kiểm tra dữ liệu và build khi push `main`. Dự án ưu tiên deploy Cloudflare. Job GitHub Pages được tắt mặc định; chỉ bật khi thêm repository variable `ENABLE_GITHUB_PAGES=true` và cấu hình Pages cho repository. Trong Settings → Pages → Build and deployment → Source chọn **GitHub Actions**. Website Pages dự kiến ở `https://MMSsy596.github.io/hanoi-wiki/`; chỉ coi là đã xuất bản khi deployment thành công. Không cần secret riêng cho Pages.

### Cloudflare Workers

```sh
npm run build
npx wrangler login
npx wrangler deploy
```

`wrangler.jsonc` phục vụ toàn bộ `dist`, không có D1/KV/R2. Có thể cấu hình Git integration với build `npm run build` và deploy `npx wrangler deploy`. Dùng subdomain nhà cung cấp để không phát sinh phí domain. Các gói miễn phí vẫn có giới hạn của nhà cung cấp; dự án không yêu cầu dịch vụ trả phí để chạy luồng chính.

## Cấu trúc

```text
src/data/catalog.ts       Dữ liệu typed và collections
src/data/taxonomy.ts      Nhóm chủ đề và danh mục
src/data/venueSeeds.ts    Địa điểm bổ sung theo nguồn
src/domain/types.ts       Hợp đồng dữ liệu
src/domain/engine.ts      Search, gợi ý, địa lý, lịch trình, chia sẻ, validation
src/components/           Thành phần giao diện tái sử dụng và minh họa SVG
src/pages/                Màn hình theo chức năng
tests/                    Domain, dữ liệu, coverage các ngữ cảnh
scripts/                  Content gate và tạo cache offline theo bản build
docs/                     Thiết kế, kế hoạch, phạm vi và vận hành
```

## Biên tập và độ tin cậy

Chỉnh `src/data/catalog.ts` hoặc `src/data/venueSeeds.ts`, chạy `npm run check:data` và test, tạo PR rồi review nguồn trước khi hợp nhất. Không đưa draft vào bundle public. Bản biên tập trên trình duyệt chỉ kiểm tra và xuất tệp, không tự ghi vào repository. Git history là lịch sử thay đổi; rollback bằng revert commit rồi chạy lại pipeline.

Địa điểm đối chiếu tên/địa chỉ với các nguồn được ghi trong từng mục (nguồn cơ sở, đơn vị vận hành, danh bạ hoặc bài gợi ý du lịch), **chưa khảo sát thực địa**. Tọa độ là **xấp xỉ** và giá địa điểm là **chưa xác nhận**. Không dùng pin đó cho bộ lọc bán kính chính xác. Giá hoạt động là dự trù biên tập / người. Không hiển thị “đang mở cửa” hoặc ETA chưa có nguồn. Khu vực là nhãn quen gọi, không phải danh mục phường/quận hành chính hiện hành.

Playlist chỉ lưu metadata và link tìm nghe trên YouTube; không chứa âm thanh hay toàn bộ lời. Thế hệ/mood là biên tập, không phải phân loại pháp lý hay bằng chứng âm vực.

## Giới hạn có chủ đích của bản không server

Link snapshot không có revoke/expiry, edit token, auth hay cộng tác realtime. Ai giữ link xem được; tránh thông tin nhạy cảm. Người nhận chỉ sửa bản sao của mình. Dữ liệu local không tự đồng bộ, xóa dữ liệu trình duyệt sẽ mất; dùng JSON để sao lưu. GPS không được lưu hoặc đưa vào link. Google Fonts tải phông khi online; khi offline dùng phông hệ thống. Không có analytics gửi ra ngoài.

Phần backend/PostGIS, RBAC/CMS server, metric toàn hệ thống, booking và dữ liệu thời gian thực trong PRD gốc được thay bằng phương án static hoặc ghi trong [phạm vi bàn giao](docs/SCOPE.md). Không giả lập đã hoàn thành pilot nhiều tuần, khảo sát quán hoặc kiểm duyệt bên thứ ba.

Xem [thiết kế](docs/DESIGN.md), [nguồn nghiên cứu](docs/RESEARCH.md), [kiểm tra và vận hành](docs/QA.md).


## Bản nâng cấp theo review 794e9bc

Chốt kèo có danh sách cần xác nhận riêng, cảnh báo ngân sách/sức chứa và phác thảo 2–3 điểm. Playlist có bộ tạo setlist ba pha, thế hệ/mood/kiểu hát, metadata để gửi nhóm. Link mới nén nhưng vẫn đọc link v1. Wiki có HTML public/canonical/OG/sitemap và release SHA.

Chi tiết trạng thái từng hạng mục, giới hạn evidence/geo và cách phát hành có gate: [bàn giao review](docs/REVIEW_BACKLOG_DELIVERY.md). Cần cài trình duyệt kiểm thử bằng `npx playwright install chromium` trong CI/Linux; Windows dùng Chrome đã cài. Thư viện Playwright chỉ là dev dependency cho test browser, không tăng dịch vụ hoặc chi phí runtime.

GitHub Pages opt-in có build riêng với `VITE_BASE_PATH=/hanoi-wiki/` và `PUBLIC_SITE_URL=https://mmssy596.github.io/hanoi-wiki`. Bản Cloudflare dùng base `/`. Cloudflare tự động chỉ bật khi có dedicated secrets; CI mặc định kiểm tra browser nhưng không tự lấy credential của máy cá nhân.
# Đợt nâng cấp sau b82d016

Pilot tooling: `npm run preflight -- staging` (EXPECTED_SHA/STAGING_URL/PRODUCTION_URL, chỉ đọc), `npm run test:pilot` (Chromium/Firefox/WebKit), `npm run check:geo` (coverage read-only). Xem [bàn giao pilot](docs/PILOT_READY_DELIVERY.md), [bộ bài thử](docs/PILOT_TEST_SCRIPT.md), [thiết bị thật](docs/DEVICE_UAT_CHECKLIST.md) và [governance](docs/REPOSITORY_GOVERNANCE.md). Simulator/CI thành công không thay nghiệm thu pilot/người dùng thật.

Geo strict-radius cần hồ sơ duyệt riêng còn hạn; nguồn web tự khai geo không đủ. Hiện không nâng pin thật nào khi thiếu bằng chứng. Public detail dùng URL canonical, link hash cũ vẫn mở được. Release manifest sinh cuối cùng, hash mọi file public; `npm run verify:release -- <url>` kiểm toàn bộ bản triển khai.

Chốt kèo có các phương án ghép hoạt động/địa điểm, đổi từng điểm cùng vai trò, tách khoản đã biết/chưa biết và thêm nguyên khối. `npm run review:content` sinh báo cáo nguồn cần kiểm lại; `-- --probe` bật kiểm tra URL tùy chọn. Workflow hàng tuần chỉ lập báo cáo, không tự sửa/publish nội dung.

Chi tiết: [bàn giao](docs/NEXT_PHASE_DELIVERY.md), [quy trình geo](docs/GEO_VERIFICATION_PROTOCOL.md), [phương án lịch trình](docs/SCENARIO_PROPOSALS.md), [đối chiếu nội dung](docs/CONTENT_REVIEW_RUNBOOK.md).

## Dự trù nhóm theo đơn vị — seed pack 90099e0

Kèo của mình có bảng dự trù theo người, phòng/sân/bàn theo block, món và phí cố định cho nhóm. Chọn khoản, số lượng và điều kiện; tổng nhóm/bình quân tính lại theo lịch trình. Khoản chưa rõ không được tính thành miễn phí. Dự trù tự nhập luôn mang nhãn của nhóm, chưa phải giá cơ sở xác nhận.

JSON dự trù và link `b1` chứa lịch trình cùng các khoản chi tiết; link chỉ đọc, người nhận lưu bản sao để sửa. JSON/link v1/z1 tiếp tục dùng với `Stop.cost` theo đầu người. Dữ liệu chi tiết lưu riêng trên trình duyệt; xuất JSON để sao lưu.

`npm run stage:quotes` chỉ tạo báo cáo nghiên cứu trong `output`, không cập nhật catalog hoặc duyệt giá. Registry giá production đang trống, 34 đề xuất giá cần người duyệt nguồn. Xem [bàn giao đợt này](docs/GROUP_BUDGET_DELIVERY.md), [thiết kế chi phí](docs/ADR_GROUP_COST.md) và [hàng chờ batch 01](docs/research/BATCH_01_REVIEW.md).

