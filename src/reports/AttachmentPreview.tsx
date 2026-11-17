import { useState } from 'react';
import { Image, StyleSheet, Text } from 'react-native';

export function AttachmentPreview({ uri }: { uri: string }) {
  const [missing, setMissing] = useState<string>();

  return missing === uri ? (
    <Text style={styles.missing}>This photo is unavailable.</Text>
  ) : (
    <Image
      accessibilityLabel="Report photo"
      accessible
      onError={() => setMissing(uri)}
      resizeMode="contain"
      source={{ uri }}
      style={styles.photo}
    />
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 12, backgroundColor: '#dde5da' },
  missing: { color: '#42544d', fontSize: 16 },
});
