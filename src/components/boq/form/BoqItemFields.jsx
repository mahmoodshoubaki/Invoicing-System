'use client';

import { useTranslations } from 'next-intl';

import { Input, NumberInput, Textarea } from '@/components/forms/FormField';
import { formatCurrencyAs } from '@/utils';

/**
 * @param {{ form: Object, errors: Object, onField: (field: string) => (e: Event) => void, currency: string, withPlaceholders?: boolean }} props
 */
export default function BoqItemFields({ form, errors, onField, currency, withPlaceholders = false }) {
  const t = useTranslations('boqForm');
  const tc = useTranslations('common');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label={t('englishDescription')}
        dir="ltr"
        placeholder={withPlaceholders ? t('englishPlaceholder') : undefined}
        value={form.englishName}
        onChange={onField('englishName')}
        error={errors.englishName}
      />
      <Input
        label={t('arabicDescription')}
        dir="rtl"
        required
        placeholder={withPlaceholders ? 'وصف العنصر بالعربية' : undefined}
        value={form.arabicName}
        onChange={onField('arabicName')}
        error={errors.arabicName}
      />
      <Input
        label={t('quantity')}
        required
        type="number"
        min="0"
        step=".01"
        value={form.quantity}
        onChange={onField('quantity')}
        error={errors.quantity}
      />
      <NumberInput
        label={t('unitCostIn', { currency })}
        required
        placeholder="0.00"
        value={form.unitCost}
        onChange={onField('unitCost')}
        error={errors.unitCost}
        hint={tc('amountsInSar')}
      />
      <Input
        label={t('totalCost')}
        type="text"
        readOnly
        value={formatCurrencyAs(form.totalCost, currency)}
        hint={t('totalHint')}
        className="bg-gray-50 cursor-not-allowed"
      />
      <div className="md:col-span-2">
        <Textarea
          label={t('notes')}
          rows={3}
          placeholder={withPlaceholders ? t('notesPlaceholder') : undefined}
          value={form.notes}
          onChange={onField('notes')}
        />
      </div>
    </div>
  );
}
