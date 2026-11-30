'use client';

import { useCallback, useState } from 'react';
import { useParams } from 'next/navigation';
import { decodeRouteParam } from '@/lib/routeParam';
import Link from 'next/link';
import { ChevronLeft, FileDiff, History, PencilLine, Workflow } from 'lucide-react';
import { useTranslations } from 'next-intl';

import SubPageHeader from '@/components/common/SubPageHeader';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorNote from '@/components/ui/ErrorNote';
import ChangeRequestStatusBadge from '@/components/changeRequests/view/ChangeRequestStatusBadge';
import ChangeRequestOverview from '@/components/changeRequests/view/ChangeRequestOverview';
import ChangeRequestTaskPanel from '@/components/changeRequests/view/ChangeRequestTaskPanel';
import TargetRunsModal from '@/components/workflow/runs/TargetRunsModal';
import ChangeRequestHistoryModal from '@/components/changeRequests/history/ChangeRequestHistoryModal';
import ProjectSummaryCard from '@/components/projects/ProjectSummaryCard';
import { useProjectHeader } from '@/components/projects/useProjectHeader';
import ChangeRequestStepper from '@/components/changeRequests/progress/ChangeRequestStepper';
import FieldChangesTable from '@/components/changeRequests/view/FieldChangesTable';
import CycleChangesTable from '@/components/changeRequests/view/CycleChangesTable';
import NewItemsTable from '@/components/changeRequests/view/NewItemsTable';
import AttachmentList from '@/components/common/AttachmentList';
import { changeRequestRepository } from '@/repositories/changeRequestRepository';
import { useLoadOnChange } from '@/hooks/useLoadOnChange';
import { usePermission } from '@/hooks/usePermission';
import { allow, WORKFLOW_INSTANCE_PERMISSIONS } from '@/constants/workflowPermissions';
import { TARGET_TYPE } from '@/constants/workflow';
import { CR_STATUS } from '@/constants/changeRequests';
import { SYSTEM_PERMISSIONS } from '@/constants/notifications';
import { ROUTES } from '@/constants/routes';
import { CHROME } from '@/theme/vizPalette';

export default function ChangeRequestPage() {
  const { id: rawId, crId } = useParams();
  const t = useTranslations('changeRequests.page');
  const projectCode = decodeRouteParam(rawId);
  const encoded = encodeURIComponent(projectCode);
  const { can } = usePermission();
  const [cr, setCr] = useState(null);
  const [error, setError] = useState(null);
  const [runsOpen, setRunsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const project = useProjectHeader(projectCode);
  const canViewRuns = allow(can, WORKFLOW_INSTANCE_PERMISSIONS.VIEW);

  const load = useCallback(async () => {
    try {
      setCr(await changeRequestRepository.getChangeRequestById(crId));
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, [crId]);
  useLoadOnChange(load);

  const tabHref = ROUTES.PROJECT_CHANGE_REQUESTS(encoded);
  const canResubmit = cr?.canEdit === true && allow(can, SYSTEM_PERMISSIONS.ADMINISTRATOR);

  return (
    <div className="mx-auto max-w-7xl">
      {canViewRuns && cr && (
        <TargetRunsModal
          open={runsOpen}
          onClose={() => setRunsOpen(false)}
          targetTypeKey={TARGET_TYPE.BOQ_CHANGE_REQUEST}
          targetId={cr.id}
          recordLabel={cr.number || 'this change request'}
        />
      )}
      {cr && (
        <ChangeRequestHistoryModal
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
          changeRequest={cr}
          projectCode={projectCode}
        />
      )}
      <SubPageHeader
        eyebrow={t('eyebrow')}
        title={cr ? <span className="inline-flex flex-wrap items-center gap-2">{cr.number} <ChangeRequestStatusBadge statusId={cr.statusId} size="sm" /></span> : t('eyebrow')}
        icon={FileDiff}
        breadcrumbs={[
          { label: t('home'), href: '/' },
          { label: t('projects'), href: '/projects' },
          { label: projectCode, href: ROUTES.PROJECT_DETAIL(encoded) },
          { label: t('changeRequests'), href: tabHref },
          { label: cr?.number ?? '…' },
        ]}
        actions={
          <>
            <Link href={tabHref}>
              <Button variant="ghost" icon={ChevronLeft} iconClassName="rtl:-scale-x-100" size="sm">{t('back')}</Button>
            </Link>
            {cr && (
              <Button variant="outline" icon={History} size="sm" onClick={() => setHistoryOpen(true)}>
                {t('history')}
              </Button>
            )}
            {canViewRuns && cr && (
              <Button variant="outline" icon={Workflow} size="sm" onClick={() => setRunsOpen(true)}>
                {t('workflowRuns')}
              </Button>
            )}
            {canResubmit && (
              <Link href={ROUTES.PROJECT_CHANGE_REQUEST_EDIT(encoded, cr.id)}>
                <Button icon={PencilLine} size="sm">{t('editResubmit')}</Button>
              </Link>
            )}
          </>
        }
      />

      <ProjectSummaryCard projectCode={projectCode} header={project.header} status={project.status} />
      {cr && <ChangeRequestStepper changeRequest={cr} />}

      {error && !cr ? (
        <ErrorNote error={error} onRetry={load} />
      ) : !cr ? (
        <div className="flex h-64 items-center justify-center"><LoadingSpinner /></div>
      ) : (
        <div className="flex flex-col gap-5">
          {cr.statusId === CR_STATUS.RETURNED && (
            <p className="rounded-xl bg-[#f6f5f3] px-4 py-3 text-xs" style={{ color: CHROME.textSecondary }}>
              {t('returnedNote')}
            </p>
          )}
          
          <ChangeRequestOverview changeRequest={cr} />
          <div>
            <FieldChangesTable changes={cr.fieldChanges} exportFor={cr.number} />
          </div>
          {cr.cycleChanges.length > 0 && (
            <div>
              <CycleChangesTable changes={cr.cycleChanges} exportFor={cr.number} />
            </div>
          )}
          {cr.newItems.length > 0 && <NewItemsTable items={cr.newItems} projectCode={projectCode} exportFor={cr.number} />}
          <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-5">
            <p className="text-sm font-semibold" style={{ color: CHROME.textPrimary }}>{t('files')}</p>
            <AttachmentList
              files={cr.attachments}
              download={(file) => changeRequestRepository.downloadAttachment(cr.id, file.contentId, file.fileName)}
            />
          </div>
          <ChangeRequestTaskPanel changeRequestId={cr.id} onAnswered={load} />
        </div>
      )}
    </div>
  );
}
