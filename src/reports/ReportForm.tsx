import { usePreventRemove } from '@react-navigation/native';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories, type ReportFields, type ReportLocation } from './report';
import { ReportButton } from './ReportButton';
import type { FormFields } from './reportFormState';
import { ReportLocationField } from './ReportLocationField';
import { ReportPhotoField } from './ReportPhotoField';
import { storedPhotoUri } from './reportPhotos';
import { useReportForm } from './useReportForm';

type Props = {
  initial: ReportFields;
  photoName?: string | null;
  location?: ReportLocation;
  save: (fields: FormFields) => Promise<unknown>;
  onSaved: () => void;
};

export function ReportForm({ initial, photoName, location, save, onSaved }: Props) {
  const { fields, status, error, change, submit } = useReportForm(initial, save);
  const saving = status === 'saving';
  const locked = saving || status === 'success';
  usePreventRemove(saving, () => {});

  useEffect(() => {
    if (status === 'success') onSaved();
  }, [onSaved, status]);

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          accessibilityLabel="Title, required"
          editable={!locked}
          value={fields.title}
          onChangeText={(title) => change({ title })}
          style={styles.input}
        />
        {status === 'editing' && error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <Text style={styles.label}>Category</Text>
        <View accessibilityRole="radiogroup" style={styles.categories}>
          {categories.map((category) => (
            <Pressable
              key={category}
              accessibilityRole="radio"
              accessibilityState={{ checked: fields.category === category, disabled: locked }}
              disabled={locked}
              onPress={() => change({ category })}
              style={[styles.category, fields.category === category && styles.selected]}
            >
              <Text style={styles.label}>{category}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Note (optional)</Text>
        <TextInput
          accessibilityLabel="Note, optional"
          editable={!locked}
          value={fields.note}
          onChangeText={(note) => change({ note })}
          multiline
          style={[styles.input, styles.note]}
        />
        <ReportPhotoField
          uri={fields.photoUri ?? (photoName ? storedPhotoUri(photoName) : undefined)}
          disabled={locked}
          onPhoto={(photoUri) => change({ photoUri })}
        />
        <ReportLocationField
          location={fields.location ?? location}
          disabled={locked}
          onLocation={(location) => change({ location })}
        />
        {status === 'error' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <ReportButton label={saving ? 'Saving…' : 'Save report'} disabled={locked} onPress={submit} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 10 },
  label: { fontSize: 16, fontWeight: '600', color: '#183329' },
  input: {
    minHeight: 48, borderWidth: 1, borderColor: '#8d9c91', borderRadius: 12,
    backgroundColor: '#fff', color: '#183329', fontSize: 16, padding: 12,
  },
  note: { minHeight: 110, textAlignVertical: 'top' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  category: {
    minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: '#8d9c91', borderRadius: 12, backgroundColor: '#fff',
  },
  selected: { backgroundColor: '#dceee1', borderColor: '#225543' },
  error: { color: '#8b2119', fontSize: 16 },
});
