# Kiểm chứng và vận hành

## Đợt bổ sung địa điểm — 18/10/2026

- Thêm 15 điểm, tổng 28 địa điểm / 94 nội dung. Nguồn và các ứng viên bị loại lưu trong `docs/RESEARCH.md`.
- Dùng lại mapper địa điểm hiện có, thêm tùy chọn nhãn, số người, thời lượng và lưu ý theo từng điểm; không thêm dependency, schema hoặc dịch vụ trả phí.
- Nới phạm vi sơ đồ minh họa về phía bắc để pin LOTTE Mall West Lake không bị cắt ở mép trên.
- 
pm test`: 25/25 pass; content gate 94 mục / 8 tuyển tập pass; production build pass.
- Cloudflare version: `b2c95359-d19b-4913-b81e-61719455b955`; JS: `index-DTChqfxO.js`; cache: `chotkeo-da911f8f8749`.
- Chạy lại 29/29 bước browser smoke trên URL live pass. Bộ kiểm tra vẫn giữ giới hạn giá chưa rõ và tọa độ xấp xỉ cho mọi điểm mới.

Các kết quả dưới đây là bằng chứng bản nền trước khi mở rộng dữ liệu.

## Kết quả ngày 18/10/2026

- 
pm test`: 25 test pass / 2 file. Kiểm tra tìm kiếm không dấu/địa chỉ/alias/lỗi gõ một ký tự, giao ràng buộc, tuổi, chi phí chưa rõ, pin xấp xỉ, khoảng cách, tổng chi phí, overlap, link Unicode, dữ liệu không hợp lệ, trường GPS lạ, ngày không tồn tại, mã điểm dừng trùng, content gate và coverage theo ngữ cảnh.
- 
pm run build`: TypeScript + validation 79 mục / 8 bộ sưu tập pass; build production và tạo gói offline thành công.
- 
pm audit`: 0 vulnerabilities ở thời điểm kiểm tra. Không phải bảo đảm tuyệt đối an toàn tương lai.
- Browser smoke: 29 kiểm tra pass, gồm query “karaoke 9x song ca”, playlist tồn tại sau điều hướng, số người từ gợi ý sang kèo, link read-only, không ghi đè kèo khi mở link, copy-to-edit, JSON roundtrip, tải ICS, map opt-in, timer, kiểm tra bản nháp, không tràn ngang ở 320/390px trên 7 màn hình.
- Bản production phục vụ dưới `/hanoi-wiki/`: đăng ký service worker, tắt mạng, reload trang chủ và duyệt 18 trò chơi thành công. Đã sửa cache miss do `Vary: Origin` khi tải lại module offline; chỉ ignoreVary cho danh sách tài sản public cùng origin đã khai báo.
- Bản Cloudflare thật: tắt mạng, reload và duyệt 18 trò chơi thành công. Fallback dùng trang gốc để tránh response redirect `/index.html` của Cloudflare. Browser script chờ service worker cập nhật kích hoạt xong trước khi ngắt mạng.
- Review độc lập: hai vấn đề về ngày hẹn/số thập phân gây mất kèo khi reload và thiếu tìm theo địa chỉ đã được sửa, reviewer chạy lại 23 test pass.

Ảnh và tệp smoke nằm trong `output/playwright/` (gitignored). Các lỗi request trong console dev lúc HMR thay bundle không được coi là lỗi production; bài kiểm tra production offline được chạy riêng.

## Chạy lại browser smoke

Chạy dev server cổng 4173 và mở browser session bằng Playwright CLI, sau đó:

```sh
npx --yes --package @playwright/cli playwright-cli open http://127.0.0.1:4173/
npx --yes --package @playwright/cli playwright-cli run-code --filename=scripts/browser-smoke.js
```

Để kiểm tra offline trên bản production/live, mở URL đó trong session rồi chạy `playwright-cli run-code --filename=scripts/browser-offline.js`. Browser smoke cũng lấy URL gốc từ tab đang mở nên chạy được trên URL live.

Script thao tác localStorage của trình duyệt kiểm thử và tạo kèo test. Không chạy nó trong profile đang dùng để lưu kèo cá nhân. Script không đăng bài hay gọi API ghi dữ liệu quán.

## Nghiệm thu trên màn hình

1. Từ trang chủ tìm “karaoke 9x song ca”; thấy ba bài phù hợp. Lưu một bài, thêm playlist rồi tải lại trang.
2. Chọn Chốt kèo, 6 người, trong nhà; nhận gợi ý và thêm vào lịch trình. Kiểm tra lịch trình dùng đúng 6 người.
3. Thêm hai điểm, sửa giờ cho trùng; thấy cảnh báo và nút chia sẻ/lịch bị khóa. Sửa về giờ hợp lệ rồi đổi thứ tự.
4. Thêm địa điểm chưa có giá; tổng hiện số khoản chưa rõ, không cộng giả thành 0đ. Nhập giá dự trù để tổng thay đổi.
5. Sao chép link, mở tab khác: chỉ đọc. Bấm lưu bản riêng để sửa; bản người gửi không bị thay đổi.
6. Xuất JSON, chỉnh tên kèo rồi nhập lại JSON; kiểm tra tên, số người, thời gian, chi phí. Tệp sai phải bị từ chối.
7. Mở địa điểm, lọc khu vực, bấm Gần mình. Từ chối GPS vẫn dùng được khu vực; không tự tải map trước khi bấm.
8. Mở trò chơi, dùng bộ đếm; mở karaoke, đổi thứ tự playlist và xuất danh sách.
9. Mở Góc biên tập: lấy mẫu, kiểm tra hợp lệ; thử mã trùng hoặc thiếu nguồn địa điểm và xác nhận không được xuất bản nháp hợp lệ.
10. Sau lần tải đầu bản production, ngắt mạng và reload. Nội dung nội bộ vẫn duyệt được; nguồn/map/nghe nhạc cần mạng.

## Giới hạn bằng chứng

Chưa có khảo sát trực tiếp, tọa độ/giá quán chưa xác minh, chưa có kiểm thử beta nhiều tuần, dữ liệu hành vi người dùng thật hay đánh giá WCAG đầy đủ. Smoke có kiểm tra layout, nhãn và luồng cơ bản nhưng không thay thế kiểm thử trợ năng chuyên sâu. Chưa thử cài PWA trên iOS/Android thật; manifest PNG 192/512 + SVG và offline shell không đồng nghĩa đã đạt mọi tiêu chí cài đặt của từng trình duyệt.

## Xuất bản và khôi phục

Repo đang private; GitHub API đã từ chối bật Pages do gói tài khoản không hỗ trợ repo này. Chủ dự án đã chọn giữ private và dùng Cloudflare miễn phí, đã hoàn tất đăng nhập. Đã build/deploy thành công tới **https://chot-keo-wiki.motoyugi15.workers.dev**, Worker version **9ea90a81-d021-49c2-ac1f-346f37f2247e**. Bản live chạy lại **29/29** browser smoke checks thành công và kiểm tra offline riêng pass. Tài sản JS: `index-Dtqb9ghN.js`; service worker cache: `chotkeo-b8fc14184b98`. Không đổi repo public.

GitHub Actions tiếp tục chạy test/data/build; Pages deploy chỉ bật khi `ENABLE_GITHUB_PAGES=true`. Bản Cloudflare hiện xuất bản bằng Wrangler, chưa tự nối GitHub CI với tài khoản Cloudflare. Muốn tự deploy mỗi push, cấu hình Cloudflare Git integration hoặc token CI riêng; không đưa OAuth credential cá nhân vào repo.

Khôi phục code bằng `git revert <commit>` rồi build/deploy. Khôi phục kế hoạch bằng JSON nhập lại; backup không cần database. Không đưa output test chứa lịch trình cá nhân vào Git.


## Mở rộng danh mục — 18/10/2026

Bản 145 nội dung / 79 địa điểm / 21 danh mục. 
pm test`: 32/32. Content gate kiểm tra trường danh mục, ID không trùng, nguồn/địa chỉ và tương thích dữ liệu cũ. Test coverage yêu cầu ít nhất ba địa điểm cho mỗi danh mục, kiểm tra đa danh mục, giữ bộ lọc ngân sách, từ chối ID danh mục sai và loại chợ hoa theo mùa khỏi gợi ý tự động.

Browser trước xuất bản: `scripts/browser-categories.js` 26/26; `scripts/browser-smoke.js` 29/29. Kiểm tra link sâu, chọn danh mục lẩu/Nhật/phở/trà/chợ hoa/siêu thị, sáu quán cơm, giao bộ lọc Cầu Giấy + tìm không dấu, Planner theo danh mục, chống tràn ngang ở 320/390/1440px. Bộ smoke cũ tiếp tục kiểm tra lưu/nhập/xuất lịch, playlist, bản đồ tùy chọn và workbench. Ảnh xem lại nằm trong output/playwright (không commit dữ liệu test).


Cloudflare bản mở rộng: version `29363aff-cb9e-4e58-ab94-7e466fb067ed`, JS `index-Bmmq4apF.js`, cache `chotkeo-90bedecc16fb`. Bằng chứng bản live được ghi khi kiểm tra lại sau deploy; các version ở phần trước là lịch sử.


## Địa điểm giải trí và thể thao — 18/10/2026

Kho 157 nội dung / 91 địa điểm / 25 danh mục. Thêm bida, music-box, cau-long, gaming bằng taxonomy và seed hiện có; không đổi giao diện, thêm dependency hoặc database. Unit 33/33, content gate và build qua. `browser-categories.js` mở rộng kiểm tra đủ bốn link danh mục mới: 34/34. Giữ smoke cũ 29 tình huống để kiểm tra tương thích.


Cloudflare đợt giải trí: version `69d38804-6410-44df-b468-7c83b8f01d2d`, JS `index-B342vSm8.js`, cache `chotkeo-6eac2ee42d11`. Review dữ liệu không phát hiện lỗi quan trọng; các nguồn xác nhận tên/địa chỉ công bố, chưa khảo sát thực địa.


## Review backlog 794e9bc — 18/10/2026

Bản nâng cấp thêm discovery tách riêng, capacity, plan constraints/warnings, ICS an toàn, setlist, outline/scenario, evidence, mô hình canonical/adapter, poll local, HTML public và release gate. Kho 227 mục: 18 hoạt động, 38 game, 80 bài, 91 địa điểm. Unit regression, kiểm tra nguồn/ID/quan hệ, typecheck và build nằm trong gate. 
pm run test:browser` dùng Playwright thực và bao gồm smoke cũ 29 tình huống. Trình duyệt CI dùng Chromium, Windows dùng Chrome.

Các trường hợp mới: nhóm 10 xem quán unknown sau opt-in; setlist hỗn hợp 12 bài có giới hạn từng ca sĩ kể cả song ca; GPS denied; bảo toàn v1/share; cảnh báo 360k so với 300k/người; thay người; reorder không xóa giờ; append theo end muộn nhất; timer bỏ tick; outline hết hiệu lực khi đổi context; poll readonly không đè local; public HTML có canonical/OG trước JS; offline navigation. Ảnh và trace trong output, không commit. Kiểm tra Pages base riêng bằng bản build `/hanoi-wiki/`, canonical URL và đường dẫn tài sản/hash alias.

Release được nghiệm thu bằng staging browser và script SHA/hash, rồi mới production. `/release.json` là định danh live; `output/release-verified.json` chỉ được ghi sau khi hash mọi asset khớp. Version cụ thể ghi trong kết quả phát hành thay vì tạo commit chỉ đổi SHA trong tài liệu.

Chưa nghiệm thu dữ liệu thực địa/20 pin verified hoặc deploy CI bằng secret riêng. Xem [trạng thái từng finding](REVIEW_BACKLOG_DELIVERY.md) và hàng đợi public `/verification-queue.json`. HTTP/OSM không đồng nghĩa cơ sở còn mở hoặc có giá/sức chứa confirmed.

## Next phase sau b82d016 — 18/10/2026

Npm ci PASS, 0 vulnerabilities reported; 60 unit tests PASS; content gate/build PASS. Root browser 15/15 PASS, including 239-file release attestation and 227 canonical HTML paths, legacy 29-check smoke, GPS denied/offline/mobile and scenario atomic append. Subpath /hanoi-wiki/: 4/4 browser/HTTP tests PASS with matching static metadata. Reviewed building adapter regression RED→GREEN. Weekly offline content report produces identical fingerprints on repeat, network errors tested with mocks; no auto evidence updates. Manual real-device/messenger checks and real geo field verification remain external. Release evidence is generated only after exact commit/artifact verification; local output files contain final runtime results.


## Pilot hardening — 18/10/2026

Baseline d72410e. Npm ci sạch, 64 unit tests; root 18 browser cases (bao gồm legacy smoke 29 assertions), Pages subpath 4 cases, pilot smoke trên Chromium/Firefox/WebKit. Bổ sung denial storage/clipboard, focus/Tab/Enter/Esc, bốn widths, first-offline, cached-offline và cập nhật service worker thay cache. UX regression RED→GREEN: Esc menu, link đính chính private, radius khi 0 trusted pins; reviewer malformed fields không crash. Không có UAT physical hoặc kết quả người dùng thật. Xem PILOT_READY_DELIVERY và PILOT_RELEASE_RECORD cho external holds và bằng chứng runtime.
