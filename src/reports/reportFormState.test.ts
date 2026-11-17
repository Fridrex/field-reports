import { expect, test } from '@jest/globals';

import type { ReportFields } from './report';
import { reportFormReducer, validateReport } from './reportFormState';

const fields: ReportFields = {
  title: 'Broken sign',
  category: 'Signage',
  note: 'North entrance',
};

test('requires a title with visible text', () => {
  expect(validateReport({ ...fields, title: ' \t\n ' })).toBe('Enter a title.');
  expect(validateReport(fields)).toBeUndefined();
});

test('keeps the fields after a failed save and clears the error on retry', () => {
  const saving = reportFormReducer({ fields, status: 'editing' }, { type: 'status', status: 'saving' });
  const failed = reportFormReducer(saving, { type: 'status', status: 'error', error: 'Disk full' });
  expect(failed).toEqual({ fields, status: 'error', error: 'Disk full' });

  const retry = reportFormReducer(failed, { type: 'status', status: 'saving' });
  expect(retry).toEqual({ fields, status: 'saving' });
  expect(reportFormReducer(retry, { type: 'status', status: 'success' }))
    .toEqual({ fields, status: 'success' });
});
