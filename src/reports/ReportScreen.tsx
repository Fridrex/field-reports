import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttachmentPreview } from './AttachmentPreview';
import { ReportButton } from './ReportButton';
import { photoFiles, storedPhotoUri } from './reportPhotos';
import { deleteReport, getReport, updateReportStatus } from './reportsRepository';
import type { ReportRoutes } from './routes';
import { StatusBadge } from './StatusBadge';
import { useFocusedQuery } from './useFocusedQuery';

export function ReportScreen({ navigation, route }: NativeStackScreenProps<ReportRoutes, 'Report'>) {
  const db = useSQLiteContext();
  const { id } = route.params;
  const readReport = useCallback(() => getReport(db, id), [db, id]);
  const { query, reload } = useFocusedQuery(readReport);
  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const nextStatus = query.status === 'ready' && query.data?.status === 'resolved'
    ? 'open'
    : 'resolved';

  async function write(action: () => Promise<void>, after: () => void, error: string) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    try {
      await action();
      if (navigation.isFocused()) after();
    } catch {
      if (navigation.isFocused()) Alert.alert(error, 'Try again.');
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete report?', 'This report will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void write(async () => {
          const photoName = await deleteReport(db, id);
          if (photoName) photoFiles.remove(photoName);
        }, navigation.goBack, 'Could not delete report'),
      },
    ]);
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {query.status === 'loading' ? (
          <ActivityIndicator accessibilityLabel="Loading report" />
        ) : query.status === 'error' ? (
          <>
            <Text accessibilityRole="alert" style={styles.body}>Could not load this report.</Text>
            <ReportButton label="Try again" onPress={reload} />
          </>
        ) : query.data ? (
          <>
            <Text accessibilityRole="header" style={styles.title}>{query.data.title}</Text>
            <StatusBadge status={query.data.status} />
            <Text style={styles.body}>{query.data.category}</Text>
            <Text style={styles.body}>{query.data.note || 'No note added.'}</Text>
            {query.data.photoName && <AttachmentPreview uri={storedPhotoUri(query.data.photoName)} />}
            <Text style={styles.body}>Updated {new Date(query.data.updatedAt).toLocaleString()}</Text>
            <ReportButton
              label="Edit report"
              disabled={busy}
              onPress={() => navigation.navigate('Editor', { id })}
            />
            <ReportButton
              label={nextStatus === 'open' ? 'Reopen report' : 'Mark resolved'}
              tone="secondary"
              disabled={busy}
              onPress={() => void write(
                () => updateReportStatus(db, id, nextStatus), reload, 'Could not change status',
              )}
            />
            <ReportButton label="Delete report" tone="danger" disabled={busy} onPress={confirmDelete} />
          </>
        ) : (
          <Text style={styles.body}>This report no longer exists.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 14 },
  title: { color: '#183329', fontSize: 28, fontWeight: '700' },
  body: { color: '#42544d', fontSize: 16 },
});
