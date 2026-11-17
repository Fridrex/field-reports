import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';

type Query<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: T };

export function useFocusedQuery<T>(read: () => Promise<T>) {
  const [query, setQuery] = useState<Query<T>>({ status: 'loading' });
  const request = useRef(0);

  const reload = useCallback(() => {
    const id = ++request.current;
    setQuery({ status: 'loading' });
    void read().then(
      (data) => {
        if (id === request.current) setQuery({ status: 'ready', data });
      },
      () => {
        if (id === request.current) setQuery({ status: 'error' });
      },
    );
  }, [read]);

  useFocusEffect(
    useCallback(() => {
      reload();
      return () => {
        request.current++;
      };
    }, [reload]),
  );

  return { query, reload };
}
