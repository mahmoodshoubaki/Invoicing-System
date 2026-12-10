'use client';

import { useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { CalendarClock } from 'lucide-react';

import FormSection from '@/components/common/FormSection';
import { DatePicker, Input, Select } from '@/components/forms/FormField';
import { selectBillingFrequencies } from '@/store/slices/lookupsSlice';
import { useLookupLabel } from '@/hooks/useLookupLabel';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

/**
 * @param {{ values: Object, onField: (name: string) => (e: Event) => void, errors: Object, contractWindow: { start: string|null, end: string|null }, windowLoading: boolean, disabled?: boolean }} props
 */
export default function PlanDetailsSection({ values, onField, errors, contractWindow, windowLoading, disabled = false }) {
  const t = useTranslations('boqPlan');
  const format = useLocaleFormat();
  const frequencyLabel = useLookupLabel('billingFrequency');
  const billingFrequencies = useSelector(selectBillingFrequencies);

  const contractDate = (value) => (windowLoading ? t('loading') : (format.date(value) || '—'));

  return (
    <FormSection title={t('detailsTitle')} subtitle={t('detailsSubtitle')} icon={CalendarClock}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DatePicker
          label={t('baselineDate')}
          required
          value={values.baselineInvoicingDate}
          onChange={onField('baselineInvoicingDate')}
          error={errors.baselineInvoicingDate}
          disabled={disabled}
        />
        <Select
          label={t('billingFrequency')}
          required
          value={values.billingFrequencyId}
          onChange={onField('billingFrequencyId')}
          placeholder={t('selectFrequency')}
          options={billingFrequencies.map((f) => ({ value: String(f.id), label: frequencyLabel(f.label) }))}
          error={errors.billingFrequencyId}
          disabled={disabled}
        />
        <Input
          label={t('contractStart')}
          type="text"
          readOnly
          value={contractDate(contractWindow.start)}
          hint={t('minDateHint')}
          className="bg-gray-50 cursor-not-allowed"
        />
        <Input
          label={t('contractFinish')}
          type="text"
          readOnly
          value={contractDate(contractWindow.end)}
          hint={t('maxDateHint')}
          className="bg-gray-50 cursor-not-allowed"
        />
      </div>
    </FormSection>
  );
}
