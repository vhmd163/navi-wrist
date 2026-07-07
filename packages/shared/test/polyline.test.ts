import { describe, expect, it } from 'vitest';
import { encodePolyline, decodePolyline } from '../src/polyline.js';
import type { LatLng } from '../src/types.js';

describe('polyline codec', () => {
  it('khớp ví dụ chuẩn trong docs của Google', () => {
    const points: LatLng[] = [
      [38.5, -120.2],
      [40.7, -120.95],
      [43.252, -126.453],
    ];
    expect(encodePolyline(points)).toBe('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
    expect(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@')).toEqual(points);
  });

  it('roundtrip route Sài Gòn giữ độ chính xác 1e-5', () => {
    const points: LatLng[] = [
      [10.7769, 106.7009],
      [10.77712, 106.70155],
      [10.77801, 106.70233],
      [10.77935, 106.70301],
      [10.79451, 106.72198],
    ];
    const decoded = decodePolyline(encodePolyline(points));
    expect(decoded.length).toBe(points.length);
    decoded.forEach((p, i) => {
      expect(p[0]).toBeCloseTo(points[i]![0], 5);
      expect(p[1]).toBeCloseTo(points[i]![1], 5);
    });
  });

  it('xử lý mảng rỗng và 1 điểm', () => {
    expect(decodePolyline(encodePolyline([]))).toEqual([]);
    const one = decodePolyline(encodePolyline([[10.5, 106.5]]));
    expect(one[0]![0]).toBeCloseTo(10.5, 5);
  });
});
