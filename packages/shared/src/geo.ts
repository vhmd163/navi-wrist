import type { LatLng, XY } from './types.js';

export const M_PER_DEG_LAT = 111320;

/** Mét/độ kinh tuyến tại vĩ độ cho trước */
export function mPerDegLng(lat: number): number {
  return M_PER_DEG_LAT * Math.cos((lat * Math.PI) / 180);
}

/**
 * Chiếu equirectangular: LatLng → mét tương đối so với origin.
 * Đủ chính xác trong bán kính vài km — đúng nhu cầu viewport watch.
 */
export function project(origin: LatLng, p: LatLng): XY {
  const kx = mPerDegLng(origin[0]);
  return [(p[1] - origin[1]) * kx, (p[0] - origin[0]) * M_PER_DEG_LAT];
}

/** Ngược lại: mét tương đối → LatLng */
export function unproject(origin: LatLng, xy: XY): LatLng {
  const kx = mPerDegLng(origin[0]);
  return [origin[0] + xy[1] / M_PER_DEG_LAT, origin[1] + xy[0] / kx];
}

/** Khoảng cách mét giữa 2 điểm (equirectangular — nhanh, đủ cho <10km) */
export function fastDistance(a: LatLng, b: LatLng): number {
  const [x, y] = project(a, b);
  return Math.sqrt(x * x + y * y);
}

/** Khoảng cách từ điểm p tới đoạn thẳng [a,b], tất cả ở hệ mét XY */
export function pointToSegment(p: XY, a: XY, b: XY): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 0) {
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
  }
  const cx = a[0] + t * dx;
  const cy = a[1] + t * dy;
  const ex = p[0] - cx;
  const ey = p[1] - cy;
  return Math.sqrt(ex * ex + ey * ey);
}
