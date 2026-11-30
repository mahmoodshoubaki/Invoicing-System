import { CHANNEL } from '@/constants/notifications';
import { dateTimeExport } from '@/lib/excelExport';
import { fetchAllPages } from '@/lib/fetchAllPages';
import { notificationRepository } from '@/repositories/notificationRepository';

const yes = (value) => (value ? 'Yes' : null);

/**
 * @param {Object} row a delivery row
 * @returns {string|null} "2 of 5", or null when the channel does not retry
 */
export function triesText(row) {
  return row.maxRetries > 0 ? `${row.retryCount} of ${row.maxRetries}` : null;
}

/**
 * @param {Object} row a delivery row
 * @returns {string|null} opened/clicked for email, read/unread in the app
 */
export function seenText(row) {
  if (row.channelKey === CHANNEL.EMAIL) {
    return [row.openedAt && 'opened', row.clickedAt && 'clicked'].filter(Boolean).join(', ') || null;
  }
  return row.readAt ? 'read' : 'unread';
}

/**
 * @param {Object<number, { value: string }>} statuses delivery statuses by key
 * @returns {Array<Object>} Excel columns for the delivery monitor
 */
export function deliveryExportColumns(statuses) {
  return [
    { key: 'createdOn', label: 'When', ...dateTimeExport },
    { key: 'typeName', label: 'Type' },
    { key: 'isTest', label: 'Test', exportValue: yes },
    { key: 'isArchived', label: 'Archived', exportValue: yes },
    { key: 'recipientName', label: 'Recipient' },
    { key: 'recipientEmail', label: 'Email' },
    { key: 'channel', label: 'Channel' },
    { key: 'statusKey', label: 'Status', exportValue: (key, row) => row.status || statuses[key]?.value || null },
    { key: 'faultReason', label: 'Problem', exportValue: (_, row) => row.faultReason ?? row.errorMessage ?? null },
    { key: 'retryCount', label: 'Tries', exportValue: (_, row) => triesText(row) },
    { key: 'seen', label: 'Seen', exportValue: (_, row) => seenText(row) },
    { key: 'sentAt', label: 'Sent', ...dateTimeExport },
    { key: 'correlationId', label: 'Tracking number' },
    { key: 'notificationId', label: 'Notification id' },
  ];
}

/**
 * @param {Object} query the monitor's filters, without skip/take
 * @returns {Promise<Array<Object>>} every delivery matching them
 */
export function fetchAllDeliveries(query) {
  return fetchAllPages(async (skip, take) => {
    const page = await notificationRepository.getDeliveries({ ...query, skip, take });
    return { rows: page.items, total: page.total };
  });
}
