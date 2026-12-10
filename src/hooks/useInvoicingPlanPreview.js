'use client';

import { useEffect, useRef, useState } from 'react';
import { boqRepository } from '@/repositories/boqRepository';

/**
 * @param {object} params
 * @param {string} params.anchorDate
 * @param {number|string} params.billingFrequencyId
 * @param {string} params.contractStartDate
 * @param {string} params.contractFinishDate
 * @param {number|string} [params.boqItemId] keeps that item's invoiced cycles in the preview
 * @param {boolean} [params.enabled] false leaves the cycles as they are, e.g. a saved plan not changed yet
 * @param {number} [delayMs]
 * @returns {{ cycles: Array, setCycles: Function, loading: boolean, error: string|null, ready: boolean }}
 */
export function useInvoicingPlanPreview(
  { anchorDate, billingFrequencyId, contractStartDate, contractFinishDate, boqItemId, enabled = true },
  delayMs = 500
) {
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const ready = Boolean(anchorDate && billingFrequencyId && contractStartDate && contractFinishDate);

  useEffect(() => {
    if (!enabled) return;
    if (!ready) {
      setCycles([]);
      setError(null);
      setLoading(false);
      return;
    }

    const thisRequest = ++requestId.current;
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const result = await boqRepository.previewInvoicingPlan({
          anchorDate, billingFrequencyId, contractStartDate, contractFinishDate, boqItemId,
        });
        if (requestId.current === thisRequest) {
          setCycles(result);
          setLoading(false);
        }
      } catch (err) {
        if (requestId.current === thisRequest) {
          setError(err.message || 'Failed to generate the invoicing plan.');
          setLoading(false);
        }
      }
    }, delayMs);

    return () => clearTimeout(timer);
  // ready is derived from the other deps — spelling it out again would just be noise.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorDate, billingFrequencyId, contractStartDate, contractFinishDate, boqItemId, enabled]);

  return { cycles, setCycles, loading, error, ready };
}
