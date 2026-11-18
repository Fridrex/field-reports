import type { ReportFields, ReportLocation } from './report';

export type FormFields = ReportFields & { photoUri?: string; location?: ReportLocation };

export type FormState = {
  fields: FormFields;
  status: 'editing' | 'saving' | 'success' | 'error';
  error?: string;
};

export type FormAction =
  | { type: 'change'; fields: Partial<FormFields> }
  | { type: 'status'; status: FormState['status']; error?: string };

export function validateReport(fields: ReportFields) {
  return fields.title.trim() ? undefined : 'Enter a title.';
}

export function reportFormReducer(state: FormState, action: FormAction): FormState {
  if (action.type === 'change') {
    return { fields: { ...state.fields, ...action.fields }, status: 'editing' };
  }
  return { fields: state.fields, status: action.status, error: action.error };
}
