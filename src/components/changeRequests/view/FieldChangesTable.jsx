'use client';

import { useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { useLookupLabel } from '@/hooks/useLookupLabel';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

import Table from '@/components/common/Table';
import { CR_TARGET } from '@/constants/changeRequests';
import { formatChangeValue } from '@/lib/changeRequest/formatValue';
import { selectBillingFrequencies } from '@/store/slices/lookupsSlice';
import { CHROME } from '@/theme/vizPalette';

/**
 * @param {{ changes: Array, exportFor?: string }} props exportFor names the request in the Excel file name
 */
export default function FieldChangesTable({ changes, exportFor }) {
  const t = useTranslations('changeRequests.fieldChanges');
  const tx = useTranslations('table.export');
  const format = useLocaleFormat();
  const areaLabel = useLookupLabel('changeRequests.areas');
  const frequencyLabel = useLookupLabel('billingFrequency');
  const currency = useSelector((s) => s.ui.currency);
  const frequencies = useSelector(selectBillingFrequencies);
  const show = (fieldName, value) => formatChangeValue(fieldName, value, {
    currency, frequencies, frequencyLabel, formatDay: format.date, monthsLabel: (count) => t('months', { count }),
  });
  const targetType = (c) => (c.targetTypeKey === CR_TARGET.PROJECT ? t('epmProject') : t('boqItem'));

  const columns = [
    {
      key: 'targetName',
      label: t('changesTo'),
      exportValue: (name, c) => name || c.targetId,
      render: (name, c) => (
        <span className="text-xs" style={{ color: CHROME.textPrimary }}>
          {name || c.targetId}
          <span className="block text-[11px]" style={{ color: CHROME.textMuted }}>
            {targetType(c)}
          </span>
        </span>
      ),
    },
    { key: 'targetTypeKey', label: tx('recordType'), exportOnly: true, exportValue: (_, c) => targetType(c) },
    { key: 'fieldLabel', label: t('field'), exportValue: (label) => areaLabel(label), render: (label) => <span className="text-xs">{areaLabel(label)}</span> },
    {
      key: 'oldValue',
      label: t('from'),
      exportValue: (value, c) => show(c.fieldName, value),
      render: (value, c) => <span className="text-xs line-through" style={{ color: CHROME.textMuted }}>{show(c.fieldName, value)}</span>,
    },
    {
      key: 'newValue',
      label: t('to'),
      exportValue: (value, c) => show(c.fieldName, value),
      render: (value, c) => <span className="text-xs font-medium" style={{ color: CHROME.textPrimary }}>{show(c.fieldName, value)}</span>,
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
          rowId: `${c.targetTypeKey}:${c.targetId}:${c.fieldName}:${i}`,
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
