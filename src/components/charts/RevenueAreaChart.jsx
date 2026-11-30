'use client';

import { useMemo, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Table2, AreaChart as AreaIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import ChartTooltip from './ChartTooltip';
import TableExportButton from '@/components/common/TableExportButton';
import { moneyAsExport } from '@/lib/excelExport';
import { INVOICING_CURRENCY } from '@/constants/currencies';
import { CHROME, SERIES_ROLE } from '@/theme/vizPalette';
import { convertFromBase, formatCurrencyAs } from '@/utils/formatters';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

const SERIES_KEYS = [
  { key: 'revenue', color: SERIES_ROLE.revenue },
  { key: 'invoiced', color: SERIES_ROLE.invoiced },
  { key: 'collected', color: SERIES_ROLE.collected },
];

const compact = (v) => {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 1_000) return `${Math.round(v / 1_000)}K`;
  return String(v);
};

export default function RevenueAreaChart({ data = [] }) {
  const t = useTranslations('dashboard.trend');
  const { rtl } = useLocaleFormat();
  const SERIES = SERIES_KEYS.map((s) => ({ ...s, name: t(s.key) }));
  const [view, setView] = useState('chart');
  // Revenue arrives in USD; invoiced and collected are already in SAR.
  const rows = useMemo(
    () => data.map((row) => ({ ...row, revenue: convertFromBase(row.revenue, INVOICING_CURRENCY) })),
    [data]
  );
  const money = (v) => formatCurrencyAs(v, INVOICING_CURRENCY);
  const exportColumns = [
    { key: 'month', label: t('month') },
    ...SERIES.map((s) => ({ key: s.key, label: s.name, ...moneyAsExport(s.name, INVOICING_CURRENCY) })),
  ];

  return (
    <div>
      {/* Legend + view toggle share a row above the plot */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[3px]"
                style={{ backgroundColor: s.color }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium" style={{ color: CHROME.textSecondary }}>
                {s.name}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <TableExportButton name={t('title')} columns={exportColumns} rows={rows} disabled={rows.length === 0} />
          <div className="flex items-center gap-0.5 rounded-lg bg-[#f4f3f1] p-0.5">
            {[
              { id: 'chart', label: t('chart'), icon: AreaIcon },
              { id: 'table', label: t('table'), icon: Table2 },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setView(opt.id)}
                aria-pressed={view === opt.id}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  view === opt.id ? 'bg-white text-[#3c3c3a] shadow-sm' : 'text-[#898781] hover:text-[#52514e]'
                }`}
              >
                <opt.icon size={12} />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === 'chart' ? (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={rows} margin={{ top: 6, right: rtl ? 4 : 12, left: rtl ? 12 : 4, bottom: 0 }}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0.01} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid stroke={CHROME.grid} vertical={false} />
            <XAxis
              dataKey="month"
              reversed={rtl}
              tick={{ fontSize: 11, fill: CHROME.textMuted }}
              axisLine={{ stroke: CHROME.axis }}
              tickLine={false}
              dy={8}
            />
            <YAxis
              tickFormatter={(v) => compact(v)}
              orientation={rtl ? 'right' : 'left'}
              tick={{ fontSize: 11, fill: CHROME.textMuted }}
              axisLine={false}
              tickLine={false}
              width={46}
            />
            <Tooltip
              content={<ChartTooltip format={money} />}
              cursor={{ stroke: CHROME.axis, strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            {SERIES.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={2}
                fill={`url(#fill-${s.key})`}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2, stroke: CHROME.surface }}
                animationDuration={900}
                animationEasing="ease-out"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#e1e0d9]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#faf9f8]">
                <th className="px-4 py-2.5 text-start text-xs font-semibold uppercase tracking-wide" style={{ color: CHROME.textMuted }}>
                  {t('month')}
                </th>
                {SERIES.map((s) => (
                  <th
                    key={s.key}
                    className="px-4 py-2.5 text-end text-xs font-semibold uppercase tracking-wide"
                    style={{ color: CHROME.textMuted }}
                  >
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month} className="border-t border-[#efeeec]">
                  <td className="px-4 py-2.5 font-medium" style={{ color: CHROME.textPrimary }}>
                    {row.month}
                  </td>
                  {SERIES.map((s) => (
                    <td
                      key={s.key}
                      className="px-4 py-2.5 text-end tabular-nums"
                      style={{ color: CHROME.textSecondary }}
                    >
                      {money(row[s.key])}
                    </td>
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
