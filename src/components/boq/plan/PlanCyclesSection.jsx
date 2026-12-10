'use client';

import { useTranslations } from 'next-intl';
import { CalendarRange } from 'lucide-react';

import FormSection from '@/components/common/FormSection';
import InvoicingPlanTracker from '@/components/boq/InvoicingPlanTracker';

/**
 * @param {{ cycles: Array, onChange: (cycles: Array) => void, contractWindow: { start: string|null, end: string|null }, loading: boolean, error: string|null, ready: boolean, disabled?: boolean, missingContractDates: boolean, problem?: string|null }} props
 */
export default function PlanCyclesSection({
  cycles, onChange, contractWindow, loading, error, ready, disabled = false, missingContractDates, problem = null,
}) {
  const t = useTranslations('boqPlan');

  return (
    <FormSection title={t('cyclesTitle')} subtitle={t('cyclesSubtitle')} icon={CalendarRange}>
      {missingContractDates ? (
        <p className="py-8 text-center text-sm text-red-500">{t('noSubProjectDates')}</p>
      ) : (
        <InvoicingPlanTracker
          cycles={cycles}
          onChange={onChange}
          minDate={contractWindow.start}
          maxDate={contractWindow.end}
          loading={loading}
          error={error}
          ready={ready}
          disabled={disabled}
          anchorDateLabel={t('baselineDate')}
        />
      )}
      {problem && <p className="mt-3 text-xs text-red-500">{problem}</p>}
    </FormSection>
  );
}
