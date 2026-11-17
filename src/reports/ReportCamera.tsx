import { CameraView } from 'expo-camera';
import { useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttachmentPreview } from './AttachmentPreview';
import { ReportButton } from './ReportButton';

export function ReportCamera({ onClose, onPhoto }: { onClose: () => void; onPhoto: (uri: string) => void }) {
  const camera = useRef<CameraView>(null);
  const capturing = useRef(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<string>();
  const [error, setError] = useState<string>();

  async function capture() {
    if (!ready || capturing.current) return;
    capturing.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const result = await camera.current?.takePictureAsync({ quality: 0.75 });
      if (!result?.uri) throw new Error('Missing photo');
      setReady(false);
      setPhoto(result.uri);
    } catch {
      setError('Could not take the photo. Try again.');
    } finally {
      capturing.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!capturing.current) onClose(); }}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.preview}>
          {photo ? <AttachmentPreview uri={photo} /> : (
            <CameraView
              ref={camera}
              facing="back"
              onCameraReady={() => setReady(true)}
              onMountError={() => setError('Could not open the camera.')}
              style={styles.camera}
            />
          )}
        </View>
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        {photo ? (
          <>
            <ReportButton label="Use photo" onPress={() => onPhoto(photo)} />
            <ReportButton label="Retake photo" tone="secondary" onPress={() => setPhoto(undefined)} />
          </>
        ) : (
          <ReportButton
            label={busy ? 'Taking photo…' : 'Take photo'}
            onPress={capture}
            disabled={!ready || busy}
          />
        )}
        <ReportButton label="Cancel" tone="secondary" disabled={busy} onPress={onClose} />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 10, backgroundColor: '#f2f5ee' },
  preview: { flex: 1, justifyContent: 'center', overflow: 'hidden', borderRadius: 12 },
  camera: { flex: 1 },
  error: { color: '#8b2119', fontSize: 16 },
});
