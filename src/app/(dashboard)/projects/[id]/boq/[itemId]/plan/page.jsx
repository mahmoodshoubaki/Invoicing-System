'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { MotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { CalendarRange, ChevronLeft } from 'lucide-react';

import SubPageHeader from '@/components/common/SubPageHeader';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import PlanForm from '@/components/boq/plan/PlanForm';
import PlanNotice from '@/components/boq/plan/PlanNotice';
import { decodeRouteParam } from '@/lib/routeParam';
import { itemName } from '@/lib/itemName';
import { PLAN_ACCESS, planAccess, planAction } from '@/lib/boqPlan';
import { ROUTES } from '@/constants/routes';
import { usePermission } from '@/hooks/usePermission';
import { useToast } from '@/hooks/useToast';
import { fetchBOQByProjectCode, selectBOQItems, selectBOQLoading } from '@/store/slices/boqSlice';
import {
  fetchMainProjectDetails, selectMainProjectDetails, selectMainDetailsLoading,
  fetchSubProjectsSummary, selectSubProjects, selectSubProjectsLoading,
} from '@/store/slices/projectsSlice';

export default function BoqItemPlanPage() {
  const t = useTranslations('boqPlan');
  const tf = useTranslations('boqForm');
  const { id: rawId, itemId } = useParams();
  const projectCode = decodeRouteParam(rawId);
  const encoded = encodeURIComponent(projectCode);
  const router = useRouter();
  const dispatch = useDispatch();
  const toast = useToast();
  const { can } = usePermission();

  const project = useSelector(selectMainProjectDetails);
  const projectLoading = useSelector(selectMainDetailsLoading);
  const boqItems = useSelector(selectBOQItems);
  const boqLoading = useSelector(selectBOQLoading);
  const subProjects = useSelector(selectSubProjects);
  const subProjectsLoading = useSelector(selectSubProjectsLoading);

  const boqHref = ROUTES.PROJECT_BOQ(encoded);
  const itemHref = ROUTES.PROJECT_BOQ_ITEM(encoded, itemId);
  const item = boqItems.find((i) => String(i.id) === String(itemId));

  useEffect(() => {
    dispatch(fetchMainProjectDetails(projectCode));
    dispatch(fetchSubProjectsSummary(projectCode));
    dispatch(fetchBOQByProjectCode(projectCode));
  }, [dispatch, projectCode]);

  const contractWindow = useMemo(() => ({
    start: subProjects[0]?.contractStartDate ?? null,
    end: subProjects[0]?.contractFinishDate ?? null,
  }), [subProjects]);
  const missingContractDates = !subProjectsLoading && subProjects.length > 0
    && (!contractWindow.start || !contractWindow.end);

  const onSaved = useCallback(() => {
    toast.success(t('saved'), t('savedBody'));
    router.push(boqHref);
  }, [toast, t, router, boqHref]);

  if (projectLoading || boqLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="py-20 text-center">
        <p className="text-gray-500">{tf('notFound')}</p>
        <Link href={boqHref}>
          <Button variant="outline" className="mt-4">{tf('backToBoq')}</Button>
        </Link>
      </div>
    );
  }

  const access = can('Boqs', 'Update') ? planAccess(item.statusId) : PLAN_ACCESS.NO_PERMISSION;
  const action = access === PLAN_ACCESS.OPEN ? planAction(item) : null;
  const pageTitle = action ? t(action === 'edit' ? 'editTitle' : 'addTitle') : t('title');
  const name = itemName(item.englishName, item.arabicName, projectCode);

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-4xl">
      <SubPageHeader
        eyebrow={t('eyebrow')}
        title={pageTitle}
        subtitle={name}
        icon={CalendarRange}
        breadcrumbs={[
          { label: tf('home'), href: '/' },
          { label: tf('projects'), href: '/projects' },
          { label: project?.contractName ?? projectCode, href: ROUTES.PROJECT_DETAIL(encoded) },
          { label: tf('boq'), href: boqHref },
          { label: name, href: itemHref },
          { label: t('breadcrumb') },
        ]}
        actions={
          <Link href={boqHref}>
            <Button variant="ghost" icon={ChevronLeft} iconClassName="rtl:-scale-x-100" size="sm">{t('back')}</Button>
          </Link>
        }
      />

      {access === PLAN_ACCESS.OPEN ? (
        <PlanForm
          item={item}
          itemId={itemId}
          contractWindow={contractWindow}
          windowLoading={subProjectsLoading}
          missingContractDates={missingContractDates}
          cancelHref={boqHref}
          onSaved={onSaved}
        />
      ) : (
        <PlanNotice kind={access} projectCode={projectCode} itemHref={itemHref} />
      )}
    </div>
    </MotionConfig>
  );
}
