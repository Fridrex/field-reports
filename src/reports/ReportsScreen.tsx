import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function ReportsScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.heading}>
          Field Reports
        </Text>
        <Text style={styles.description}>
          Keep track of issues across a park or outdoor site.
        </Text>

        <View style={styles.emptyState}>
          <Text accessibilityRole="header" style={styles.emptyTitle}>
            No reports yet
          </Text>
          <Text style={styles.description}>
            Saved reports will appear here.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f5ee',
  },
  content: {
    padding: 24,
  },
  heading: {
    color: '#183329',
    fontSize: 32,
    fontWeight: '700',
  },
  description: {
    color: '#42544d',
    fontSize: 16,
    lineHeight: 23,
  },
  emptyState: {
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#ffffff',
  },
  emptyTitle: {
    marginBottom: 4,
    color: '#183329',
    fontSize: 18,
    fontWeight: '600',
  },
});
