'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

import { boqRepository } from '@/repositories/boqRepository';
import { useInvoicingPlanPreview } from '@/hooks/useInvoicingPlanPreview';
import { checkPlan, initialPlanValues, planServerProblems } from '@/lib/boqPlan';

const without = (errors, ...names) => {
  if (!names.some((name) => errors[name])) return errors;
  const next = { ...errors };
  names.forEach((name) => delete next[name]);
  return next;
};

/**
 * @param {{ item: Object|null, itemId: string, contractWindow: { start: string|null, end: string|null }, onSaved: () => void }} params
 */
export function useInvoicingPlanForm({ item, itemId, contractWindow, onSaved }) {
  const t = useTranslations('boqPlan.errors');
  const [edited, setEdited] = useState(null);
  const [regenerate, setRegenerate] = useState(false);
  const [savedState, setSavedState] = useState({ loading: true, error: null });
  const [fieldErrors, setFieldErrors] = useState({});
  const [messages, setMessages] = useState([]);
  const [saving, setSaving] = useState(false);
  const values = edited ?? initialPlanValues(item);

  const preview = useInvoicingPlanPreview({
    anchorDate: values.baselineInvoicingDate,
    billingFrequencyId: values.billingFrequencyId,
    contractStartDate: contractWindow.start,
    contractFinishDate: contractWindow.end,
    boqItemId: itemId,
    enabled: regenerate,
  });
  const { cycles, setCycles } = preview;

  useEffect(() => {
    let cancelled = false;
    boqRepository.getTrackerCycles(itemId)
      .then((saved) => {
        if (cancelled) return;
        setCycles(saved);
        setSavedState({ loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 404) setCycles([]);
        setSavedState({ loading: false, error: err?.status === 404 ? null : (err?.message ?? null) });
      });
    return () => { cancelled = true; };
  }, [itemId, setCycles]);

  const setField = useCallback((name) => (e) => {
    const value = e.target.value;
    setEdited((prev) => ({ ...(prev ?? initialPlanValues(item)), [name]: value }));
    setRegenerate(true);
    setFieldErrors((prev) => without(prev, name, 'trackerCycles'));
  }, [item]);

  const changeCycles = useCallback((next) => {
    setCycles(next);
    setFieldErrors((prev) => without(prev, 'trackerCycles'));
  }, [setCycles]);

  const save = useCallback(async () => {
    const problems = checkPlan(values, cycles, contractWindow, t);
    setFieldErrors(problems);
    setMessages([]);
    if (Object.keys(problems).length > 0) return;

    setSaving(true);
    try {
      await boqRepository.setInvoicingPlan(itemId, values, cycles);
      onSaved?.();
    } catch (err) {
      const found = planServerProblems(err, t);
      setFieldErrors(found.fieldErrors);
      setMessages(found.messages);
    } finally {
      setSaving(false);
    }
  }, [values, cycles, contractWindow, t, itemId, onSaved]);

  return {
    values,
    setField,
    cycles,
    changeCycles,
    cyclesLoading: preview.loading || savedState.loading,
    cyclesError: preview.error ?? savedState.error,
    cyclesReady: preview.ready || cycles.length > 0,
    fieldErrors,
    messages,
    saving,
    save,
  };
}
