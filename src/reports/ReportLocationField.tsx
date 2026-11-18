import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, Linking, StyleSheet, Text, View } from 'react-native';

import { LocationDetails } from './LocationDetails';
import type { ReportLocation } from './report';
import { ReportButton } from './ReportButton';
import { requestLocation } from './requestLocation';

type Props = {
  location?: ReportLocation;
  disabled: boolean;
  onLocation: (location: ReportLocation) => void;
};

const messages = {
  denied: 'Location access is off. You can save without a location.',
  blocked: 'Allow location access in Settings, or save without a location.',
  error: 'Could not get a location. Check Location Services and try again.',
};

export function ReportLocationField({ location, disabled, onLocation }: Props) {
  const pending = useRef<AbortController | null>(null);
  const [status, setStatus] = useState<'idle' | 'locating' | keyof typeof messages>('idle');

  useEffect(() => () => pending.current?.abort(), []);

  async function locate() {
    if (disabled || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setStatus('locating');
    Keyboard.dismiss();

    try {
      const result = await requestLocation(controller.signal);
      if (controller.signal.aborted || !result) return;
      if (result.status === 'ready') {
        onLocation(result.location);
        setStatus('idle');
      } else {
        setStatus(result.status);
      }
    } catch {
      if (!controller.signal.aborted) setStatus('error');
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  function cancel() {
    pending.current?.abort();
    pending.current = null;
    setStatus('idle');
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Location (optional)</Text>
      {location && <LocationDetails location={location} />}
      {status === 'locating' ? (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.message}>Finding location…</Text>
          <ReportButton label="Cancel location request" tone="secondary" onPress={cancel} />
        </>
      ) : (
        <>
          {status !== 'idle' && (
            <Text accessibilityRole="alert" style={styles.message}>{messages[status]}</Text>
          )}
          {status === 'blocked' && (
            <ReportButton
              label="Open location settings"
              tone="secondary"
              disabled={disabled}
              onPress={() => void Linking.openSettings().catch(() => Alert.alert('Could not open settings'))}
            />
          )}
          <ReportButton
            label={location ? 'Update location' : 'Use current location'}
            tone="secondary"
            disabled={disabled}
            onPress={locate}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: '#183329', fontSize: 16, fontWeight: '600' },
  message: { color: '#42544d', fontSize: 16 },
});
