import { StyleSheet, Text } from 'react-native';

import type { ReportStatus } from './report';

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <Text style={[styles.badge, status === 'resolved' && styles.resolved]}>
      {status === 'open' ? 'Open' : 'Resolved'}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    backgroundColor: '#f9ebc9',
    color: '#63420d',
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  resolved: {
    backgroundColor: '#dceee1',
    color: '#225543',
  },
});
