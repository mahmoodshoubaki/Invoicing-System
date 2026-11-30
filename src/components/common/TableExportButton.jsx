'use client';

import { memo } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { useTranslations } from 'next-intl';

import Button from './Button';
import { useExcelExport } from '@/hooks/useExcelExport';

function TableExportButton({ name, columns, rows, disabled = false }) {
  const t = useTranslations('table');
  const { exporting, exportExcel } = useExcelExport();

  return (
    <Button
      variant="outline"
      size="xs"
      icon={FileSpreadsheet}
      loading={exporting}
      disabled={disabled}
      onClick={() => exportExcel({ name, columns, rows })}
    >
      {exporting ? t('exporting') : t('exportExcel')}
    </Button>
  );
}

export default memo(TableExportButton);
