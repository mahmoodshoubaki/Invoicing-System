import { BOQ_ITEM_STATUS_ID, PLAN_EDITABLE_BOQ_ITEM_STATUS_IDS } from '@/constants/statuses';
import { hasInvoicingPlan } from '@/models/boq';

export const PLAN_ACCESS = {
  OPEN: 'open',
  CHANGE_REQUEST: 'changeRequest',
  CLOSED: 'closed',
  NO_PERMISSION: 'noPermission',
};

export const PLAN_FIELDS = ['baselineInvoicingDate', 'billingFrequencyId', 'trackerCycles'];

const CODE_MESSAGE_KEYS = {
  'BOQ-007': 'cycleInvoiced',
  'BOQ-019': 'lockedByChangeRequest',
  'BOQ-027': 'baselineAfterApproval',
  'BOQ-028': 'wrongStatus',
  'BOQ-029': 'expectedBeforeApproval',
};

const day = (value) => (value ? String(value).slice(0, 10) : '');

/**
 * @param {number|string|null} statusId
 * @returns {string} a PLAN_ACCESS value
 */
export function planAccess(statusId) {
  const id = Number(statusId);
  if (PLAN_EDITABLE_BOQ_ITEM_STATUS_IDS.includes(id)) return PLAN_ACCESS.OPEN;
  if (id === BOQ_ITEM_STATUS_ID.APPROVED) return PLAN_ACCESS.CHANGE_REQUEST;
  return PLAN_ACCESS.CLOSED;
}

/**
 * @param {Object} item
 * @returns {'add'|'edit'|null} the plan button to show, or null for none
 */
export function planAction(item) {
  if (!item || planAccess(item.statusId) !== PLAN_ACCESS.OPEN) return null;
  return hasInvoicingPlan(item) ? 'edit' : 'add';
}

/**
 * @param {Object} item
 * @returns {{ baselineInvoicingDate: string, billingFrequencyId: string }}
 */
export function initialPlanValues(item) {
  return {
    baselineInvoicingDate: day(item?.baselineInvoicingDate),
    billingFrequencyId: item?.billingFrequencyId == null ? '' : String(item.billingFrequencyId),
  };
}

/**
 * @param {{ baselineInvoicingDate: string, billingFrequencyId: string }} values
 * @param {Array} cycles
 * @param {{ start: string|null, end: string|null }} contractWindow contract start and finish dates
 * @param {(key: string) => string} t the `boqPlan.errors` translator
 * @returns {Object<string, string>} problems keyed by PLAN_FIELDS
 */
export function checkPlan(values, cycles, contractWindow, t) {
  const problems = {};
  if (!values.baselineInvoicingDate) problems.baselineInvoicingDate = t('baseline');
  if (!values.billingFrequencyId) problems.billingFrequencyId = t('frequency');

  const start = day(contractWindow?.start);
  const end = day(contractWindow?.end);
  if (!start || !end) {
    problems.trackerCycles = t('noContractDates');
  } else if (!cycles?.length) {
    problems.trackerCycles = t('noCycles');
  } else if (cycles.some((c) => !c.isCommitted && (!c.plannedDate || day(c.plannedDate) < start || day(c.plannedDate) > end))) {
    problems.trackerCycles = t('cycleRange');
  }
  return problems;
}

function fieldOf(rawKey) {
  const head = String(rawKey).replace(/^\$\./, '').split(/[.[]/)[0].toLowerCase();
  return ['boqItemId', ...PLAN_FIELDS].find((name) => name.toLowerCase() === head) ?? null;
}

/**
 * @param {{ code?: string|null, errors?: Object|null, message?: string }} err an ApiError
 * @param {(key: string) => string} t the `boqPlan.errors` translator
 * @returns {{ fieldErrors: Object<string, string>, messages: string[] }}
 */
export function planServerProblems(err, t) {
  const fieldErrors = {};
  const messages = [];

  for (const [rawKey, value] of Object.entries(err?.errors ?? {})) {
    const text = (Array.isArray(value) ? value : [value]).filter(Boolean).join(' ');
    if (!text) continue;
    const field = fieldOf(rawKey);
    if (field === 'boqItemId') messages.push(t('invoiceInProgress'));
    else if (field) fieldErrors[field] = fieldErrors[field] ? `${fieldErrors[field]} ${text}` : text;
    else messages.push(text);
  }

  const codeKey = CODE_MESSAGE_KEYS[err?.code];
  if (codeKey) messages.unshift(t(codeKey));
  else if (!messages.length && !Object.keys(fieldErrors).length) messages.push(err?.message || t('saveFailed'));

  return { fieldErrors, messages: [...new Set(messages)] };
}
