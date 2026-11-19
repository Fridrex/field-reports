import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, Button, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DraftCard } from './DraftCard';
import type { ReportFilter } from './report';
import { ReportButton } from './ReportButton';
import { ReportList } from './ReportList';
import type { ReportRoutes } from './routes';
import { useReports } from './useReports';

const filters: { value: ReportFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
];

export function ReportsScreen({ navigation }: NativeStackScreenProps<ReportRoutes, 'Reports'>) {
  const { filter, setFilter, query, reload, draftQuery, reloadDraft } = useReports();
  const draft = draftQuery.status === 'ready' ? draftQuery.data : null;

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <View style={styles.filters}>
        {filters.map(({ value, label }) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === value }}
            onPress={() => setFilter(value)}
            style={[styles.filter, filter === value && styles.selected]}
          >
            <Text style={styles.label}>{label}</Text>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Nearby')}
          style={({ pressed }) => [styles.filter, pressed && styles.selected]}
        >
          <Text style={styles.label}>Nearby</Text>
        </Pressable>
      </View>
      {query.status === 'ready' ? (
        <ReportList
          reports={query.data}
          emptyMessage="No reports in this view."
          header={draftQuery.status === 'error' ? (
            <View style={styles.draftError}>
              <Text accessibilityRole="alert" style={styles.secondary}>Could not load the draft.</Text>
              <ReportButton label="Try loading the draft again" tone="secondary" onPress={reloadDraft} />
            </View>
          ) : draft ? (
            <DraftCard
              draft={draft}
              onOpen={() => navigation.navigate('Editor', { draftId: draft.id })}
              onDeleted={reloadDraft}
            />
          ) : undefined}
          onOpen={(id) => navigation.navigate('Report', { id })}
        />
      ) : query.status === 'error' ? (
        <View style={styles.list}>
          <Text accessibilityRole="alert" style={styles.secondary}>Could not load reports.</Text>
          <Button title="Try again" onPress={reload} />
        </View>
      ) : (
        <ActivityIndicator accessibilityLabel="Loading reports" />
      )}
      <View style={styles.footer}>
        <ReportButton label="New report" onPress={() => navigation.navigate('Editor', {})} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  filter: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8d9c91',
    backgroundColor: '#fff',
  },
  selected: { backgroundColor: '#dceee1', borderColor: '#225543' },
  label: { color: '#183329', fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  draftError: { gap: 8 },
  footer: { marginTop: 'auto', paddingHorizontal: 16, paddingBottom: 12 },
  secondary: { color: '#42544d', fontSize: 16 },
});
