/**
 * Payload schema phone → watch (đặc tả: docs/PAYLOAD.md).
 * Lưu ý: watch chạy runtime JS yếu — schema phẳng, số nguyên, không nested sâu.
 */

/** [lat, lng] độ thập phân WGS84 */
export type LatLng = [number, number];

/** Điểm mét tương đối [x, y] so với một mốc (equirectangular) */
export type XY = [number, number];

export enum ManeuverType {
  DEPART = 0,
  TURN_LEFT = 1,
  TURN_RIGHT = 2,
  TURN_SLIGHT_LEFT = 3,
  TURN_SLIGHT_RIGHT = 4,
  TURN_SHARP_LEFT = 5,
  TURN_SHARP_RIGHT = 6,
  UTURN = 7,
  STRAIGHT = 8,
  ROUNDABOUT_LEFT = 9,
  ROUNDABOUT_RIGHT = 10,
  MERGE = 11,
  FORK_LEFT = 12,
  FORK_RIGHT = 13,
  ARRIVE = 14,
}

export interface RouteStep {
  /** Index điểm trên polyline nơi xảy ra maneuver */
  i: number;
  /** Loại rẽ */
  type: ManeuverType;
  /** Khoảng cách (m) từ maneuver trước tới maneuver này */
  dist: number;
  /** Tên đường sau khi rẽ (ngắn gọn, watch hiển thị 1 dòng) */
  name: string;
  /**
   * Đường nhánh quanh điểm rẽ: mảng polyline,
   * tọa độ mét tương đối (int) so với chính điểm rẽ.
   */
  ctx?: XY[][];
}

export interface RoutePayload {
  /** Version schema — watch từ chối version không hỗ trợ */
  v: 1;
  /** Id route (uuid ngắn) — dùng cho resume + re-route */
  id: string;
  /** Tên điểm đến hiển thị */
  dest: string;
  /** Tổng quãng đường (m) */
  totalDist: number;
  /** Tổng thời gian dự kiến (s) */
  totalTime: number;
  /** Polyline đã simplify, encode Google polyline5 */
  polyline: string;
  /** Các bước rẽ, sắp theo thứ tự */
  steps: RouteStep[];
}

/** Message nhỏ qua Wear Engine (ngoài payload route) */
export type WatchMessage =
  | { t: 'REROUTE_REQ'; routeId: string; at: LatLng }
  | { t: 'REROUTE_ACK'; routeId: string }
  | { t: 'NAV_DONE'; routeId: string; movedDist: number };
