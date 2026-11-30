'use client';

import { useTranslations } from 'next-intl';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';
import Table from '@/components/common/Table';
import { dateExport } from '@/lib/excelExport';
import { CHROME, STATUS } from '@/theme/vizPalette';

const KIND_COLORS = { Added: STATUS.good, Moved: STATUS.info, Removed: STATUS.critical };

/**
 * @param {{ changes: Array, exportFor?: string }} props exportFor names the request in the Excel file name
 */
export default function CycleChangesTable({ changes, exportFor }) {
  const t = useTranslations('changeRequests.cycles');
  const tk = useTranslations('changeRequests.kinds');
  const format = useLocaleFormat();
  const itemName = (name, c) => name || t('itemFallback', { id: c.boqItemId });
  const kindLabel = (kind) => (kind ? (tk.has(kind) ? tk(kind) : kind) : null);
  const columns = [
    { key: 'boqItemName', label: t('item'), exportValue: itemName, render: (name, c) => <span className="text-xs" style={{ color: CHROME.textPrimary }}>{itemName(name, c)}</span> },
    {
      key: 'changeKind',
      label: t('change'),
      exportValue: kindLabel,
      render: (kind) => <span className="text-xs font-semibold" style={{ color: KIND_COLORS[kind] ?? CHROME.textSecondary }}>{kindLabel(kind) ?? '—'}</span>,
    },
    {
      key: 'oldPlannedDate',
      label: t('from'),
      ...dateExport,
      render: (date) => <span className="text-xs line-through" style={{ color: CHROME.textMuted }}>{date ? format.date(date) : '—'}</span>,
    },
    {
      key: 'newPlannedDate',
      label: t('to'),
      ...dateExport,
      render: (date) => <span className="text-xs font-medium" style={{ color: CHROME.textPrimary }}>{date ? format.date(date) : '—'}</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5">
      <p
        className="mb-2 text-sm font-semibold"
        style={{ color: CHROME.textPrimary }}
      >
        {t('title')}
      </p>

      <Table
        columns={columns}
        data={changes.map((c, i) => ({
          ...c,
          rowId: `${c.boqItemId}:${c.cycleId ?? "new"}:${i}`,
        }))}
        rowKey="rowId"
        sortable={false}
        resizable={false}
        compact
        emptyMessage={t('empty')}
        exportName={[t('title'), exportFor].filter(Boolean).join(' ')}
      />
    </div>
  );
}
