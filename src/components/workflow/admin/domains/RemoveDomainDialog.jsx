'use client';

import Link from 'next/link';
import { AlertTriangle, ExternalLink, Loader2 } from 'lucide-react';

import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { CHROME, STATUS } from '@/theme/vizPalette';
import { withAlpha } from '@/utils/color';
import { ROUTES } from '@/constants/routes';

const linkClass = 'inline-flex items-center gap-1 underline-offset-2 hover:underline';

const VERBS = {
  delete: { button: 'Delete', done: 'deleted' },
  withdraw: { button: 'Withdraw', done: 'withdrawn' },
};

function stepText(step) {
  const stage = step.stageTitle || step.stageId;
  return [step.stepTitle || step.stepId || 'A step', stage && `in ${stage}`].filter(Boolean).join(' ');
}

function runText(run) {
  const workflow = run.code && (run.version != null ? `${run.code} v${run.version}` : run.code);
  const stage = run.stageTitle || run.stageId;
  return [workflow, run.status, stage && `in ${stage}`].filter(Boolean).join(' · ');
}

function Note({ color, children }) {
  return (
    <p
      className="flex items-start gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold leading-snug"
      style={{ backgroundColor: withAlpha(color, 0.08), color }}
    >
      <AlertTriangle size={13} className="mt-px shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function StepTag({ step }) {
  const color = step.isDraft ? STATUS.warning : STATUS.critical;
  const label = step.isDraft ? 'draft' : step.version != null ? `live · version ${step.version}` : 'live';
  return (
    <span
      className="shrink-0 rounded px-1.5 py-px text-[10px] font-semibold"
      style={{ backgroundColor: withAlpha(color, 0.12), color }}
    >
      {label}
    </span>
  );
}

/**
 * @param {{ workflows: Array<{ code: string|null, name: string|null, steps: Array<Object> }> }} props
 */
function CallingWorkflows({ workflows }) {
  if (workflows.length === 0) {
    return <p className="text-xs" style={{ color: CHROME.textMuted }}>No workflow calls this host.</p>;
  }

  return (
    <div>
      <p className="text-xs font-semibold" style={{ color: CHROME.textPrimary }}>
        {workflows.length} workflow{workflows.length === 1 ? ' calls' : 's call'} this host
      </p>
      <ul className="mt-1.5 flex flex-col gap-2">
        {workflows.map((wf, i) => (
          <li key={wf.code ?? i} className="text-xs">
            {wf.code ? (
              <Link
                href={`${ROUTES.WORKFLOW_BUILDER}?code=${encodeURIComponent(wf.code)}`}
                className={`${linkClass} font-medium`}
                style={{ color: STATUS.info }}
              >
                {wf.name} <ExternalLink size={10} aria-hidden="true" />
              </Link>
            ) : (
              <span className="font-medium" style={{ color: CHROME.textPrimary }}>{wf.name ?? 'A workflow'}</span>
            )}
            {wf.steps.length > 0 && (
              <ul className="mt-0.5 flex flex-col gap-0.5 pl-3">
                {wf.steps.map((step, j) => (
                  <li
                    key={`${step.stepId}-${step.version}-${j}`}
                    className="flex items-start justify-between gap-2 text-[11px]"
                    style={{ color: CHROME.textSecondary }}
                  >
                    <span>{stepText(step)}</span>
                    <StepTag step={step} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * @param {{ runs: Array<Object> }} props
 */
function BlockedRuns({ runs }) {
  if (runs.length === 0) return null;

  return (
    <div>
      <p className="text-xs font-semibold" style={{ color: CHROME.textPrimary }}>
        {runs.length} run{runs.length === 1 ? ' still calls' : 's still call'} this host
      </p>
      <ul className="mt-1.5 flex flex-col gap-0.5">
        {runs.map((run) => (
          <li key={run.instanceId} className="text-xs" style={{ color: CHROME.textSecondary }}>
            <Link href={ROUTES.MONITORING_RUN(run.instanceId)} className={linkClass} style={{ color: STATUS.info }}>
              Run {String(run.instanceId).slice(0, 8)} <ExternalLink size={10} aria-hidden="true" />
            </Link>
            {runText(run) && ` — ${runText(run)}`}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * @param {{ removal: ReturnType<import('./useRemoveDomain').useRemoveDomain> }} props
 */
export default function RemoveDomainDialog({ removal }) {
  const { domain, action, usage, checking, busy, problem } = removal;
  const verb = VERBS[action] ?? VERBS.delete;
  const blocked = usage?.canDelete === false;

  return (
    <Modal
      open={!!domain}
      onClose={busy ? () => {} : removal.close}
      title={`${verb.button} ${domain?.host ?? 'this host'}?`}
      footer={
        <>
          <Button variant="outline" onClick={removal.close} disabled={busy}>Cancel</Button>
          {blocked && <Button variant="outline" onClick={removal.recheck} loading={checking}>Check again</Button>}
          <Button variant="danger" onClick={removal.confirm} loading={busy} disabled={!usage || checking || blocked}>
            {verb.button}
          </Button>
        </>
      }
    >
      {!usage && checking && (
        <p className="flex items-center gap-1.5 text-sm" style={{ color: CHROME.textMuted }}>
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          Checking which workflows call this host…
        </p>
      )}

      {!usage && !checking && problem && (
        <div className="flex flex-col items-start gap-2">
          <Note color={STATUS.critical}>{problem}</Note>
          <Button variant="outline" size="sm" onClick={removal.recheck}>Try again</Button>
        </div>
      )}

      {usage && (
        <div className="flex flex-col gap-3">
          {blocked
            ? <Note color={STATUS.critical}>{usage.blockedReason || `This host cannot be ${verb.done} yet.`}</Note>
            : usage.warning && <Note color={STATUS.warning}>{usage.warning}</Note>}
          <CallingWorkflows workflows={usage.workflows} />
          <BlockedRuns runs={usage.blockedRuns} />
          {problem && <p className="text-xs" style={{ color: STATUS.critical }}>{problem}</p>}
        </div>
      )}
    </Modal>
  );
}
