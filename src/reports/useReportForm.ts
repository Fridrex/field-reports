import { useReducer, useRef } from 'react';

import { reportFormReducer, validateReport, type FormFields } from './reportFormState';

export function useReportForm(initial: FormFields, save: (fields: FormFields) => Promise<unknown>) {
  const [state, dispatch] = useReducer(reportFormReducer, { fields: initial, status: 'editing' });
  const saving = useRef(false);

  function change(fields: Partial<FormFields>) {
    if (!saving.current) dispatch({ type: 'change', fields });
  }

  async function submit() {
    if (saving.current) return;
    const error = validateReport(state.fields);
    if (error) {
      dispatch({ type: 'status', status: 'editing', error });
      return;
    }

    saving.current = true;
    dispatch({ type: 'status', status: 'saving' });
    try {
      await save(state.fields);
      dispatch({ type: 'status', status: 'success' });
    } catch {
      dispatch({ type: 'status', status: 'error', error: 'Could not save. Try again.' });
      saving.current = false;
    }
  }

  return { ...state, change, submit };
}
