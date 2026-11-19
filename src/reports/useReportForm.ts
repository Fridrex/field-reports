import { useReducer, useRef } from 'react';

import { DraftChangedError } from './report';
import { reportFormReducer, validateReport, type FormFields } from './reportFormState';

export type SaveFields = (fields: FormFields) => Promise<unknown>;

export function useReportForm(initial: FormFields, save: SaveFields, saveDraft?: SaveFields) {
  const [state, dispatch] = useReducer(reportFormReducer, { fields: initial, status: 'editing' });
  const saving = useRef(false);

  function change(fields: Partial<FormFields>) {
    if (!saving.current) dispatch({ type: 'change', fields });
  }

  async function submit(kind: 'report' | 'draft') {
    const write = kind === 'report' ? save : saveDraft;
    if (!write || saving.current) return;
    const error = kind === 'report' ? validateReport(state.fields) : undefined;
    if (error) {
      dispatch({ type: 'status', status: 'editing', error });
      return;
    }

    saving.current = true;
    dispatch({ type: 'status', status: 'saving' });
    try {
      await write(state.fields);
      dispatch({ type: 'status', status: 'success' });
    } catch (error) {
      const message = error instanceof DraftChangedError ? error.message : 'Could not save. Try again.';
      dispatch({ type: 'status', status: 'error', error: message });
      saving.current = false;
    }
  }

  return { ...state, change, submit };
}
