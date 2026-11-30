import { convertFromBase } from '@/utils/formatters';

export const EXCEL_FORMATS = {
  money: '#,##0.00',
  date: 'dd/mm/yyyy',
  dateTime: 'dd/mm/yyyy hh:mm',
};

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MIN_WIDTH = 8;
const MAX_WIDTH = 50;

/**
 * @param {Date|string|null|undefined} value
 * @returns {Date|null} the local calendar day shown on screen, at midnight UTC; the writer converts dates as UTC
 */
export function excelDate(value) {
  if (!value) return null;
  // A bare date string parses as UTC midnight, which can fall on the previous local day.
  const match = DATE_ONLY.exec(typeof value === 'string' ? value : '');
  if (match) return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

/**
 * @param {Date|string|null|undefined} value
 * @returns {Date|null} the local date and time shown on screen, stored as UTC so the writer keeps it
 */
export function excelDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(
    date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(),
  ));
}

/**
 * @param {number|string|null|undefined} amountUsd
 * @param {string} currency
 * @returns {number|null} the amount in `currency`, rounded to cents
 */
export function excelMoney(amountUsd, currency) {
  if (amountUsd == null || amountUsd === '' || Number.isNaN(Number(amountUsd))) return null;
  return Math.round(convertFromBase(amountUsd, currency) * 100) / 100;
}

/**
 * @param {string} label
 * @param {string} currency
 */
export function moneyExport(label, currency) {
  return {
    exportLabel: `${label} (${currency})`,
    exportValue: (val) => excelMoney(val, currency),
    exportFormat: EXCEL_FORMATS.money,
  };
}

/**
 * @param {number|string|null|undefined} amount already in the column's currency
 * @returns {number|null} the amount rounded to cents, no conversion
 */
export function excelAmount(amount) {
  if (amount == null || amount === '' || Number.isNaN(Number(amount))) return null;
  return Math.round(Number(amount) * 100) / 100;
}

/**
 * @param {string} label
 * @param {string} currency the amounts are already in it; no conversion
 */
export function moneyAsExport(label, currency) {
  return {
    exportLabel: `${label} (${currency})`,
    exportValue: (val) => excelAmount(val),
    exportFormat: EXCEL_FORMATS.money,
  };
}

export const dateExport = {
  exportValue: (val) => excelDate(val),
  exportFormat: EXCEL_FORMATS.date,
};

export const dateTimeExport = {
  exportValue: (val) => excelDateTime(val),
  exportFormat: EXCEL_FORMATS.dateTime,
};

// Long numeric identifiers would show in scientific notation as numbers.
export const textExport = {
  exportValue: (val) => (val == null || val === '' ? null : String(val)),
};

/**
 * @param {Array<Object>} columns Table columns
 * @returns {Array<Object>} the columns that go into the file
 */
export function exportedColumns(columns) {
  return columns.filter((col) => col.exportable !== false && Boolean(headerOf(col)));
}

function headerOf(col) {
  if (col.exportLabel) return col.exportLabel;
  return typeof col.label === 'string' ? col.label.trim() : '';
}

function cellValue(col, row) {
  const raw = row[col.key];
  const value = col.exportValue ? col.exportValue(raw, row) : raw;
  if (value == null || value === '') return null;
  if (value instanceof Date || typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'object') return null;
  return String(value).replace(/[‎‏⁦-⁩]/g, '');
}

function toCell(value, format) {
  if (value == null) return null;
  if (value instanceof Date) return { value, type: Date, format: format ?? EXCEL_FORMATS.date };
  if (typeof value === 'number') return format ? { value, type: Number, format } : { value, type: Number };
  if (typeof value === 'boolean') return { value, type: Boolean };
  return { value, type: String };
}

function displayLength(cell) {
  if (!cell) return 0;
  if (cell.value instanceof Date) return cell.format === EXCEL_FORMATS.dateTime ? 16 : 10;
  if (typeof cell.value === 'number') return cell.value.toFixed(cell.format ? 2 : 0).length + 4;
  return String(cell.value).length;
}

function columnWidth(header, body, index) {
  const longest = body.reduce((max, row) => Math.max(max, displayLength(row[index])), header.length);
  return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, longest + 2));
}

/**
 * @param {Array<Object>} columns Table columns, read through exportLabel / exportValue / exportFormat / exportable / exportOnly
 * @param {Array<Object>} rows
 * @returns {{ data: Array<Array<Object|null>>, widths: Array<{ width: number }> }}
 */
export function buildSheet(columns, rows) {
  const cols = exportedColumns(columns);
  const headers = cols.map(headerOf);
  const body = rows.map((row) => cols.map((col) => toCell(cellValue(col, row), col.exportFormat)));
  return {
    data: [headers.map((value) => ({ value, type: String, fontWeight: 'bold' })), ...body],
    widths: headers.map((header, i) => ({ width: columnWidth(header, body, i) })),
  };
}

const pad = (n) => String(n).padStart(2, '0');

/**
 * @param {string} name
 * @param {Date} [now]
 * @returns {string} e.g. "BOQ 9999-9999 2026-11-25.xlsx"
 */
export function excelFileName(name, now = new Date()) {
  const safe = String(name ?? '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'export';
  return `${safe} ${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.xlsx`;
}

/**
 * @param {string} name
 * @returns {string} at most 31 characters, without []/\:*?
 */
export function excelSheetName(name) {
  return String(name ?? '').replace(/[[\]/\\:*?]+/g, '-').trim().slice(0, 31).trim() || 'Sheet1';
}
