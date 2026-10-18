# Next phase — baseline b82d016

Plan: HANOI_WIKI_NEXT_PHASE_PLAN_B82D016.md. Không có spec độc lập ngoài plan được người dùng giao.

- PR-02: đang làm — geo governance, queue v2.
- PR-03: chờ — canonical routing.
- PR-04: chờ — full artifact integrity.
- PR-05: chờ — scenario composition.
- PR-06: chờ — freshness triage.
- External: GEO-20 và dedicated Cloudflare CI credentials HOLD_EXTERNAL.

Pre-flight: Geo policy được dùng bởi engine, proposal và queue; routing helper được dùng chung bởi UI/prerender; release manifest phải sinh sau pages/offline/queue. Plan v1 ở biên không đổi.

Ruling: Làm trong checkout hiện tại trên từng feature branch kế tiếp, giữ attachment ngoài commit — phù hợp quy trình trước và không có thay đổi code chưa lưu. Mỗi phần được kiểm tra rồi mở PR riêng; không bỏ gate khi có lỗi.

Baseline: npm test 47/47; main và origin/main b82d016.
`nPR-02: complete. Regression metadata RED→GREEN; 49 unit tests, content gate, TypeScript/build, 11 browser tests (including legacy smoke) PASS. 0 real pins promoted. Registry/schema cannot replace human evidence review.
`nPR-03: complete. Shared base-aware routes, canonical public anchors, legacy replaceState + head sync. 51 unit, build and 13 browser tests PASS; all 227 article URLs checked for static canonical. Public navigation reload is intentional; local storage remains compatible.
`nPR-04: complete. Manifest generated last, all 239 public files hashed; verifier compares manifest digest/SHA/full asset list and bounded HTTP probes. Mutation/404/missing SW/SHA tests RED→GREEN. 52 unit and 13 browser PASS, local HTTP verifier 239/239 PASS. Successful evidence removed before every attempt. Excluded manifest itself avoids self hash recursion.
`nPR-05: complete. Proposal model distinct from Plan v1, up to three alternatives; scenario/kind constraints explicit, unknown costs kept unknown, paired activity/venue one leg, role swap recomputes totals. 56 scenario/unit tests at feature build PASS, 13 regression browser plus new append/mobile test PASS. Existing outline API delegates to proposal composition. No claims of booking, opening hours or travel ETA.
`nPR-06: implemented. Offline deterministic source triage + optional low-concurrency cached probes, weekly read-only artifact workflow. Fake-clock/network mocks RED→GREEN; two report runs have identical fingerprint. 171 sources, 91 venues, 32 duplicate candidates (not confirmed duplicates). No source dates or facts auto-updated. Issue creation omitted as optional to avoid unsolicited notification. Final review and release gates pending.
