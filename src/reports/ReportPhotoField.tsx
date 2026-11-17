import { useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Keyboard, Linking, StyleSheet, Text, View } from 'react-native';

import { AttachmentPreview } from './AttachmentPreview';
import { ReportButton } from './ReportButton';
import { ReportCamera } from './ReportCamera';

type Props = { uri?: string; disabled: boolean; onPhoto: (uri: string) => void };

export function ReportPhotoField({ uri, disabled, onPhoto }: Props) {
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>();
  const requesting = useRef(false);

  async function openCamera() {
    if (requesting.current) return;
    requesting.current = true;
    Keyboard.dismiss();
    try {
      const current = await getPermission();
      const access = current.granted || !current.canAskAgain ? current : await requestPermission();
      setOpen(access.granted);
      setMessage(access.granted ? undefined : 'Camera access is off. You can still save this report.');
    } catch {
      setMessage('Could not check camera access. Try again.');
    } finally {
      requesting.current = false;
    }
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Photo (optional)</Text>
      {uri && <AttachmentPreview key={uri} uri={uri} />}
      <ReportButton label={uri ? 'Replace photo' : 'Add photo'} tone="secondary"
        disabled={disabled} onPress={openCamera} />
      {message && <Text accessibilityRole="alert" style={styles.message}>{message}</Text>}
      {permission && !permission.canAskAgain && !permission.granted && message && (
        <ReportButton label="Open settings" tone="secondary" disabled={disabled}
          onPress={() => void Linking.openSettings().catch(() => setMessage('Could not open settings.'))} />
      )}
      {open && (
        <ReportCamera
          onClose={() => setOpen(false)}
          onPhoto={(nextUri) => { onPhoto(nextUri); setOpen(false); }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { fontSize: 16, fontWeight: '600', color: '#183329' },
  message: { color: '#42544d', fontSize: 16 },
});
