'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { decodeRouteParam } from '@/lib/routeParam';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { MotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { ChevronLeft, PencilLine, Save } from 'lucide-react';

import SubPageHeader from '@/components/common/SubPageHeader';
import FormSection from '@/components/common/FormSection';
import Reveal from '@/components/motion/Reveal';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import BoqItemFields from '@/components/boq/form/BoqItemFields';
import { INVOICING_CURRENCY } from '@/constants/currencies';
import { ROUTES } from '@/constants/routes';
import { itemName } from '@/lib/itemName';
import { checkBoqItemForm, formFromItem, withFieldValue } from '@/lib/boqItemForm';
import {
  updateBOQItem,
  fetchBOQByProjectCode,
  selectBOQItems,
  selectBOQLoading,
  selectCurrentBOQ,
} from '@/store/slices/boqSlice';
import { fetchMainProjectDetails, selectMainProjectDetails, selectMainDetailsLoading } from '@/store/slices/projectsSlice';
import { useToast } from '@/hooks/useToast';

export default function EditBOQItemPage() {
  const { id: rawId, itemId } = useParams();
  const projectCode = decodeRouteParam(rawId);
  const router = useRouter();
  const dispatch = useDispatch();
  const toast = useToast();
  const t = useTranslations('boqForm');

  const currentProject = useSelector(selectMainProjectDetails);
  const projectLoading = useSelector(selectMainDetailsLoading);
  const currentBOQ = useSelector(selectCurrentBOQ);
  const boqItems = useSelector(selectBOQItems);
  const boqLoading = useSelector(selectBOQLoading);
  const boqHref = ROUTES.PROJECT_BOQ(encodeURIComponent(projectCode));

  const item = boqItems.find((i) => String(i.id) === String(itemId));

  const [edited, setEdited] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const form = edited ?? (item ? formFromItem(item) : null);

  useEffect(() => {
    dispatch(fetchMainProjectDetails(projectCode));
    dispatch(fetchBOQByProjectCode(projectCode));
  }, [dispatch, projectCode]);

  const set = (field) => (e) => {
    const val = e.target.value;
    setEdited((prev) => withFieldValue(prev ?? formFromItem(item), field, val));
    if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = checkBoqItemForm(form, t);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    try {
      await dispatch(updateBOQItem({
        id: itemId,
        data: {
          boqId:       currentBOQ?.id ?? item.boqId ?? null,
          englishName: form.englishName,
          arabicName:  form.arabicName,
          quantity:    Number(form.quantity),
          unitCost:    Number(form.unitCost),
          notes:       form.notes || null,
        },
      })).unwrap();
      toast.success(t('updated'), t('updatedBody'));
      router.push(boqHref);
    } catch (err) {
      toast.error(t('updateFailed'), err ?? t('tryAgain'));
    } finally {
      setSaving(false);
    }
  };

  if (projectLoading || boqLoading || !form) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">{t('notFound')}</p>
        <Link href={boqHref}>
          <Button variant="outline" className="mt-4">{t('backToBoq')}</Button>
        </Link>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-4xl">
      <SubPageHeader
        eyebrow={t('eyebrow')}
        title={t('editTitle')}
        subtitle={itemName(item.englishName, item.arabicName, currentProject?.contractName ?? projectCode)}
        icon={PencilLine}
        breadcrumbs={[
          { label: t('home'), href: '/' },
          { label: t('projects'), href: '/projects' },
          { label: currentProject?.contractName, href: `/projects/${encodeURIComponent(projectCode)}` },
          { label: t('boq'), href: boqHref },
          { label: t('editItem') },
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
          subtitle={t('editSubtitle')}
          icon={PencilLine}
        >
          <BoqItemFields form={form} errors={errors} onField={set} currency={INVOICING_CURRENCY} />
        </FormSection>
       </Reveal>

        <div className="sticky bottom-0 z-10 mt-5 flex items-center justify-end gap-3 rounded-2xl border border-[#e9e7e5] bg-white/95 px-4 py-3 shadow-[0_-4px_16px_-8px_rgb(60_60_58/0.18)]">
          <Link href={boqHref}>
            <Button variant="ghost">{t('cancel')}</Button>
          </Link>
          <Button type="submit" icon={Save} loading={saving}>
            {t('saveChanges')}
          </Button>
        </div>
      </form>
    </div>
    </MotionConfig>
  );
}
