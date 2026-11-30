'use client';

import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { selectChangeRequestStatusesMap } from '@/store/slices/lookupsSlice';
import { localName } from '@/utils/localName';

/**
 * @returns {(statusId: number) => string|null} the label ChangeRequestStatusBadge shows, as text
 */
export function useChangeRequestStatusLabel() {
  const statuses = useSelector(selectChangeRequestStatusesMap);
  const language = useSelector((s) => s.ui.language);

  return useCallback((statusId) => {
    const status = statuses[statusId];
    return status ? localName(status.label, status.labelAr, language) : null;
  }, [statuses, language]);
}
