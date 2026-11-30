import { EXCEL_FORMATS } from '@/lib/excelExport';

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;
const MIDNIGHT = /T00:00(:00(\.0+)?)?(Z|[+-]00:?00)?$/;
// Larger whole numbers are identifiers, which Excel would show in scientific notation.
const MAX_PLAIN_NUMBER = 1e11;

/**
 * @param {string} key
 * @returns {string} "dueDate" as "Due date"
 */
export function headingOf(key) {
  const words = String(key).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * @param {string} text the field's JSON value
 * @returns {Array<Object>} its rows, or none when it is not a JSON array of objects
 */
export function parseRows(text) {
  if (!text) return [];
  try {
    const raw = JSON.parse(text);
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r === 'object') : [];
  } catch {
    return [];
  }
}

/**
 * @param {Array<Object>} rows
 * @returns {string[]} every key any row has, in first-seen order
 */
export function keysOf(rows) {
  return [...new Set(rows.flatMap((r) => Object.keys(r)))];
}

// The wall-clock time written in the text, so the file matches what the screen shows.
function writtenDate(text, withTime) {
  const m = DATE_TIME.exec(text) ?? DATE_ONLY.exec(text);
  const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  return withTime && m[4] != null ? new Date(Date.UTC(y, mo, d, Number(m[4]), Number(m[5]))) : new Date(Date.UTC(y, mo, d));
}

function plainValue(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'number') return Math.abs(value) < MAX_PLAIN_NUMBER ? value : String(value);
  return String(value);
}

/**
 * @param {string[]} keys
 * @param {Array<Object>} rows
 * @returns {Array<Object>} Excel columns; a column whose every value is a written date exports as dates
 */
export function listExportColumns(keys, rows) {
  return keys.map((key) => {
    const column = { key, label: headingOf(key) };
    const values = rows.map((r) => r[key]).filter((v) => v != null && v !== '');
    const texts = values.length > 0 && values.every((v) => typeof v === 'string');
    if (texts && values.every((v) => DATE_ONLY.test(v) || (DATE_TIME.test(v) && MIDNIGHT.test(v)))) {
      return { ...column, exportValue: (v) => (v ? writtenDate(v, false) : null), exportFormat: EXCEL_FORMATS.date };
    }
    if (texts && values.every((v) => DATE_TIME.test(v) || DATE_ONLY.test(v))) {
      return { ...column, exportValue: (v) => (v ? writtenDate(v, true) : null), exportFormat: EXCEL_FORMATS.dateTime };
    }
    return { ...column, exportValue: plainValue };
  });
}
