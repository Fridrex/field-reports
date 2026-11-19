import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { getDraftSummary } from './draftsRepository';
import type { ReportFilter } from './report';
import { listReports } from './reportsRepository';
import { useFocusedQuery } from './useFocusedQuery';

export function useReports() {
  const db = useSQLiteContext();
  const [filter, setFilter] = useState<ReportFilter>('all');
  const readReports = useCallback(() => listReports(db, filter), [db, filter]);
  const readDraft = useCallback(() => getDraftSummary(db), [db]);
  const reports = useFocusedQuery(readReports);
  const { query: draftQuery, reload: reloadDraft } = useFocusedQuery(readDraft);

  return { filter, setFilter, ...reports, draftQuery, reloadDraft };
}
