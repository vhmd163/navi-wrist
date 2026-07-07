import type { LatLng } from './types.js';

/**
 * Google Encoded Polyline Algorithm Format (precision 5).
 * Logic thuần ES5-friendly để port nguyên xi sang Lite Wearable JS.
 */

const FACTOR = 1e5;

function encodeSigned(value: number, out: string[]): void {
  let v = value < 0 ? ~(value << 1) : value << 1;
  while (v >= 0x20) {
    out.push(String.fromCharCode((0x20 | (v & 0x1f)) + 63));
    v >>= 5;
  }
  out.push(String.fromCharCode(v + 63));
}

export function encodePolyline(points: LatLng[]): string {
  const out: string[] = [];
  let prevLat = 0;
  let prevLng = 0;
  for (const [lat, lng] of points) {
    const iLat = Math.round(lat * FACTOR);
    const iLng = Math.round(lng * FACTOR);
    encodeSigned(iLat - prevLat, out);
    encodeSigned(iLng - prevLng, out);
    prevLat = iLat;
    prevLng = iLng;
  }
  return out.join('');
}

export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    for (let coord = 0; coord < 2; coord++) {
      let result = 0;
      let shift = 0;
      let b: number;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (coord === 0) lat += delta;
      else lng += delta;
    }
    points.push([lat / FACTOR, lng / FACTOR]);
  }
  return points;
}
