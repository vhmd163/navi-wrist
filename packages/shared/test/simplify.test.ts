import { describe, expect, it } from 'vitest';
import { simplify, simplifyKeeping, remapIndex } from '../src/simplify.js';
import { fastDistance } from '../src/geo.js';
import type { LatLng } from '../src/types.js';

function zigzagRoute(n: number): LatLng[] {
  const points: LatLng[] = [];
  for (let i = 0; i < n; i++) {
    points.push([10.7769 + i * 0.0001, 106.7009 + (i % 2) * 0.000004]);
  }
  return points;
}

describe('simplify', () => {
  it('loại điểm nhiễu nhỏ hơn tolerance', () => {
    const noisy = zigzagRoute(100);
    const { points } = simplify(noisy, 5);
    expect(points.length).toBeLessThan(10);
    expect(points[0]).toEqual(noisy[0]);
    expect(points[points.length - 1]).toEqual(noisy[noisy.length - 1]);
  });

  it('giữ khúc cua thật (lệch lớn hơn tolerance)', () => {
    const route: LatLng[] = [
      [10.7769, 106.7009],
      [10.7779, 106.7009],
      [10.7789, 106.7009],
      [10.7789, 106.7020],
      [10.7789, 106.7031],
    ];
    const { points } = simplify(route, 5);
    const corner = points.find((p) => fastDistance(p, [10.7789, 106.7009]) < 1);
    expect(corner).toBeDefined();
  });

  it('simplifyKeeping ép giữ điểm maneuver + remapIndex trỏ đúng', () => {
    const noisy = zigzagRoute(100);
    const maneuverIdx = 50;
    const { points, indexMap } = simplifyKeeping(noisy, 5, [maneuverIdx]);
    const newIdx = remapIndex(indexMap, maneuverIdx);
    expect(indexMap[newIdx]).toBe(maneuverIdx);
    expect(points[newIdx]).toEqual(noisy[maneuverIdx]);
  });

  it('indexMap tăng dần, không trùng', () => {
    const { indexMap } = simplifyKeeping(zigzagRoute(60), 5, [10, 30, 30, 45]);
    for (let i = 1; i < indexMap.length; i++) {
      expect(indexMap[i]!).toBeGreaterThan(indexMap[i - 1]!);
    }
  });
});
