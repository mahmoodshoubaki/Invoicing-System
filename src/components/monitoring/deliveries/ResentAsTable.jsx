'use client';

import { useRouter } from 'next/navigation';

import Table from '@/components/common/Table';
import LookupBadge from '@/components/ui/LookupBadge';
import { CHROME } from '@/theme/vizPalette';
import { formatDateTime } from '@/utils/formatters';
import { dateTimeExport } from '@/lib/excelExport';
import { ROUTES } from '@/constants/routes';

/**
 * @param {{ copies: Array, statuses: { byKey: Object } }} props
 */
export default function ResentAsTable({ copies, statuses }) {
  const router = useRouter();
  const statusLabel = (statusKey, copy) => copy.status || statuses.byKey[statusKey]?.value || null;

  const columns = [
    {
      key: 'recipientName',
      label: 'Sent to',
      exportValue: (name, copy) => name || copy.recipientEmail || null,
      render: (name, copy) => (
        <span className="text-xs" style={{ color: CHROME.textPrimary }}>
          {name || copy.recipientEmail || '—'}
          {name && copy.recipientEmail && (
            <span className="block text-[11px]" style={{ color: CHROME.textMuted }}>{copy.recipientEmail}</span>
          )}
        </span>
      ),
    },
    { key: 'recipientEmail', label: 'Email', exportOnly: true },
    { key: 'line', label: 'Line', render: (line) => <span className="text-xs">{line || '—'}</span> },
    {
      key: 'statusKey',
      label: 'Status',
      exportValue: statusLabel,
      render: (statusKey, copy) => (
        <LookupBadge label={statusLabel(statusKey, copy) ?? '—'} colorHex={statuses.byKey[statusKey]?.colorHex} size="sm" />
      ),
    },
    { key: 'createdOn', label: 'When', ...dateTimeExport, render: (on) => <span className="text-xs">{on ? formatDateTime(on) : '—'}</span> },
    { key: 'createdByName', label: 'By', render: (by) => <span className="text-xs">{by ?? '—'}</span> },
  ];

  return (
    <Table
      columns={columns}
      data={copies}
      rowKey="notificationId"
      onRowClick={(copy) => router.push(ROUTES.MONITORING_DELIVERY(copy.notificationId))}
      sortable={false}
      resizable={false}
      compact
      exportName="Resent as"
    />
  );
}
