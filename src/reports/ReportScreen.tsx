import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getReport } from './reportsRepository';
import type { ReportRoutes } from './routes';
import { StatusBadge } from './StatusBadge';
import { useFocusedQuery } from './useFocusedQuery';

export function ReportScreen({ route }: NativeStackScreenProps<ReportRoutes, 'Report'>) {
  const db = useSQLiteContext();
  const { id } = route.params;
  const readReport = useCallback(() => getReport(db, id), [db, id]);
  const { query, reload } = useFocusedQuery(readReport);

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {query.status === 'loading' ? (
          <ActivityIndicator accessibilityLabel="Loading report" />
        ) : query.status === 'error' ? (
          <>
            <Text accessibilityRole="alert" style={styles.body}>Could not load this report.</Text>
            <Button title="Try again" onPress={reload} />
          </>
        ) : query.data ? (
          <>
            <Text accessibilityRole="header" style={styles.title}>{query.data.title}</Text>
            <StatusBadge status={query.data.status} />
            <Text style={styles.body}>{query.data.category}</Text>
            <Text style={styles.body}>{query.data.note || 'No note added.'}</Text>
            <Text style={styles.body}>Updated {new Date(query.data.updatedAt).toLocaleString()}</Text>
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
