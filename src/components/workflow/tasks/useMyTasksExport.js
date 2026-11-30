'use client';

import { useCallback } from 'react';

import { fetchAllPages } from '@/lib/fetchAllPages';
import { workflowRepository } from '@/repositories/workflowRepository';

/**
 * @param {number|null} statusKey the task filter in use
 * @returns {() => Promise<Array<Object>>} every task matching that filter
 */
export function useMyTasksExport(statusKey) {
  return useCallback(() => fetchAllPages(async (skip, take) => {
    const page = await workflowRepository.getMyTasks({ statusKey, skip, take });
    return { rows: page.items, total: page.total };
  }), [statusKey]);
}
