// Shared list state: search, sorting and pagination over an already-loaded set.
// Server-side filters narrow the dataset; this handles the presentation layer.

import { useMemo, useState } from "react";

export function useTableState({
  items = [],
  searchFields = [],
  pageSize = 15,
  initialSortKey = "created_date",
  initialSortDir = "desc",
  getSortValue,
} = {}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState(initialSortKey);
  const [sortDir, setSortDir] = useState(initialSortDir);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((row) =>
      searchFields.some((field) => {
        const value = typeof field === "function" ? field(row) : row[field];
        return value != null && String(value).toLowerCase().includes(term);
      })
    );
  }, [items, search, searchFields]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const resolve = (row) => (getSortValue ? getSortValue(row, sortKey) : row[sortKey]);
    return [...filtered].sort((a, b) => {
      const av = resolve(a);
      const bv = resolve(b);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filtered, sortKey, sortDir, getSortValue]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (key) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  return {
    search,
    setSearch: (value) => { setSearch(value); setPage(1); },
    sortKey,
    sortDir,
    toggleSort,
    page: currentPage,
    setPage,
    pageCount,
    rows,
    total: sorted.length,
  };
}