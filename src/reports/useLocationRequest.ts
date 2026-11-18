import { useEffect, useRef, useState } from 'react';

import type { ReportLocation } from './report';
import { requestLocation } from './requestLocation';

type LocationState =
  | { status: 'idle' | 'locating' | 'error' | 'denied' | 'blocked' }
  | { status: 'ready'; location: ReportLocation };

export function useLocationRequest() {
  const pending = useRef<AbortController | null>(null);
  const [position, setPosition] = useState<LocationState>({ status: 'idle' });

  useEffect(() => () => pending.current?.abort(), []);

  async function locate(onLocation?: (location: ReportLocation) => void) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setPosition({ status: 'locating' });

    try {
      const result = await requestLocation(controller.signal);
      if (controller.signal.aborted || !result) return;
      if (result.status === 'ready') onLocation?.(result.location);
      setPosition(result);
    } catch {
      if (!controller.signal.aborted) setPosition({ status: 'error' });
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  function cancel() {
    pending.current?.abort();
    pending.current = null;
    setPosition({ status: 'idle' });
  }

  return { position, locate, cancel };
}
