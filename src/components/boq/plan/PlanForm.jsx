'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Save } from 'lucide-react';

import Reveal from '@/components/motion/Reveal';
import Button from '@/components/common/Button';
import PlanDetailsSection from '@/components/boq/plan/PlanDetailsSection';
import PlanCyclesSection from '@/components/boq/plan/PlanCyclesSection';
import { useInvoicingPlanForm } from '@/components/boq/plan/useInvoicingPlanForm';

/**
 * @param {{ item: Object, itemId: string, contractWindow: { start: string|null, end: string|null }, windowLoading: boolean, missingContractDates: boolean, cancelHref: string, onSaved: () => void }} props
 */
export default function PlanForm({ item, itemId, contractWindow, windowLoading, missingContractDates, cancelHref, onSaved }) {
  const t = useTranslations('boqPlan');
  const form = useInvoicingPlanForm({ item, itemId, contractWindow, onSaved });

  const submit = (e) => {
    e.preventDefault();
    form.save();
  };

  return (
    <form onSubmit={submit} noValidate>
      <Reveal className="flex flex-col gap-5">
        <PlanDetailsSection
          values={form.values}
          onField={form.setField}
          errors={form.fieldErrors}
          contractWindow={contractWindow}
          windowLoading={windowLoading}
          disabled={form.saving}
        />
        <PlanCyclesSection
          cycles={form.cycles}
          onChange={form.changeCycles}
          contractWindow={contractWindow}
          loading={form.cyclesLoading}
          error={form.cyclesError}
          ready={form.cyclesReady}
          disabled={form.saving}
          missingContractDates={missingContractDates}
          problem={form.fieldErrors.trackerCycles}
        />
      </Reveal>

      {form.messages.length > 0 && (
        <div role="alert" className="mt-5 flex flex-col gap-1 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {form.messages.map((message) => <p key={message}>{message}</p>)}
        </div>
      )}

      <div className="sticky bottom-0 z-10 mt-5 flex items-center justify-end gap-3 rounded-2xl border border-[#e9e7e5] bg-white/95 px-4 py-3 shadow-[0_-4px_16px_-8px_rgb(60_60_58/0.18)]">
        <Link href={cancelHref}>
          <Button variant="ghost">{t('cancel')}</Button>
        </Link>
        <Button
          type="submit"
          icon={Save}
          loading={form.saving}
          disabled={windowLoading || missingContractDates || form.cyclesLoading}
        >
          {t('save')}
        </Button>
      </div>
    </form>
  );
}
