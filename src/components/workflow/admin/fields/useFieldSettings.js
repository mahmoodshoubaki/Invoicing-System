'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';

import { workflowRepository } from '@/repositories/workflowRepository';
import { fetchAllPages } from '@/lib/fetchAllPages';
import { fetchFields } from '@/store/slices/workflowSlice';
import {
  applyEdit, changedRows, currentRow, mergeSavedRows, rowProblem, splitFieldErrors,
} from '@/lib/fieldSettingsDraft';

export const FIELD_PAGE_SIZE = 10;

const SEARCH_DELAY_MS = 300;

const NO_ROWS = [];

/**
 * @param {number} targetTypeKey
 */
export function useFieldSettings(targetTypeKey) {
  const dispatch = useDispatch();
  const [query, setQueryText] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeValue] = useState(FIELD_PAGE_SIZE);
  const [loaded, setLoaded] = useState({ key: null, rows: NO_ROWS, total: 0, error: null });
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({ byName: {}, other: [] });
  const [token, setToken] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const key = `${targetTypeKey}|${search}|${page}|${pageSize}`;

  useEffect(() => {
    let cancelled = false;
    workflowRepository
      .getFieldSettings({ targetTypeKey, search, skip: (page - 1) * pageSize, take: pageSize })
      .then(({ rows, total }) => { if (!cancelled) setLoaded({ key, rows, total, error: null }); })
      .catch((err) => {
        if (!cancelled) setLoaded({ key, rows: NO_ROWS, total: 0, error: err?.message || 'Could not load the fields.' });
      });
    return () => { cancelled = true; };
  }, [key, targetTypeKey, search, page, pageSize, token]);

  const ready = loaded.key === key;
  const loadedRows = ready ? loaded.rows : NO_ROWS;
  const rows = useMemo(() => loadedRows.map((r) => currentRow(r, edits)), [loadedRows, edits]);
  const changed = useMemo(() => changedRows(edits), [edits]);
  const problems = useMemo(
    () => Object.fromEntries(changed.map((r) => [r.name, rowProblem(r)]).filter(([, p]) => p)),
    [changed]
  );
  const changedNames = useMemo(() => new Set(changed.map((r) => r.name)), [changed]);

  const edit = useCallback((name, patch) => {
    const row = loaded.rows.find((r) => r.name === name);
    if (!row) return;
    setEdits((prev) => applyEdit(prev, row, patch));
    setServerErrors((prev) => {
      if (!prev.byName[name]) return prev;
      const byName = { ...prev.byName };
      delete byName[name];
      return { ...prev, byName };
    });
  }, [loaded.rows]);

  const discard = useCallback(() => {
    setEdits({});
    setServerErrors({ byName: {}, other: [] });
  }, []);

  const save = useCallback(async () => {
    if (changed.length === 0 || Object.keys(problems).length > 0) return false;
    setSaving(true);
    setServerErrors({ byName: {}, other: [] });
    try {
      const saved = await workflowRepository.saveFieldSettings(targetTypeKey, changed);
      setLoaded((prev) => ({ ...prev, rows: mergeSavedRows(prev.rows, saved) }));
      setEdits({});
      dispatch(fetchFields(targetTypeKey));
      return true;
    } catch (err) {
      const names = [...new Set([...changed.map((r) => r.name), ...loaded.rows.map((r) => r.name)])];
      const split = splitFieldErrors(err?.errors, names);
      if (!Object.keys(split.byName).length && !split.other.length) split.other.push(err?.message || 'Could not save.');
      setServerErrors(split);
      return false;
    } finally {
      setSaving(false);
    }
  }, [changed, dispatch, loaded.rows, problems, targetTypeKey]);

  // Every field matching the search, with unsaved edits applied as on screen.
  const fetchAll = useCallback(async () => {
    const all = await fetchAllPages((skip, take) => workflowRepository.getFieldSettings({ targetTypeKey, search, skip, take }));
    return all.map((r) => currentRow(r, edits));
  }, [targetTypeKey, search, edits]);

  const setQuery = useCallback((text) => setQueryText(text), []);
  // A new size starts at page 1.
  const setPageSize = useCallback((next) => {
    setPageSizeValue(next);
    setPage(1);
  }, []);
  // "Show" on a problem out of sight: search straight for it, without the pause.
  const showField = useCallback((name) => {
    setQueryText(name);
    setSearch(name);
    setPage(1);
  }, []);

  return {
    ready,
    error: ready ? loaded.error : null,
    rows,
    // The last count stays while the next page loads, so the pager does not flicker.
    total: loaded.total,
    page,
    setPage,
    pageSize,
    setPageSize,
    query,
    setQuery,
    showField,
    changed,
    changedNames,
    problems,
    serverErrors,
    saving,
    edit,
    discard,
    save,
    fetchAll,
    reload: () => setToken((n) => n + 1),
  };
}
