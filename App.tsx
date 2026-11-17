import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ReportsScreen } from './src/reports/ReportsScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <ReportsScreen />
    </SafeAreaProvider>
  );
}
