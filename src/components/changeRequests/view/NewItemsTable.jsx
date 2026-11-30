'use client';

import Link from 'next/link';
import { useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { useLookupLabel } from '@/hooks/useLookupLabel';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

import Table from '@/components/common/Table';
import { selectBillingFrequencies } from '@/store/slices/lookupsSlice';
import { ROUTES } from '@/constants/routes';
import { CHROME } from '@/theme/vizPalette';
import { itemName } from '@/lib/itemName';
import { formatRiyal } from '@/utils';
import { dateExport, excelAmount, moneyAsExport } from '@/lib/excelExport';
import { INVOICING_CURRENCY } from '@/constants/currencies';

const lineTotal = (row) => (Number(row.quantity) || 0) * (Number(row.unitCost) || 0);

/**
 * @param {{ items: Array, projectCode: string, exportFor?: string }} props exportFor names the request in the Excel file name
 */
export default function NewItemsTable({ items, projectCode, exportFor }) {
  const t = useTranslations('changeRequests.newItems');
  const tx = useTranslations('table.export');
  const format = useLocaleFormat();
  const frequencyLabel = useLookupLabel('billingFrequency');
  const frequencies = useSelector(selectBillingFrequencies);
  const frequencyName = (id) => {
    const name = frequencies.find((f) => String(f.id) === String(id))?.label;
    return name ? frequencyLabel(name) : '—';
  };

  const columns = [
    {
      key: 'englishName',
      label: t('item'),
      render: (name, row) => (
        <div className="min-w-0">
          {row.createdBoqItemId ? (
            <Link
              href={ROUTES.PROJECT_BOQ_ITEM(encodeURIComponent(projectCode), row.createdBoqItemId)}
              className="text-xs font-semibold underline-offset-2 hover:underline"
            >
              <span dir="auto">{itemName(name, row.arabicName)}</span>
            </Link>
          ) : (
            <span className="text-xs font-semibold" dir="auto" style={{ color: CHROME.textPrimary }}>{itemName(name, row.arabicName)}</span>
          )}
          {name && row.arabicName && <p className="text-[11px]" dir="rtl" style={{ color: CHROME.textMuted }}>{row.arabicName}</p>}
        </div>
      ),
    },
    { key: 'arabicName', label: tx('arabicName'), exportOnly: true },
    {
      key: 'quantity',
      label: t('quantity'),
      exportValue: (q) => (q === '' || q == null || Number.isNaN(Number(q)) ? null : Number(q)),
      render: (q) => <span className="text-xs tabular-nums">{q}</span>,
    },
    {
      key: 'unitCost',
      label: t('unitCost'),
      ...moneyAsExport(t('unitCost'), INVOICING_CURRENCY),
      exportValue: (c) => excelAmount(Number(c) || 0),
      render: (c) => <span className="text-xs tabular-nums">{formatRiyal(Number(c) || 0)}</span>,
    },
    {
      key: 'total',
      label: t('total'),
      sortable: false,
      ...moneyAsExport(t('total'), INVOICING_CURRENCY),
      exportValue: (_, row) => excelAmount(lineTotal(row)),
      render: (_, row) => <span className="text-xs font-semibold tabular-nums">{formatRiyal(lineTotal(row))}</span>,
    },
    {
      key: 'billingFrequencyId',
      label: t('billing'),
      exportValue: (id) => {
        const name = frequencyName(id);
        return name === '—' ? null : name;
      },
      render: (id) => <span className="text-xs">{frequencyName(id)}</span>,
    },
    { key: 'baselineInvoicingDate', label: t('baselineDate'), ...dateExport, render: (d) => <span className="text-xs">{format.date(d) || '—'}</span> },
    {
      key: 'plannedDates',
      label: t('plan'),
      sortable: false,
      exportValue: (dates) => dates.map((d) => format.date(d)).join(', '),
      render: (dates) => (
        <span className="text-xs" title={dates.map((d) => format.date(d)).join(', ')}>
          {t('cycles', { count: dates.length })}
          {dates.length > 0 && <span style={{ color: CHROME.textMuted }}> · {format.date(dates[0])}{dates.length > 1 ? ` – ${format.date(dates.at(-1))}` : ''}</span>}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5">
      <p className="mb-2 text-sm font-semibold" style={{ color: CHROME.textPrimary }}>{t('title')}</p>
      <Table
        columns={columns}
        data={items.map((row, i) => ({ ...row, rowKey: i }))}
        rowKey="rowKey"
        compact
        exportName={[t('title'), exportFor].filter(Boolean).join(' ')}
      />
    </div>
  );
}
