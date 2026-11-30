'use client';

import { memo, useMemo } from 'react';
import { useTranslations } from 'next-intl';

import TableExportButton from '@/components/common/TableExportButton';
import { labelClass } from '@/components/ui/kit';
import { CHROME } from '@/theme/vizPalette';
import { headingOf, keysOf, listExportColumns, parseRows } from './taskListRows';

/**
 * @param {{ field: Object, value: string }} props
 */
function TaskListField({ field, value }) {
  const t = useTranslations('tasks.form');
  const rows = useMemo(() => parseRows(value), [value]);
  const keys = useMemo(() => keysOf(rows), [rows]);
  const exportColumns = useMemo(() => listExportColumns(keys, rows), [keys, rows]);
  const title = field.label || field.name;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className={labelClass} style={{ color: CHROME.textSecondary }}>{title}</p>
        {rows.length > 0 && <TableExportButton name={title} columns={exportColumns} rows={rows} />}
      </div>
      {rows.length === 0 ? (
        <p className="text-xs" style={{ color: CHROME.textMuted }}>{t('none')}</p>
      ) : (
        <div className="mt-1 overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {keys.map((k) => (
                  <th key={k} className="whitespace-nowrap px-3 py-2 text-start font-semibold uppercase tracking-wide text-gray-500">
                    {headingOf(k)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              {rows.map((row, i) => (
                <tr key={row.id ?? i}>
                  {keys.map((k) => (
                    <td key={k} className="px-3 py-2 text-gray-700">{row[k] == null || row[k] === '' ? '—' : String(row[k])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default memo(TaskListField);
