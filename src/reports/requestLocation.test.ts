import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  Accuracy,
  getCurrentPositionAsync,
  getForegroundPermissionsAsync,
  PermissionStatus,
  requestForegroundPermissionsAsync,
  type LocationObject,
} from 'expo-location';

import { requestLocation } from './requestLocation';

jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  PermissionStatus: { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' },
  getCurrentPositionAsync: jest.fn(),
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
}));

const granted = { status: PermissionStatus.GRANTED, granted: true, canAskAgain: true, expires: 'never' as const };
const position: LocationObject = {
  coords: {
    latitude: 55.84, longitude: -4.43, accuracy: 8.4,
    altitude: null, altitudeAccuracy: null, heading: null, speed: null,
  },
  timestamp: 1795000000000,
};

beforeEach(() => {
  jest.resetAllMocks();
});

test('requests foreground permission before taking a single position', async () => {
  jest.mocked(getForegroundPermissionsAsync).mockResolvedValue({
    ...granted, status: PermissionStatus.UNDETERMINED, granted: false,
  });
  jest.mocked(requestForegroundPermissionsAsync).mockResolvedValue(granted);
  jest.mocked(getCurrentPositionAsync).mockResolvedValue(position);

  await expect(requestLocation(new AbortController().signal)).resolves.toEqual({
    status: 'ready',
    location: { latitude: 55.84, longitude: -4.43, accuracy: 8.4, locatedAt: position.timestamp },
  });
  expect(requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(getCurrentPositionAsync).toHaveBeenCalledTimes(1);
  expect(getCurrentPositionAsync).toHaveBeenCalledWith(expect.objectContaining({ accuracy: Accuracy.High }));
});

test('does not ask for a position when permission is blocked', async () => {
  jest.mocked(getForegroundPermissionsAsync).mockResolvedValue({
    ...granted, status: PermissionStatus.DENIED, granted: false, canAskAgain: false,
  });

  await expect(requestLocation(new AbortController().signal)).resolves.toEqual({ status: 'blocked' });
  expect(requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  expect(getCurrentPositionAsync).not.toHaveBeenCalled();
});

test('ignores a late position after cancellation', async () => {
  jest.mocked(getForegroundPermissionsAsync).mockResolvedValue(granted);
  const started = Promise.withResolvers<void>();
  const fix = Promise.withResolvers<LocationObject>();
  jest.mocked(getCurrentPositionAsync).mockImplementation(() => {
    started.resolve();
    return fix.promise;
  });

  const controller = new AbortController();
  const request = requestLocation(controller.signal);
  await started.promise;
  controller.abort();
  fix.resolve(position);
  await expect(request).resolves.toBeUndefined();
});
