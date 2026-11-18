import { StyleSheet, Text, View } from 'react-native';

import type { ReportLocation } from './report';

export function LocationDetails({ location }: { location: ReportLocation }) {
  const { latitude, longitude, accuracy, locatedAt } = location;
  const lat = latitude.toFixed(5);
  const lon = longitude.toFixed(5);
  return (
    <View style={styles.details}>
      <Text accessibilityLabel={`Latitude ${lat}, longitude ${lon}`} style={styles.text}>
        {lat}, {lon}
      </Text>
      <Text style={styles.text}>
        {accuracy === null ? 'Accuracy unavailable' : `Accuracy about ${Math.ceil(accuracy)} m`}
      </Text>
      <Text style={styles.text}>Captured {new Date(locatedAt).toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  details: { gap: 4 },
  text: { color: '#42544d', fontSize: 16 },
});
