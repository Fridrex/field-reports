import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, Button, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ReportFilter } from './report';
import { ReportButton } from './ReportButton';
import type { ReportRoutes } from './routes';
import { StatusBadge } from './StatusBadge';
import { useReports } from './useReports';

const filters: { value: ReportFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
];

export function ReportsScreen({ navigation }: NativeStackScreenProps<ReportRoutes, 'Reports'>) {
  const { filter, setFilter, query, reload } = useReports();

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
      </View>
      {query.status === 'ready' ? (
        <FlatList
          contentContainerStyle={styles.list}
          data={query.data}
          keyExtractor={(report) => String(report.id)}
          ListEmptyComponent={<Text style={styles.secondary}>No reports in this view.</Text>}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Report', { id: item.id })}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.secondary}>
                {item.category} · Updated {new Date(item.updatedAt).toLocaleDateString()}
              </Text>
              <StatusBadge status={item.status} />
            </Pressable>
          )}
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
  footer: { marginTop: 'auto', paddingHorizontal: 16, paddingBottom: 12 },
  row: { padding: 16, gap: 6, borderRadius: 14, backgroundColor: '#fff' },
  pressed: { backgroundColor: '#e8f1e7' },
  title: { color: '#183329', fontSize: 19, fontWeight: '700' },
  secondary: { color: '#42544d', fontSize: 16 },
});
