import type { LatLng } from './types.js';
import { project, pointToSegment } from './geo.js';

/**
 * Douglas-Peucker trên hệ mét (tolerance tính bằng mét).
 * Trả về polyline mới + mảng map index mới → index gốc
 * (cần để giữ RouteStep.i trỏ đúng điểm sau khi simplify).
 */
export function simplify(
  points: LatLng[],
  toleranceM: number,
): { points: LatLng[]; indexMap: number[] } {
  if (points.length <= 2) {
    return { points: points.slice(), indexMap: points.map((_, i) => i) };
  }

  const origin = points[0]!;
  const xy = points.map((p) => project(origin, p));
  const keep = new Array<boolean>(points.length).fill(false);
  keep[0] = true;
  keep[points.length - 1] = true;

  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length > 0) {
    const [start, end] = stack.pop()!;
    let maxDist = 0;
    let maxIdx = -1;
    for (let i = start + 1; i < end; i++) {
      const d = pointToSegment(xy[i]!, xy[start]!, xy[end]!);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > toleranceM && maxIdx > 0) {
      keep[maxIdx] = true;
      stack.push([start, maxIdx], [maxIdx, end]);
    }
  }

  const out: LatLng[] = [];
  const indexMap: number[] = [];
  for (let i = 0; i < points.length; i++) {
    if (keep[i]) {
      out.push(points[i]!);
      indexMap.push(i);
    }
  }
  return { points: out, indexMap };
}

/**
 * Sau simplify, dời step index gốc → index mới (điểm gần nhất còn giữ).
 * Điểm maneuver luôn nên được ép giữ trước khi gọi hàm này (xem forceKeep).
 */
export function remapIndex(indexMap: number[], originalIdx: number): number {
  let lo = 0;
  let hi = indexMap.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (indexMap[mid]! < originalIdx) lo = mid + 1;
    else hi = mid;
  }
  const cur = indexMap[lo]!;
  if (cur === originalIdx || lo === 0) return lo;
  const prev = indexMap[lo - 1]!;
  return originalIdx - prev <= cur - originalIdx ? lo - 1 : lo;
}

/** Simplify nhưng ép giữ các index quan trọng (điểm maneuver) */
export function simplifyKeeping(
  points: LatLng[],
  toleranceM: number,
  forceKeep: number[],
): { points: LatLng[]; indexMap: number[] } {
  const keepSet = new Set(forceKeep);
  const segments: Array<[number, number]> = [];
  const sorted = [...keepSet].sort((a, b) => a - b);
  let prev = 0;
  for (const idx of sorted) {
    if (idx > prev) segments.push([prev, idx]);
    prev = idx;
  }
  if (prev < points.length - 1) segments.push([prev, points.length - 1]);

  const outPoints: LatLng[] = [];
  const indexMap: number[] = [];
  for (const [start, end] of segments) {
    const part = simplify(points.slice(start, end + 1), toleranceM);
    const from = outPoints.length === 0 ? 0 : 1;
    for (let j = from; j < part.points.length; j++) {
      outPoints.push(part.points[j]!);
      indexMap.push(part.indexMap[j]! + start);
    }
  }
  return { points: outPoints, indexMap };
}
