'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';

import { useLocaleFormat } from '@/hooks/useLocaleFormat';
import { useToast } from '@/hooks/useToast';
import { buildSheet, excelFileName, excelSheetName } from '@/lib/excelExport';

/**
 * @returns {{ exporting: boolean, exportExcel: (args: { name: string, columns: Array<Object>, rows: Array<Object>|(() => Promise<Array<Object>>) }) => Promise<void> }}
 */
export function useExcelExport() {
  const t = useTranslations('table');
  const toast = useToast();
  const { rtl } = useLocaleFormat();
  const [exporting, setExporting] = useState(false);

  const exportExcel = useCallback(async ({ name, columns, rows }) => {
    setExporting(true);
    try {
      const [{ default: writeExcelFile }, allRows] = await Promise.all([
        import('write-excel-file/browser'),
        typeof rows === 'function' ? rows() : rows,
      ]);
      const { data, widths } = buildSheet(columns, allRows);
      await writeExcelFile(data, {
        sheet: excelSheetName(name),
        columns: widths,
        stickyRowsCount: 1,
        rightToLeft: rtl,
      }).toFile(excelFileName(name));
    } catch (error) {
      toast.error(t('exportFailed'), error?.message);
    } finally {
      setExporting(false);
    }
  }, [rtl, t, toast]);

  return { exporting, exportExcel };
}
