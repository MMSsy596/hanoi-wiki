# Group budget execution — baseline 90099e0

Input: HANOI_WIKI_CODEX_SEED_PACK_90099E0.zip; plan/candidates/report giải nén an toàn tại output/seed-pack-90099e0, chưa tin làm nguồn production.

13 domain → 14 UI → 15 sidecar/share → 16 staging ingestion → 17 content review candidates → 18 proposals → 19 hardening.

Design: giữ Stop.cost VND/người và Plan.version=1. BudgetDraft v1 sidecar gắn fingerprint stop ID/entry ID, envelope b1 riêng; không sửa parser v1/z1. Quotes registry riêng; approved_reference đòi quyết định reviewer, nguồn/đơn vị/branch/date. Không có human approval trong packet. Code có thể hoàn tất; content còn HOLD, không tự merge PR thiếu review hoặc deploy bản mới theo plan này.

Baseline live/main 90099e0, clean. Chính sách geo/content/governance/proposals đã đọc. Không thay settings/secrets/auto-deploy. Kiểm tra web hữu hạn hỗ trợ reviewer, không giả nghiệm thu giá/geo/sức chứa.
