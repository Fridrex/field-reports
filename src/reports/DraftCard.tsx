import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { deleteDraft } from './draftsRepository';
import { DraftChangedError, type DraftSummary } from './report';
import { ReportButton } from './ReportButton';
import { photoFiles } from './reportPhotos';

type Props = {
  draft: DraftSummary;
  onOpen: () => void;
  onDeleted: () => void;
};

export function DraftCard({ draft, onOpen, onDeleted }: Props) {
  const db = useSQLiteContext();
  const deleting = useRef(false);
  const [busy, setBusy] = useState(false);

  async function discard() {
    if (deleting.current) return;
    deleting.current = true;
    setBusy(true);
    try {
      const photoName = await deleteDraft(db, draft.id);
      if (photoName) photoFiles.remove(photoName);
      onDeleted();
    } catch (error) {
      if (error instanceof DraftChangedError) onDeleted();
      else Alert.alert('Could not delete the draft.', 'Try again.');
    } finally {
      deleting.current = false;
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete draft?', 'The saved draft will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void discard() },
    ]);
  }

  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.heading}>Saved draft</Text>
      <Text numberOfLines={2} style={styles.title}>{draft.title.trim() || 'Untitled report'}</Text>
      <ReportButton label="Resume draft" disabled={busy} onPress={onOpen} />
      <ReportButton label="Delete draft" tone="danger" disabled={busy} onPress={confirmDelete} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8, padding: 16, borderRadius: 14, backgroundColor: '#fff' },
  heading: { color: '#183329', fontSize: 18, fontWeight: '700' },
  title: { color: '#42544d', fontSize: 16 },
});
