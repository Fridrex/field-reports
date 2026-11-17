import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { ReportFields } from './report';
import { ReportButton } from './ReportButton';
import { ReportForm } from './ReportForm';
import { createReport, getReport, updateReport } from './reportsRepository';
import type { ReportRoutes } from './routes';
import { useFocusedQuery } from './useFocusedQuery';

const emptyReport: ReportFields = { title: '', category: 'Signage', note: '' };

export function ReportEditorScreen({ navigation, route }: NativeStackScreenProps<ReportRoutes, 'Editor'>) {
  const db = useSQLiteContext();
  const { id } = route.params;

  return id === undefined ? (
    <ReportForm initial={emptyReport} save={(fields) => createReport(db, fields)} onSaved={navigation.goBack} />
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
    const { title, category, note } = query.data;
    return (
      <ReportForm
        initial={{ title, category, note }}
        save={(fields) => updateReport(db, id, fields)}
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
