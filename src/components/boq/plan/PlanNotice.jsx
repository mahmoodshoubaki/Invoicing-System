'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FileDiff, Lock, ShieldOff } from 'lucide-react';

import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import { PLAN_ACCESS } from '@/lib/boqPlan';
import { ROUTES } from '@/constants/routes';
import { usePermission } from '@/hooks/usePermission';

const NOTICES = {
  [PLAN_ACCESS.CHANGE_REQUEST]: { icon: FileDiff, title: 'approvedTitle', body: 'approvedBody' },
  [PLAN_ACCESS.CLOSED]: { icon: Lock, title: 'closedTitle', body: 'closedBody' },
  [PLAN_ACCESS.NO_PERMISSION]: { icon: ShieldOff, title: 'noPermissionTitle', body: 'noPermissionBody' },
};

/**
 * @param {{ kind: string, projectCode: string, itemHref: string }} props kind is a PLAN_ACCESS value other than OPEN
 */
export default function PlanNotice({ kind, projectCode, itemHref }) {
  const t = useTranslations('boqPlan');
  const { can } = usePermission();
  const notice = NOTICES[kind] ?? NOTICES[PLAN_ACCESS.CLOSED];
  const offerChangeRequest = kind === PLAN_ACCESS.CHANGE_REQUEST && can('ChangeRequests', 'Create');

  return (
    <div className="rounded-2xl border border-[#e9e7e5] bg-white">
      <EmptyState
        icon={notice.icon}
        title={t(notice.title)}
        message={t(notice.body)}
        action={(
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link href={itemHref}>
              <Button variant="outline" size="sm">{t('backToItem')}</Button>
            </Link>
            {offerChangeRequest && (
              <Link href={ROUTES.PROJECT_CHANGE_REQUEST_NEW(encodeURIComponent(projectCode))}>
                <Button size="sm" icon={FileDiff}>{t('newChangeRequest')}</Button>
              </Link>
            )}
          </div>
        )}
      />
    </div>
  );
}
