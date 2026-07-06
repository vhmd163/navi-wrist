# NaviWrist

Ứng dụng dẫn đường turn-by-turn cho **Huawei Watch GT5 Pro**, tối ưu cho người đi **xe máy tại Việt Nam**: tìm đường trên iPhone, dẫn đường độc lập trên đồng hồ — không cần rút điện thoại ra khỏi túi.

## Vấn đề giải quyết

Người đi xe máy không thể nhìn điện thoại khi chạy xe. Google Maps/Petal Maps không hỗ trợ dẫn đường trên GT series. NaviWrist lấp khoảng trống này: liếc cổ tay + rung cảnh báo là đủ để đi đúng đường.

## Cách hoạt động

1. **iPhone**: tìm điểm đến, chọn route (Google Routes API), xem trước trên bản đồ.
2. **Bấm "Bắt đầu"**: route được nén và gửi **một lần** xuống đồng hồ qua Wear Engine.
3. **GT5 Pro tự dẫn đường**: dùng GPS của chính đồng hồ, tự map-matching, tự tính điểm rẽ tiếp theo, rung khi sắp quẹo. Điện thoại cất túi, mất kết nối vẫn dẫn tiếp.

## Kiến trúc

```
┌─────────────┐   route + steps + ctx   ┌──────────────────┐
│  iPhone app  │ ──── Wear Engine ────►  │  GT5 Pro app      │
│  (Swift)     │       (1 lần/route)     │  (Lite Wearable)  │
│              │                         │                    │
│ · Google     │                         │ · GPS riêng        │
│   Routes API │                         │ · Map-matching     │
│ · Maps SDK   │                         │ · Canvas minimap   │
└──────┬───────┘                         │ · Rung cảnh báo    │
       │                                 └──────────────────┘
┌──────▼───────┐
│ NestJS API   │  · Proxy Google Routes (giấu key, quota cap)
│ (TypeScript) │  · Overpass/OSM: geometry ngã tư quanh điểm rẽ
│              │  · Ghép + nén payload, cache theo geohash
│              │  · Favorites, history, share route
└──────────────┘
```

**Nguyên tắc thiết kế cốt lõi**: đồng hồ là thiết bị dẫn đường độc lập sau khi nhận route. Mọi tính toán nặng (routing, lấy geometry, nén) làm trước ở phone/backend; đồng hồ chỉ transform + vẽ.

## Tech stack

| Thành phần | Công nghệ |
|---|---|
| Backend | NestJS (TypeScript), Overpass API, Google Routes API |
| iOS | Swift, Google Maps SDK, CoreLocation, Wear Engine iOS SDK |
| Watch | HarmonyOS Lite Wearable (JS + HML/CSS), DevEco Studio |
| Giao tiếp phone↔watch | Huawei Wear Engine (qua app Huawei Health) |
| Map data | Google Routes (tuyến chính) + OpenStreetMap (đường nhánh ngã tư) |

## Cấu trúc repo

```
navi-wrist/
├── apps/
│   ├── api/        # NestJS backend
│   ├── ios/        # Swift iPhone app
│   └── watch/      # Lite Wearable app (DevEco Studio)
├── packages/
│   └── shared/     # Payload schema, polyline codec, types
├── docs/
│   ├── PLAN.md            # Kế hoạch phát triển
│   ├── DESIGN_SYSTEM.md   # Design system màn hình watch
│   └── PAYLOAD.md         # Đặc tả payload phone → watch
└── README.md
```

## Ràng buộc phần cứng cần nhớ (GT5 Pro / Lite Wearable)

- Màn tròn 466×466 AMOLED 1.43".
- Runtime JS yếu, RAM ít: không vẽ map tiles, chỉ vẽ polyline; hạn chế allocation, sliding window khi map-matching.
- HAP size giới hạn nhỏ (vài MB); không truy cập internet trực tiếp — mọi data qua Wear Engine.
- Wear Engine message ~1KB; dữ liệu lớn dùng file transfer / chunk.
- `@system.geolocation` cho GPS, `@system.brightness.setKeepScreenOn` giữ màn hình sáng, `@system.storage` persist state chống kill.

## Giấy phép & đăng ký cần làm sớm

- [ ] Tài khoản Huawei Developer + đăng ký **Wear Engine** (duyệt thủ công, chờ lâu — nộp ngay).
- [ ] Google Cloud project + Routes API, Static Maps API, đặt quota cap (~300 req/ngày → $0).
- [ ] Apple Developer account (chạy app iOS trên máy thật cần ít nhất free provisioning).
