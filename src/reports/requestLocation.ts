import {
  Accuracy,
  getCurrentPositionAsync,
  getForegroundPermissionsAsync,
  requestForegroundPermissionsAsync,
} from 'expo-location';

import type { ReportLocation } from './report';

type LocationResult =
  | { status: 'ready'; location: ReportLocation }
  | { status: 'denied' | 'blocked' };

export async function requestLocation(signal: AbortSignal): Promise<LocationResult | undefined> {
  const current = await getForegroundPermissionsAsync();
  if (signal.aborted) return;

  const permission = current.granted || !current.canAskAgain
    ? current
    : await requestForegroundPermissionsAsync();
  if (signal.aborted) return;
  if (!permission.granted) return { status: permission.canAskAgain ? 'denied' : 'blocked' };

  const { coords, timestamp } = await getCurrentPositionAsync({
    accuracy: Accuracy.High,
    mayShowUserSettingsDialog: false,
  });
  if (signal.aborted) return;

  return {
    status: 'ready',
    location: {
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: coords.accuracy !== null && coords.accuracy >= 0 ? coords.accuracy : null,
      locatedAt: timestamp,
    },
  };
}
