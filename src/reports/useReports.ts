import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import type { ReportFilter } from './report';
import { listReports } from './reportsRepository';
import { useFocusedQuery } from './useFocusedQuery';

export function useReports() {
  const db = useSQLiteContext();
  const [filter, setFilter] = useState<ReportFilter>('all');
  const readReports = useCallback(() => listReports(db, filter), [db, filter]);

  return { filter, setFilter, ...useFocusedQuery(readReports) };
}
