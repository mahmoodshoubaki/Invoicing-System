'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { decodeRouteParam } from '@/lib/routeParam';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { MotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { ChevronLeft, Info, ListPlus, Plus } from 'lucide-react';

import SubPageHeader from '@/components/common/SubPageHeader';
import FormSection from '@/components/common/FormSection';
import Reveal from '@/components/motion/Reveal';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import BoqItemFields from '@/components/boq/form/BoqItemFields';
import { addBOQItem, fetchBOQByProjectCode, selectCurrentBOQ } from '@/store/slices/boqSlice';
import { fetchMainProjectDetails, selectMainProjectDetails, selectMainDetailsLoading } from '@/store/slices/projectsSlice';
import { createBOQItemForm } from '@/models/boq';
import { checkBoqItemForm, withFieldValue } from '@/lib/boqItemForm';
import { INVOICING_CURRENCY } from '@/constants/currencies';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/hooks/useToast';

export default function NewBOQItemPage() {
  const { id: rawId } = useParams();
  const projectCode = decodeRouteParam(rawId);
  const router = useRouter();
  const dispatch = useDispatch();
  const toast = useToast();
  const t = useTranslations('boqForm');

  const currentBOQ = useSelector(selectCurrentBOQ);
  const currentProject = useSelector(selectMainProjectDetails);
  const projectLoading = useSelector(selectMainDetailsLoading);
  const boqHref = ROUTES.PROJECT_BOQ(encodeURIComponent(projectCode));

  useEffect(() => {
    dispatch(fetchMainProjectDetails(projectCode));
    dispatch(fetchBOQByProjectCode(projectCode));
  }, [dispatch, projectCode]);

  const [form, setForm] = useState(createBOQItemForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => withFieldValue(prev, field, val));
    if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = checkBoqItemForm(form, t);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    try {
      await dispatch(addBOQItem({ form, boq: currentBOQ })).unwrap();
      toast.success(t('added'), t('addedBody'));
      router.push(boqHref);
    } catch (err) {
      toast.error(t('addFailed'), err ?? t('tryAgain'));
    } finally {
      setSaving(false);
    }
  };

  if (projectLoading || !currentProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-4xl">

      <SubPageHeader
        eyebrow={t('eyebrow')}
        title={t('newTitle')}
        subtitle={currentProject.contractName ?? projectCode}
        icon={ListPlus}
        breadcrumbs={[
          { label: t('home'), href: '/' },
          { label: t('projects'), href: '/projects' },
          { label: currentProject.contractName, href: `/projects/${encodeURIComponent(projectCode)}` },
          { label: t('boq'), href: boqHref },
          { label: t('addItem') },
        ]}
        actions={
          <Link href={boqHref}>
            <Button variant="ghost" icon={ChevronLeft} iconClassName="rtl:-scale-x-100" size="sm">{t('back')}</Button>
          </Link>
        }
      />

      <form onSubmit={handleSubmit}>
       <Reveal className="flex flex-col gap-5">
        <FormSection
          title={t('itemDetails')}
          subtitle={t('newSubtitle')}
          icon={ListPlus}
        >
          <BoqItemFields form={form} errors={errors} onField={set} currency={INVOICING_CURRENCY} withPlaceholders />
          <p className="mt-4 flex items-start gap-1.5 text-xs text-gray-500">
            <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
            {t('planLater')}
          </p>
        </FormSection>
       </Reveal>

        <div className="sticky bottom-0 z-10 mt-5 flex items-center justify-end gap-3 rounded-2xl border border-[#e9e7e5] bg-white/95 px-4 py-3 shadow-[0_-4px_16px_-8px_rgb(60_60_58/0.18)]">
          <Link href={boqHref}>
            <Button variant="ghost">{t('cancel')}</Button>
          </Link>
          <Button type="submit" icon={Plus} loading={saving}>
            {t('addItemButton')}
          </Button>
        </div>
      </form>
    </div>
    </MotionConfig>
  );
}
