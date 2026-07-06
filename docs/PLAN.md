# NaviWrist — Kế hoạch phát triển

## Nguyên tắc: de-risk trước, build sau

Hai ẩn số lớn nhất quyết định dự án sống hay chết, phải kiểm chứng **trước khi viết feature**:

1. **GPS trên Lite Wearable**: `geolocation.subscribe` trả tần suất và độ chính xác bao nhiêu khi di chuyển tốc độ xe máy (30–50 km/h)?
2. **Wear Engine iOS → GT5 Pro**: gửi được payload bao lớn, độ trễ bao nhiêu, có ổn định không?

Nếu (1) fail → xem lại kiến trúc (quay về phone-tracking). Nếu (2) fail → tính phương án nhập route thủ công/QR. Cả hai pass → toàn bộ kiến trúc đứng vững.

---

## Phase 0 — Setup & De-risk (tuần 1–2)

- [ ] Đăng ký Huawei Developer, nộp đơn Wear Engine (làm NGAY — duyệt thủ công mất nhiều ngày).
- [ ] Cài DevEco Studio, tạo project Lite Wearable, chạy Hello World trên simulator + máy thật GT5 Pro.
- [ ] **Spike 1 — GPS test**: watch app log `geolocation.subscribe` (timestamp, lat/lng, accuracy) khi đi xe máy 15 phút. Xuất log qua Wear Engine hoặc hiển thị thống kê trên màn.
  - Tiêu chí pass: ≥1 update/2s, accuracy ≤20m ở đường thoáng.
- [ ] **Spike 2 — Wear Engine iOS**: app iOS tối giản gửi text + file 100KB xuống watch, đo latency.
  - Tiêu chí pass: message <2s, file 100KB <15s, không rớt.
- [ ] Google Cloud project, bật Routes API + Static Maps, đặt quota cap.

**Milestone M0**: cả 2 spike pass → chốt kiến trúc.

## Phase 1 — Đường ống dữ liệu (tuần 3–4)

- [ ] `packages/shared`: định nghĩa payload schema (route, steps, ctx), polyline codec (encode/decode + simplify Douglas-Peucker), unit test.
- [ ] `apps/api` (NestJS):
  - [ ] Module `routes`: proxy Google Routes API → chuẩn hóa thành schema nội bộ.
  - [ ] Module `context`: query Overpass lấy đường nhánh quanh mỗi điểm rẽ, lọc highway class, simplify, encode offset int16.
  - [ ] Module `cache`: cache context theo geohash điểm rẽ (Redis hoặc SQLite, TTL dài).
  - [ ] E2E: nhập origin/destination → trả payload hoàn chỉnh <30KB cho route 10km nội thành.
- [ ] `apps/ios`: màn tìm đường cơ bản (search + map + preview route), gọi API backend, nút "Gửi xuống đồng hồ" (Wear Engine file transfer + chunk fallback).

**Milestone M1**: route thật từ iPhone nằm trong storage của watch.

## Phase 2 — Dẫn đường trên watch (tuần 5–7)

- [ ] Module `tracker`: GPS subscribe → map-matching sliding window (nearest segment) → progress index, khoảng cách tới maneuver kế.
- [ ] Module `renderer`: canvas viewport zoom quanh vị trí (heading-up, chevron, route + ctx lines, scale bar) — theo DESIGN_SYSTEM.md.
- [ ] Auto-zoom theo khoảng cách tới điểm rẽ (100m / 250m / 500m, lerp mượt).
- [ ] Màn cảnh báo rẽ fullscreen + rung 2 nhịp (<50m) + vòng tiến độ viền.
- [ ] Màn overview (vuốt trái): fit toàn route, tiến độ, ETA.
- [ ] Phát hiện lệch tuyến (>30m trong 10s) → màn compass về tuyến; gửi yêu cầu re-route về phone nếu còn kết nối.
- [ ] `keepScreenOn` khi dẫn đường + dim mode sau 10s; persist state vào storage mỗi khi qua điểm rẽ (chống kill).

**Milestone M2**: đi thử 1 route 5km ngoài đời thực, đến nơi không cần rút điện thoại.

## Phase 3 — Hoàn thiện & thực địa (tuần 8–9)

- [ ] Test thực địa ≥5 route đa dạng: nội thành đông ngã tư, đường trường, hẻm.
- [ ] Tinh chỉnh: ngưỡng rung, thời điểm cảnh báo theo tốc độ, độ nhạy lệch tuyến.
- [ ] iOS: favorites, lịch sử (lưu qua backend), onboarding hướng dẫn cài watch app.
- [ ] Đo pin watch cho route 1h; tối ưu nếu tụt >15%/h.

**Milestone M3**: dùng hằng ngày được (dogfooding).

## Phase 4 — Phát hành (sau MVP)

- [ ] Nộp watch app lên Watch AppGallery (qua Huawei Health), iOS lên App Store/TestFlight.
- [ ] v2: chế độ đi bộ/xe đạp, ảnh Static Maps tại điểm rẽ, share route giữa users, voice qua phone.

---

## Rủi ro & phương án dự phòng

| Rủi ro | Xác suất | Dự phòng |
|---|---|---|
| GPS watch update chậm/nhiễu | Trung bình | Cảnh báo rẽ sớm hơn theo tốc độ; dead-reckoning đơn giản bằng heading + speed |
| Wear Engine iOS không duyệt / thiếu quyền | Thấp–TB | Fallback: build Android companion tối thiểu (Wear Engine Android trưởng thành hơn) |
| App watch bị kill khi screen-off | Cao | keepScreenOn mặc định + persist/resume <1s |
| Overpass rate limit | Thấp | Cache geohash + self-host Overpass nếu cần |
| HAP vượt size limit | Thấp | Không nhúng asset lớn, icon vẽ bằng canvas |
