import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

type Query<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: T };

export function useFocusedQuery<T>(read: () => Promise<T>) {
  const [query, setQuery] = useState<Query<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setQuery({ status: 'loading' });
      void read().then(
        (data) => {
          if (active) setQuery({ status: 'ready', data });
        },
        () => {
          if (active) setQuery({ status: 'error' });
        },
      );
      return () => {
        active = false;
      };
    }, [attempt, read]),
  );

  return { query, reload: () => setAttempt((current) => current + 1) };
}
