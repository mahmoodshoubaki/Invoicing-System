'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useDispatch, useSelector } from 'react-redux';

import Modal from '@/components/common/Modal';
import Table from '@/components/common/Table';
import { StatusBadge } from '@/components/common/Badge';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';
import { useLookupLabel } from '@/hooks/useLookupLabel';
import { formatCurrencyAs } from '@/utils/formatters';
import { dateExport, dateTimeExport, moneyAsExport } from '@/lib/excelExport';
import { INVOICING_CURRENCY } from '@/constants/currencies';
import { itemName } from '@/lib/itemName';
import {
  selectBillingFrequenciesMap,
  selectBoqItemStatusesMap,
  selectBoqItemStatusColorsMap,
} from '@/store/slices/lookupsSlice';
import {
  fetchBOQItemHistory,
  clearBOQItemHistory,
  selectBOQItemHistory,
  selectBOQItemHistoryLoading,
} from '@/store/slices/boqSlice';

export default function BOQItemHistoryModal({ open, onClose, boqItemId }) {
  const t = useTranslations('boq');
  const tx = useTranslations('table.export');
  const format = useLocaleFormat();
  const frequencyLabel = useLookupLabel('billingFrequency');
  const dispatch = useDispatch();
  const currency = INVOICING_CURRENCY;
  const billingFrequenciesMap = useSelector(selectBillingFrequenciesMap);
  const boqStatusesMap = useSelector(selectBoqItemStatusesMap);
  const boqStatusColorsMap = useSelector(selectBoqItemStatusColorsMap);
  const history = useSelector(selectBOQItemHistory);
  const isLoading = useSelector(selectBOQItemHistoryLoading);

  useEffect(() => {
    if (open && boqItemId) {
      dispatch(fetchBOQItemHistory(boqItemId));
    }
    if (!open) {
      dispatch(clearBOQItemHistory());
    }
  }, [dispatch, open, boqItemId]);
  const columns = [
    {
      key: 'englishName',
      label: t('columns.item'),
      render: (val, row) => (
        <>
        <div className={row.isDeleted ? 'opacity-50 line-through' : ''}>
          <p className="font-medium text-gray-800" dir="auto">{itemName(val, row.arabicName)}</p>
          {val && row.arabicName && <p className="text-xs text-gray-400 mt-0.5" dir="rtl">{row.arabicName}</p>}
        </div>
        <div>
          <p className="text-xs text-gray-400 mt-0.5">{row.notes}</p>
        </div>
        </>
      ),
    },
    { key: 'arabicName', label: tx('arabicName'), exportOnly: true },
    { key: 'notes', label: tx('notes'), exportOnly: true },
    { key: 'isDeleted', label: tx('deleted'), exportOnly: true, exportValue: (val) => (val ? tx('yes') : null) },
    { key: 'quantity', label: t('columns.qty'), align: 'right' },
    {
      key: 'unitCost',
      label: t('columns.unitCost'),
      align: 'right',
      ...moneyAsExport(t('columns.unitCost'), currency),
      render: (val) => formatCurrencyAs(val, currency),
    },
    {
      key: 'totalCost',
      label: t('columns.totalCost'),
      align: 'right',
      ...moneyAsExport(t('columns.totalCost'), currency),
      render: (val) => formatCurrencyAs(val, currency),
    },
    {
      key: 'statusId',
      label: t('columns.status'),
      sortable: false,
      exportValue: (val) => boqStatusesMap[val] ?? String(val),
      render: (val) => <StatusBadge status={boqStatusesMap[val] ?? String(val)} colors={boqStatusColorsMap[val]} />,
    },
    {
      key: 'baselineInvoicingDate',
      label: t('columns.baselineDate'),
      ...dateExport,
      render: (val) => format.date(val),
    },
    {
      key: 'billingFrequencyId',
      label: t('columns.billingFrequency'),
      exportValue: (val) => frequencyLabel(billingFrequenciesMap[val]),
      render: (val) => frequencyLabel(billingFrequenciesMap[val]) ?? '—',
    },
    {
      key: 'submittedByName',
      label: t('columns.submittedBy'),
      render: (val) => val || '—',
    },
    {
      key: 'updatedOn',
      label: t('columns.updatedOn'),
      ...dateTimeExport,
      render: (val) => format.dateTime(val) || '—',
    },
  ];

  return (
    <Modal open={open} onClose={onClose} title={t('history.title')} size="full">
      <Table
        columns={columns}
        data={history}
        rowKey="id"
        isLoading={isLoading}
        emptyMessage={t('history.empty')}
        sortable={false}
        exportName={[t('history.title'), itemName(history[0]?.englishName, history[0]?.arabicName, '')].filter(Boolean).join(' ')}
      />
    </Modal>
  );
}
