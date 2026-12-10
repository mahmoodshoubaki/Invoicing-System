/**
 * @param {Object} prev
 * @param {string} field
 * @param {string} value
 * @returns {Object} the form with the field set; the total follows quantity and unit cost
 */
export function withFieldValue(prev, field, value) {
  const next = { ...prev, [field]: value };
  if (field === 'quantity' || field === 'unitCost') {
    const quantity = parseFloat(next.quantity) || 0;
    const unitCost = parseFloat(next.unitCost) || 0;
    next.totalCost = (quantity * unitCost).toFixed(2);
  }
  return next;
}

/**
 * @param {Object} form
 * @param {(key: string) => string} t the `boqForm` translator
 * @returns {Object<string, string>} problems keyed by field
 */
export function checkBoqItemForm(form, t) {
  const problems = {};
  if (!form.arabicName.trim()) problems.arabicName = t('errors.arabic');
  if (!form.quantity || Number(form.quantity) <= 0) problems.quantity = t('errors.quantity');
  if (form.unitCost === '' || Number(form.unitCost) < 0) problems.unitCost = t('errors.unitCost');
  return problems;
}

/**
 * @param {Object} item a BOQ item from the model
 * @returns {Object} the edit form's starting values
 */
export function formFromItem(item) {
  return {
    englishName: item.englishName ?? '',
    arabicName:  item.arabicName ?? '',
    quantity:    String(item.quantity ?? ''),
    unitCost:    String(item.unitCost ?? ''),
    totalCost:   String(item.totalCost ?? ''),
    notes:       item.notes ?? '',
  };
}
