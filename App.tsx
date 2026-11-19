import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { Suspense } from 'react';
import { ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { migrateDatabase } from './src/reports/database';
import { NearbyScreen } from './src/reports/NearbyScreen';
import { ReportEditorScreen } from './src/reports/ReportEditorScreen';
import { cleanUnusedPhotos } from './src/reports/reportPhotos';
import { ReportScreen } from './src/reports/ReportScreen';
import { ReportsScreen } from './src/reports/ReportsScreen';
import type { ReportRoutes } from './src/reports/routes';

const Stack = createNativeStackNavigator<ReportRoutes>();

async function openReports(db: SQLiteDatabase) {
  await migrateDatabase(db);
  await cleanUnusedPhotos(db);
}

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#225543',
    background: '#f2f5ee',
    text: '#183329',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <Suspense fallback={<ActivityIndicator accessibilityLabel="Opening Field Reports" />}>
        <SQLiteProvider databaseName="field-reports.db" onInit={openReports} useSuspense>
          <NavigationContainer theme={theme}>
            <Stack.Navigator>
              <Stack.Screen
                name="Reports"
                component={ReportsScreen}
                options={{ title: 'Field Reports' }}
              />
              <Stack.Screen name="Nearby" component={NearbyScreen} />
              <Stack.Screen name="Report" component={ReportScreen} />
              <Stack.Screen
                name="Editor"
                component={ReportEditorScreen}
                options={({ route: { params } }) => ({
                  title: params.draftId !== undefined ? 'Resume draft' : params.id !== undefined ? 'Edit report' : 'New report',
                })}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </SQLiteProvider>
      </Suspense>
    </SafeAreaProvider>
  );
}
