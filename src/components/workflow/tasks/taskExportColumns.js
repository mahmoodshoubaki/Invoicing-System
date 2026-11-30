import { TARGET_LABEL_KEYS } from '@/components/workflow/TargetLinks';

/**
 * @param {Object} task
 * @returns {string} users, roles and groups, as AssigneeList shows them
 */
export function assigneeNames(task) {
  return [...(task.assignedUsers ?? []), ...(task.assignedRoles ?? []), ...(task.assignedGroups ?? [])]
    .map((assignee) => assignee.name)
    .filter(Boolean)
    .join(', ');
}

/**
 * @param {Object} task
 * @param {(key: string) => string} tt translator for the `tasks.target` namespace
 * @returns {string|null} the target type TargetLinks shows, e.g. "Invoice"
 */
export function requestType(task, tt) {
  if (!task.targetIds?.length) return null;
  return tt(TARGET_LABEL_KEYS[task.targetTypeKey] ?? 'record');
}

/**
 * @param {{ t: (key: string) => string, tx: (key: string) => string, statusKeys: Object<number, string> }} options
 *   t for `tasks.table`, tx for `table.export`
 * @returns {Array<Object>} columns that appear only in the Excel file
 */
export function taskExportOnlyColumns({ t, tx, statusKeys }) {
  return [
    {
      key: 'statusKey',
      label: tx('status'),
      exportOnly: true,
      exportValue: (val) => (val == null ? null : t(`status.${statusKeys[val] ?? 'settled'}`)),
    },
    {
      key: 'definitionName',
      label: tx('workflow'),
      exportOnly: true,
      exportValue: (val, task) => (val ? `${val} v${task.definitionVersion}` : null),
    },
    { key: 'currentStageTitle', label: tx('stage'), exportOnly: true },
    { key: 'projectCodeExport', label: tx('projectCode'), exportOnly: true, exportValue: (_, task) => task.projectCode },
  ];
}
