'use client';

import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { useChangeRequestStatusLabel } from '@/components/changeRequests/view/useChangeRequestStatusLabel';
import { selectBoqItemStatusesMap, selectInvoiceStatusesMap } from '@/store/slices/lookupsSlice';

/**
 * @returns {(type: string, statusId: number) => string|null} the label PendingStatusBadge shows, as text
 */
export function usePendingStatusLabel() {
  const invoiceLabels = useSelector(selectInvoiceStatusesMap);
  const boqLabels = useSelector(selectBoqItemStatusesMap);
  const changeRequestLabel = useChangeRequestStatusLabel();

  return useCallback((type, statusId) => {
    if (type === 'changeRequest') return changeRequestLabel(statusId);
    return (type === 'invoice' ? invoiceLabels : boqLabels)[statusId] ?? null;
  }, [invoiceLabels, boqLabels, changeRequestLabel]);
}
