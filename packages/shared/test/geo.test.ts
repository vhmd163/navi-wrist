import { describe, expect, it } from 'vitest';
import { project, unproject, fastDistance, pointToSegment } from '../src/geo.js';
import type { LatLng } from '../src/types.js';

const SAIGON: LatLng = [10.7769, 106.7009];

describe('geo', () => {
  it('project/unproject roundtrip', () => {
    const p: LatLng = [10.78, 106.71];
    const back = unproject(SAIGON, project(SAIGON, p));
    expect(back[0]).toBeCloseTo(p[0], 8);
    expect(back[1]).toBeCloseTo(p[1], 8);
  });

  it('fastDistance sát haversine ở cự ly ngắn', () => {
    const b: LatLng = [10.7869, 106.7109];
    const d = fastDistance(SAIGON, b);
    expect(d).toBeGreaterThan(1500);
    expect(d).toBeLessThan(1600);
  });

  it('pointToSegment: điểm giữa vuông góc và điểm ngoài đoạn', () => {
    expect(pointToSegment([5, 5], [0, 0], [10, 0])).toBeCloseTo(5);
    expect(pointToSegment([-3, 4], [0, 0], [10, 0])).toBeCloseTo(5);
    expect(pointToSegment([0, 0], [0, 0], [0, 0])).toBeCloseTo(0);
  });
});
