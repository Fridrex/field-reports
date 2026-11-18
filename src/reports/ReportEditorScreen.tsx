import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { savedLocation, type ReportFields } from './report';
import { ReportButton } from './ReportButton';
import { ReportForm } from './ReportForm';
import { photoFiles } from './reportPhotos';
import { createReport, getReport, updateReport } from './reportsRepository';
import type { ReportRoutes } from './routes';
import { useFocusedQuery } from './useFocusedQuery';
import { writeWithPhoto } from './writePhoto';

const emptyReport: ReportFields = { title: '', category: 'Signage', note: '' };

export function ReportEditorScreen({ navigation, route }: NativeStackScreenProps<ReportRoutes, 'Editor'>) {
  const db = useSQLiteContext();
  const { id } = route.params;

  return id === undefined ? (
    <ReportForm
      initial={emptyReport}
      save={(fields) => writeWithPhoto(photoFiles, fields.photoUri, async (name) => {
        await createReport(db, fields, { photoName: name, location: fields.location });
        return null;
      })}
      onSaved={navigation.goBack}
    />
  ) : (
    <ExistingReportEditor id={id} onSaved={navigation.goBack} />
  );
}

function ExistingReportEditor({ id, onSaved }: { id: number; onSaved: () => void }) {
  const db = useSQLiteContext();
  const readReport = useCallback(() => getReport(db, id), [db, id]);
  const { query, reload } = useFocusedQuery(readReport);

  if (query.status === 'loading') return <ActivityIndicator accessibilityLabel="Loading report" />;
  if (query.status === 'ready' && query.data) {
    const { title, category, note, photoName } = query.data;
    return (
      <ReportForm
        initial={{ title, category, note }}
        photoName={photoName}
        location={savedLocation(query.data)}
        save={(fields) => writeWithPhoto(photoFiles, fields.photoUri, (name) => updateReport(db, id, fields, {
          photoName: name,
          location: fields.location,
        }))}
        onSaved={onSaved}
      />
    );
  }
  return (
    <View style={styles.message}>
      {query.status === 'error' ? (
        <>
          <Text accessibilityRole="alert">Could not load this report.</Text>
          <ReportButton label="Try again" onPress={reload} />
        </>
      ) : (
        <Text>This report no longer exists.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ message: { padding: 16, gap: 12 } });
