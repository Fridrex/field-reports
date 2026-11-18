import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { canSortByDistance, sortNearby } from './nearby';
import type { ReportLocation } from './report';
import { ReportButton } from './ReportButton';
import { ReportList } from './ReportList';
import { listOpenReportsWithLocation } from './reportsRepository';
import type { ReportRoutes } from './routes';
import { useFocusedQuery } from './useFocusedQuery';
import { useLocationRequest } from './useLocationRequest';

export function NearbyScreen({ navigation }: NativeStackScreenProps<ReportRoutes, 'Nearby'>) {
  const { position, locate, cancel } = useLocationRequest();
  const { status } = position;
  const fix = status === 'ready' ? position.location : undefined;
  const accuracy = fix?.accuracy ?? null;
  const findLocation = () => void locate();

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      {fix && accuracy !== null && canSortByDistance(accuracy) ? (
        <>
          <View style={styles.panel}>
            <Text style={styles.text}>
              Straight-line distances · Your location is accurate to about {Math.ceil(accuracy)} m.
            </Text>
            <ReportButton label="Refresh location" tone="secondary" onPress={findLocation} />
          </View>
          <NearbyReports from={fix} onOpen={(id) => navigation.navigate('Report', { id })} />
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.panel}>
          {status === 'locating' ? (
            <>
              <Text accessibilityLiveRegion="polite" style={styles.text}>Finding your location…</Text>
              <ReportButton label="Cancel location request" tone="secondary" onPress={cancel} />
            </>
          ) : (
            <>
              {status === 'idle' ? (
                <Text style={styles.text}>See open reports with a saved location, nearest first.</Text>
              ) : (
                <Text accessibilityRole="alert" style={styles.text}>
                  {fix ? 'Location is too imprecise to sort reports by distance.' : 'Your location is unavailable.'}
                </Text>
              )}
              <ReportButton label={status === 'idle' ? 'Use current location' : 'Try location again'} onPress={findLocation} />
              {status !== 'idle' && (
                <ReportButton label="Back to reports by date" tone="secondary" onPress={navigation.goBack} />
              )}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function NearbyReports({ from, onOpen }: { from: ReportLocation; onOpen: (id: number) => void }) {
  const db = useSQLiteContext();
  const readReports = useCallback(async () => sortNearby(await listOpenReportsWithLocation(db), from), [db, from]);
  const { query, reload } = useFocusedQuery(readReports);

  if (query.status === 'loading') return <ActivityIndicator accessibilityLabel="Loading nearby reports" />;
  if (query.status === 'error') {
    return (
      <View style={styles.panel}>
        <Text accessibilityRole="alert" style={styles.text}>Could not load nearby reports.</Text>
        <ReportButton label="Try again" tone="secondary" onPress={reload} />
      </View>
    );
  }
  return (
    <ReportList reports={query.data} emptyMessage="No open reports with a saved location." onOpen={onOpen} />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  panel: { padding: 16, gap: 10 },
  text: { color: '#42544d', fontSize: 16 },
});
