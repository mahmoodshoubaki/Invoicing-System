'use client';

import { useCallback, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import { useToast } from '@/hooks/useToast';
import { mapApiDomainRefusal } from '@/models/workflow';
import { workflowRepository } from '@/repositories/workflowRepository';
import { deleteApiDomain, fetchApiDomains, setApiDomainEnabled } from '@/store/slices/workflowSlice';

const BLOCKED = 'WF-061';

const ACTIONS = {
  delete: {
    thunk: deleteApiDomain,
    run: (domain) => deleteApiDomain(domain.id),
    failed: 'Could not delete this host.',
    done: (host) => ['Host deleted', `Workflows can no longer call ${host}.`],
  },
  withdraw: {
    thunk: setApiDomainEnabled,
    run: (domain) => setApiDomainEnabled({ domainId: domain.id, isEnabled: false }),
    failed: 'Could not withdraw this host.',
    done: (host) => ['Host withdrawn', `Workflows can no longer call ${host} until it is re-enabled.`],
  },
};

/**
 * @returns {{ domain: Object|null, action: 'delete'|'withdraw'|null, usage: Object|null, checking: boolean,
 *   busy: boolean, problem: string|null, ask: (domain: Object, action: 'delete'|'withdraw') => void,
 *   close: () => void, recheck: () => void, confirm: () => Promise<void> }}
 */
export function useRemoveDomain() {
  const dispatch = useDispatch();
  const toast = useToast();
  const [target, setTarget] = useState(null);
  const [usage, setUsage] = useState(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  // Drops the reply of a check that was overtaken or whose dialog was closed.
  const latest = useRef(0);

  const check = useCallback(async (domain) => {
    const ask = ++latest.current;
    setChecking(true);
    setProblem(null);
    try {
      const found = await workflowRepository.getWorkflowsUsingApiDomain(domain.id);
      if (ask === latest.current) setUsage(found);
      return found;
    } catch (err) {
      if (ask === latest.current) setProblem(err.message || 'Could not check which workflows call this host.');
      return null;
    } finally {
      if (ask === latest.current) setChecking(false);
    }
  }, []);

  const ask = useCallback((domain, action) => {
    setTarget({ domain, action });
    setUsage(null);
    check(domain);
  }, [check]);

  const close = useCallback(() => {
    latest.current += 1;
    setTarget(null);
    setUsage(null);
    setChecking(false);
    setBusy(false);
    setProblem(null);
  }, []);

  const recheck = useCallback(() => {
    if (target) check(target.domain);
  }, [check, target]);

  const confirm = useCallback(async () => {
    if (!target) return;
    const { domain } = target;
    const action = ACTIONS[target.action];
    setBusy(true);
    setProblem(null);
    const result = await dispatch(action.run(domain));
    setBusy(false);

    if (action.thunk.rejected.match(result)) {
      const refusal = result.payload;
      if (refusal?.code === BLOCKED || refusal?.status === 409) {
        const blocked = mapApiDomainRefusal(refusal.body);
        if (blocked) {
          setUsage(blocked);
          return;
        }
        const found = await check(domain);
        if (found?.canDelete === false) return;
      }
      setProblem(refusal?.message || action.failed);
      return;
    }

    toast.success(...action.done(domain.host));
    close();
    dispatch(fetchApiDomains());
  }, [check, close, dispatch, target, toast]);

  return {
    domain: target?.domain ?? null,
    action: target?.action ?? null,
    usage, checking, busy, problem, ask, close, recheck, confirm,
  };
}
