# NaviWrist — Design System (Watch)

Thiết bị đích: Huawei Watch GT5 Pro — màn tròn AMOLED **466×466px**, 1.43", đọc ngoài trời, liếc <1 giây khi đang chạy xe.

## Triết lý

1. **Glanceable**: mọi thông tin quan trọng đọc được trong 1 lần liếc. Chữ to, tương phản cao, không trang trí.
2. **AMOLED-first**: nền đen thuần `#0A0A0A` — tắt pixel, tiết kiệm pin khi keepScreenOn.
3. **Ít allocation**: mọi style/màu là hằng số, không tạo object trong vòng render.

## Màu

| Token | Hex | Dùng cho |
|---|---|---|
| `bg` | `#0A0A0A` | Nền mọi màn hình |
| `route` | `#5DCAA5` | Tuyến sắp đi, mũi tên rẽ, accent chính |
| `routeDim` | `#444441` | Đoạn đã đi qua |
| `ctxRoad` | `#2E2E2C` | Đường nhánh/ngã tư (chỉ nhỉnh hơn nền) |
| `maneuver` | `#EF9F27` | Điểm rẽ tiếp theo (chấm cam) |
| `destination` | `#E24B4A` | Điểm đích (phân biệt với điểm rẽ) |
| `self` | `#FFFFFF` | Chevron vị trí bản thân, số liệu chính |
| `textPri` | `#FFFFFF` | Khoảng cách, số liệu chính |
| `textSec` | `#B4B2A9` | Tên đường |
| `textMut` | `#888780` | Giờ, trạng thái, phụ đề |
| `alert` | `#F09595` | Lệch tuyến, lỗi GPS |
| `alertBg` | `#04342C` | Nền màn cảnh báo rẽ (teal đậm) |
| `ring` | `#1D9E75` | Vòng tiến độ viền màn cảnh báo |

Quy tắc: **teal = đường đi, cam = điểm rẽ, đỏ = đích/cảnh báo, trắng = bản thân**. Không thêm màu mới ngoài bảng.

## Typography

Font hệ thống của watch. Kích thước (px trên canvas 466):

| Vai trò | Size | Weight |
|---|---|---|
| Khoảng cách tới điểm rẽ (màn cảnh báo) | 64 | bold |
| Khoảng cách tới điểm rẽ (màn chính) | 44 | bold |
| Số liệu overview (km còn lại, ETA) | 30 | medium |
| Tên đường | 26 | regular |
| Trạng thái/phụ (giờ, GPS, hint) | 22 | regular |

Tối thiểu 22px — nhỏ hơn không đọc được khi rung xe. Số dùng tabular nếu có.

## Layout màn tròn

- **Safe area**: nội dung chữ nằm trong đường tròn bán kính 210px từ tâm; 4 góc canvas bị cắt.
- **Chevron vị trí** cố định tại `(233, 400)` — 60% chiều cao, dành 2/3 màn cho đoạn đường phía trước (heading-up).
- Vùng trên (y<120): mũi tên rẽ + khoảng cách. Vùng dưới (y>420): tổng quan (km còn lại · ETA).
- Thước scale: góc phải dưới, chữ 20px + vạch 2px, màu `textMut`.

## Minimap (viewport render)

| Thuộc tính | Giá trị |
|---|---|
| Chiếu tọa độ | Equirectangular quanh vị trí hiện tại |
| Hướng | Heading-up (xoay -heading quanh chevron) |
| Zoom auto | <150m tới rẽ: bán kính 100m · thường: 250m · >1km đường thẳng: 500m |
| Chuyển zoom | Lerp theo thời gian ~1s, không nhảy bậc |
| Zoom tay | Crown xoay, tự về auto sau 8s |
| Nét route | 12px, cap tròn; sát điểm rẽ (màn zoom 100m): 16px |
| Nét đã đi | 12px màu `routeDim` |
| Nét đường nhánh | 8px màu `ctxRoad`, vẽ TRƯỚC route |
| Chevron | Tam giác 22×36px trắng, mũi theo hướng di chuyển |
| Điểm rẽ | Chấm cam bán kính 12px |
| Nhịp vẽ | Theo GPS update (~1s/frame), KHÔNG vẽ liên tục |

Thứ tự vẽ mỗi frame: nền → ctx roads → route đã đi → route sắp đi → điểm rẽ → chevron → text/HUD.

## Màn hình & điều hướng

```
        [4. Nhận route] ──Bắt đầu──► [1. Màn chính viewport]
                                        │ ▲
                          <150m tự bật  ▼ │ qua rẽ tự về
                                     [2. Cảnh báo rẽ]
[1] ──vuốt trái──► [3. Overview] ──vuốt phải──► [1]
[1] ──vuốt lên/xuống──► danh sách các bước rẽ
[1] ──lệch tuyến >30m/10s──► [5. Compass về tuyến] ──về tuyến──► [1]
```

| # | Màn | Nội dung chính |
|---|---|---|
| 1 | Chính (viewport) | Minimap zoom + mũi tên rẽ + khoảng cách + HUD dưới |
| 2 | Cảnh báo rẽ | Nền `alertBg`, mũi tên lớn, số 64px, vòng viền tiến độ, rung |
| 3 | Overview | Toàn route north-up, km còn lại, ETA — chỉ xem, không dẫn |
| 4 | Nhận route | Tên đích, quãng đường, thời gian, nút Bắt đầu |
| 5 | Lệch tuyến | Compass mũi tên cam về điểm gần nhất, chạm = xin re-route |

## Haptics

| Sự kiện | Rung |
|---|---|
| Sắp rẽ (150m, tốc độ cao thì sớm hơn) | 1 nhịp ngắn |
| Đến điểm rẽ (50m) | 2 nhịp ngắn |
| Lệch tuyến | 3 nhịp dài |
| Đến đích | 1 nhịp dài + màn kết thúc |

Rung luôn đi kèm thay đổi màn hình — người dùng cảm nhận trước, liếc sau.

## Hành vi màn hình

- `keepScreenOn = true` suốt phiên dẫn đường; tắt khi kết thúc/thoát.
- Dim mode sau 10s không sự kiện: vẽ lại với alpha thấp (nền đen giữ nguyên), thoát dim khi có sự kiện rẽ/lệch tuyến hoặc cử động cổ tay.
- Persist `routeId + progressIndex` vào storage mỗi khi qua điểm rẽ → bị kill thì resume <1s.
