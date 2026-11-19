import type { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';

import type { ReportSummary } from './report';
import { StatusBadge } from './StatusBadge';

type Props = {
  reports: (ReportSummary & { distanceMeters?: number })[];
  emptyMessage: string;
  header?: ReactElement;
  onOpen: (id: number) => void;
};

function distanceLabel(meters: number) {
  if (meters < 10) return 'Less than 10 m away';
  if (meters < 1000) return `About ${Math.round(meters / 10) * 10} m away`;
  return `About ${(meters / 1000).toFixed(1)} km away`;
}

export function ReportList({ reports, emptyMessage, header, onOpen }: Props) {
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={reports}
      keyExtractor={(report) => String(report.id)}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={styles.secondary}>{emptyMessage}</Text>}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpen(item.id)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Text style={styles.title}>{item.title}</Text>
          {item.distanceMeters !== undefined && (
            <Text style={styles.distance}>{distanceLabel(item.distanceMeters)}</Text>
          )}
          <Text style={styles.secondary}>
            {item.category} · Updated {new Date(item.updatedAt).toLocaleDateString()}
          </Text>
          <StatusBadge status={item.status} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  row: { padding: 16, gap: 6, borderRadius: 14, backgroundColor: '#fff' },
  pressed: { backgroundColor: '#e8f1e7' },
  title: { color: '#183329', fontSize: 19, fontWeight: '700' },
  secondary: { color: '#42544d', fontSize: 16 },
  distance: { color: '#225543', fontSize: 16, fontWeight: '600' },
});
