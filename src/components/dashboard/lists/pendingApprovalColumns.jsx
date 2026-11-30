import { dateTimeExport, moneyAsExport } from '@/lib/excelExport';
import { INVOICING_CURRENCY } from '@/constants/currencies';
import { CHROME } from '@/theme/vizPalette';
import { formatCurrencyAs } from '@/utils/formatters';
import PendingStatusBadge from './PendingStatusBadge';
import ProjectCell from './ProjectCell';
import ViewLink from './ViewLink';
import { pendingHref, pendingTitle, pendingType, pendingTypeName } from './pendingTypes';

/**
 * @param {{ t: (key: string, values?: Object) => string, format: ReturnType<import('@/hooks/useLocaleFormat').useLocaleFormat>, tx: (key: string) => string, statusLabel: (type: string, statusId: number) => string|null }} options
 */
export function pendingApprovalColumns({ t, format, tx, statusLabel }) {
  return [
    {
      key: 'type',
      label: t('pending.columns.kind'),
      exportValue: (val) => pendingTypeName(t, val, 'single'),
      render: (val) => {
        const Icon = pendingType(val)?.icon;
        return (
          <span className="flex items-center gap-1.5 text-sm" style={{ color: CHROME.textSecondary }}>
            {Icon && <Icon size={13} aria-hidden="true" />}
            {pendingTypeName(t, val, 'single')}
          </span>
        );
      },
    },
    {
      key: 'title',
      label: t('pending.columns.reference'),
      exportValue: (_, row) => pendingTitle(t, row),
      render: (_, row) => <span dir="ltr" className="font-mono text-xs font-semibold" style={{ color: CHROME.textPrimary }}>{pendingTitle(t, row)}</span>,
    },
    { key: 'projectCode', label: t('pending.columns.project'), render: (code, row) => <ProjectCell code={code} name={row.projectName} /> },
    { key: 'projectName', label: tx('projectName'), exportOnly: true },
    {
      key: 'statusId',
      label: t('pending.columns.status'),
      exportValue: (val, row) => statusLabel(row.type, val),
      render: (val, row) => <PendingStatusBadge type={row.type} statusId={val} />,
    },
    {
      key: 'stageTitle',
      label: t('pending.columns.stage'),
      exportValue: (val) => val || t('pending.noLiveRun'),
      render: (val) => (val
        ? <span className="text-sm" style={{ color: CHROME.textSecondary }}>{val}</span>
        : <span className="text-xs italic" style={{ color: CHROME.textMuted }}>{t('pending.noLiveRun')}</span>),
    },
    {
      key: 'amount',
      label: t('pending.columns.amount'),
      align: 'right',
      ...moneyAsExport(t('pending.columns.amount'), INVOICING_CURRENCY),
      render: (val) => (
        <span className="text-sm font-semibold tabular-nums" style={{ color: CHROME.textPrimary }}>
          {val == null ? '—' : formatCurrencyAs(val, INVOICING_CURRENCY)}
        </span>
      ),
    },
    {
      key: 'submittedOn',
      label: t('pending.columns.submitted'),
      ...dateTimeExport,
      render: (val) => <span className="text-sm" style={{ color: CHROME.textMuted }}>{format.dateTime(val) || '—'}</span>,
    },
    { key: 'actions', label: '', resizable: false, render: (_, row) => <ViewLink href={pendingHref(row)} /> },
  ];
}
