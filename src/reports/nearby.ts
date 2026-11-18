import type { Coordinates, LocatedReport } from './report';

const earthRadiusMeters = 6_371_008.8;
const radians = Math.PI / 180;
const nearbyAccuracyLimit = 100;

export function canSortByDistance(accuracy: number | null) {
  return accuracy !== null && accuracy >= 0 && accuracy <= nearbyAccuracyLimit;
}

export function distanceBetween(from: Coordinates, to: Coordinates) {
  const lat1 = from.latitude * radians;
  const lat2 = to.latitude * radians;
  const deltaLon = (to.longitude - from.longitude) * radians;
  const haversine = Math.sin((lat2 - lat1) / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;

  return 2 * earthRadiusMeters * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function sortNearby(reports: LocatedReport[], from: Coordinates) {
  return reports
    .map((report) => ({ ...report, distanceMeters: distanceBetween(from, report) }))
    .sort((a, b) => a.distanceMeters - b.distanceMeters || b.updatedAt - a.updatedAt || b.id - a.id);
}
