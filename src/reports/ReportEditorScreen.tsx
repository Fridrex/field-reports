import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { getDraft, publishDraft, saveDraft } from './draftsRepository';
import { savedLocation, type ReportDraft, type ReportFields } from './report';
import { ReportButton } from './ReportButton';
import { ReportForm } from './ReportForm';
import { photoFiles } from './reportPhotos';
import { createReport, getReport, updateReport } from './reportsRepository';
import type { ReportRoutes } from './routes';
import { useFocusedQuery } from './useFocusedQuery';
import { writeWithPhoto } from './writePhoto';

const emptyReport: ReportFields = { title: '', category: 'Signage', note: '' };

export function ReportEditorScreen({ navigation, route }: NativeStackScreenProps<ReportRoutes, 'Editor'>) {
  const { id, draftId } = route.params;
  if (draftId !== undefined) return <SavedEditor id={draftId} isDraft onSaved={navigation.goBack} />;
  if (id !== undefined) return <SavedEditor id={id} onSaved={navigation.goBack} />;
  return <NewReportEditor onSaved={navigation.goBack} />;
}

function NewReportEditor({ draft, onSaved }: { draft?: ReportDraft; onSaved: () => void }) {
  const db = useSQLiteContext();
  const { title, category, note } = draft ?? emptyReport;
  return (
    <ReportForm
      initial={{ title, category, note }}
      photoName={draft?.photoName}
      location={draft ? savedLocation(draft) : undefined}
      save={(fields) => writeWithPhoto(photoFiles, fields.photoUri, async (photoName) => {
        const attachments = { photoName, location: fields.location };
        if (draft) return publishDraft(db, draft.id, fields, attachments);
        await createReport(db, fields, attachments);
        return null;
      })}
      saveDraft={(fields) => writeWithPhoto(photoFiles, fields.photoUri, (photoName) =>
        saveDraft(db, fields, { photoName, location: fields.location }, draft?.id))}
      onSaved={onSaved}
    />
  );
}

function SavedEditor({ id, isDraft = false, onSaved }: { id: number; isDraft?: boolean; onSaved: () => void }) {
  const db = useSQLiteContext();
  const read = useCallback(() => isDraft ? getDraft(db, id) : getReport(db, id), [db, id, isDraft]);
  const { query, reload } = useFocusedQuery(read);
  const item = isDraft ? 'draft' : 'report';

  if (query.status === 'loading') return <ActivityIndicator accessibilityLabel={`Loading ${item}`} />;
  if (query.status === 'ready' && query.data) {
    if (isDraft) return <NewReportEditor draft={query.data} onSaved={onSaved} />;
    const { title, category, note, photoName } = query.data;
    return (
      <ReportForm
        initial={{ title, category, note }}
        photoName={photoName}
        location={savedLocation(query.data)}
        save={(fields) => writeWithPhoto(photoFiles, fields.photoUri, (name) => updateReport(db, id, fields, {
          photoName: name,
          location: fields.location,
        }))}
        onSaved={onSaved}
      />
    );
  }
  return (
    <View style={styles.message}>
      {query.status === 'error' ? (
        <>
          <Text accessibilityRole="alert">Could not load this {item}.</Text>
          <ReportButton label="Try again" onPress={reload} />
        </>
      ) : (
        <Text>This {item} is unavailable. Return to the report list.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ message: { padding: 16, gap: 12 } });
