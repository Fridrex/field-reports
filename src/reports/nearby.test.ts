import { expect, test } from '@jest/globals';

import { canSortByDistance, distanceBetween, sortNearby } from './nearby';
import type { LocatedReport } from './report';

const origin = { latitude: 0, longitude: 0 };

function report(id: number, longitude: number, updatedAt = 1): LocatedReport {
  return {
    id, title: 'Broken sign', category: 'Signage', status: 'open', updatedAt,
    latitude: 0, longitude,
  };
}

test('returns zero for the same location and the expected distance along the equator', () => {
  expect(distanceBetween(origin, origin)).toBe(0);
  expect(distanceBetween(origin, { latitude: 0, longitude: 1 })).toBeCloseTo(111_195.08, 2);
});

test('handles crossing the date line and opposite points', () => {
  expect(distanceBetween({ latitude: 0, longitude: 179.9 }, { latitude: 0, longitude: -179.9 }))
    .toBeCloseTo(22_239.02, 2);
  expect(distanceBetween(origin, { latitude: 0, longitude: 180 })).toBeCloseTo(20_015_114.44, 2);
});

test('sorts three reports from nearest to farthest without changing the input list', () => {
  const reports = [report(1, 0.9), report(2, 0.4), report(3, 0.1)];
  expect(sortNearby(reports, origin).map(({ id }) => id)).toEqual([3, 2, 1]);
  expect(reports.map(({ id }) => id)).toEqual([1, 2, 3]);
});

test('breaks equal distances by latest update and then by ID', () => {
  const reports = [report(1, 1, 15), report(2, -1, 11), report(3, -1, 15)];
  expect(sortNearby(reports, origin).map(({ id }) => id)).toEqual([3, 1, 2]);
});

test('requires a known accuracy of 100 m or better', () => {
  expect(canSortByDistance(100)).toBe(true);
  expect(canSortByDistance(100.1)).toBe(false);
  expect(canSortByDistance(null)).toBe(false);
  expect(canSortByDistance(-1)).toBe(false);
});
