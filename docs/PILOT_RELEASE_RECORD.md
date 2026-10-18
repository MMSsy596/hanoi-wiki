# Pilot release candidate record

Baseline đã nghiệm thu: d72410ef808c85bc78955e2b1217067647a92b28. Các PR phần mềm: #8 governance, #9 matrix, #10 kit, #11 reviewer workflow, #12 UX có regression. Pin TARGET_SHA ở HEAD main sau merge tất cả gate; SHA/hash runtime phải đọc từ `/release.json` và `output/release-verified-{staging,production}.json` của lần phát hành. Không dùng SHA feature cũ làm định danh production.

Runbook thực thi: clean checkout → npm ci/test/check:data/build/review:content/check:geo → preflight staging → verify full staging artifacts + browser → preflight production → deploy cùng artifact → full verify production + browser. GitHub run phải tương ứng commit. Code CI, deployment và attestation là ba trạng thái độc lập. Auto-deploy vẫn SKIPPED/NOT_AUTHORIZED; manual release dùng phiên owner đã cấp.

Rehearsal rollback chỉ trên staging: checkout d72410e sạch, build/test/verify old release staging, quay về TARGET_SHA và build/deploy/verify staging lại. Không rollback production để đạt checklist. Kết quả, SHA, versions và thời điểm thật lưu ở bản ghi runtime local `output/PILOT_RELEASE_RECORD.md` và báo cáo cuối; không ghi PASS trước khi chạy.

Physical iPhone Safari, Android Chrome, messenger preview: NOT_RUN / HOLD_EXTERNAL. Human pilot: NOT_RUN, không có completion rate. Geo: 0 verified / tối đa 20 target, radius chính xác bị chặn. Settings: protected=false, ruleset đọc 403, owner chưa xác nhận enforce. Cron content-review: cần event=schedule, manual dispatch không thay thế.

Exit mặc định SOFTWARE_COMPLETE / HOLD_EXTERNAL khi phần mềm và attestation pass; **NO-GO cho tuyên bố PILOT_READY** tới khi có ký nhận thiết bị/người dùng và không còn blocker. Nếu bất kỳ CI/hash/runtime fail thì BLOCK thay vì dùng external hold để che lỗi.
