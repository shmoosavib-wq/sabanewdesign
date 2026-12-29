import React, { useId, useState } from 'react';

const collator = new Intl.Collator('fa', { numeric: true });
const format = new Intl.NumberFormat('fa');

export function DataTable({
  rows,
  columns,
  rowKey,
  rowClass,
  empty,
  emptyHelp,
  preferenceKey,
  label,
  defaultHidden = [],
  resetPageKey,
}) {
  const panelId = useId();
  const [hidden, setHidden] = useState(() => {
    if (!preferenceKey) return [];
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey));
      return Array.isArray(saved) ? saved : defaultHidden;
    } catch {
      return defaultHidden;
    }
  });
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [pageKey, setPageKey] = useState(resetPageKey);
  if (pageKey !== resetPageKey) {
    setPageKey(resetPageKey);
    setPage(0);
  }
  function save(next) {
    setHidden(next);
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(next));
    } catch {
      return;
    }
  }
  const visible = columns.filter((column) => column.fixed || !hidden.includes(column.key));
  const sortable = visible.find((column) => column.key === sort?.key);
  const ordered = sortable
    ? [...rows].sort((left, right) => {
        const a = sortable.value(left),
          b = sortable.value(right);
        if (a == null || a === '') return b == null || b === '' ? 0 : 1;
        if (b == null || b === '') return -1;
        const comparison =
          typeof a === 'number' && typeof b === 'number' ? a - b : collator.compare(String(a), String(b));
        return sort.descending ? -comparison : comparison;
      })
    : rows;
  const pages = Math.max(1, Math.ceil(ordered.length / size));
  const current = Math.min(page, pages - 1);
  const start = current * size;
  return (
    <>
      {preferenceKey && (
        <div className="grid-column-panel" id={panelId} popover="auto">
          <strong>ستون‌های قابل نمایش</strong>
          {columns
            .filter((column) => !column.fixed)
            .map((column) => (
              <label key={column.key}>
                <input
                  type="checkbox"
                  checked={!hidden.includes(column.key)}
                  onChange={(event) => {
                    if (!event.target.checked && sort?.key === column.key) {
                      setSort(null);
                      setPage(0);
                    }
                    save(
                      event.target.checked
                        ? hidden.filter((key) => key !== column.key)
                        : [...hidden, column.key],
                    );
                  }}
                />
                {column.label}
              </label>
            ))}
          <button className="btn" type="button" onClick={() => save(defaultHidden)}>
            بازنشانی ستون‌ها
          </button>
        </div>
      )}
      <div className="table-wrap workflow-table-wrap" tabIndex={0} role="region" aria-label={label}>
        <table className="workflow-table">
          <thead>
            <tr>
              {visible.map((column) => {
                const selected = sortable?.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={selected ? (sort.descending ? 'descending' : 'ascending') : undefined}
                  >
                    {column.value ? (
                      <button
                        type="button"
                        className="grid-sort"
                        onClick={() => {
                          setSort({ key: column.key, descending: selected && !sort.descending });
                          setPage(0);
                        }}
                      >
                        {column.label}
                        <span aria-hidden="true">{selected ? (sort.descending ? '↓' : '↑') : '↕'}</span>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
              {preferenceKey && (
                <th scope="col" className="grid-settings-cell">
                  <button
                    type="button"
                    className="grid-settings"
                    popoverTarget={panelId}
                    aria-label="تنظیم ستون‌ها"
                    title="تنظیم ستون‌ها"
                  >
                    ⚙
                  </button>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {ordered.length ? (
              ordered.slice(start, start + size).map((row, index) => (
                <tr key={rowKey(row)} className={rowClass?.(row)}>
                  {visible.map((column) => (
                    <td key={column.key} className={column.cellClass}>
                      {column.render ? column.render(row, start + index) : column.value(row)}
                    </td>
                  ))}
                  {preferenceKey && <td className="grid-settings-cell" />}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={visible.length + Number(Boolean(preferenceKey))} className="empty">
                  <div className="grid-empty" role="status">
                    <svg width="76" height="66" viewBox="0 0 76 66" aria-hidden="true">
                      <ellipse cx="38" cy="58" rx="26" ry="5" fill="#e7eff2" />
                      <path d="M15 31 38 20 61 31 38 43Z" fill="#c1dce6" />
                      <path d="M15 31 38 43v14L15 45Z" fill="#9fc6d4" />
                      <path d="M38 43 61 31v14L38 57Z" fill="#729dae" />
                      <path d="M15 31 7 22 30 11l8 9Zm23-11 8-9 23 11-8 9Z" fill="#d7e8ee" />
                    </svg>
                    <strong>{empty}</strong>
                    {emptyHelp && <span>{emptyHelp}</span>}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {ordered.length > 0 && (
        <nav className="grid-pagination" aria-label={`صفحه‌بندی ${label}`}>
          <label>
            تعداد در صفحه{' '}
            <select
              value={size}
              onChange={(event) => {
                setSize(Number(event.target.value));
                setPage(0);
              }}
            >
              {[10, 25, 50, 100].map((count) => (
                <option key={count} value={count}>
                  {format.format(count)}
                </option>
              ))}
            </select>
          </label>
          <span aria-live="polite">
            {ordered.length
              ? `${format.format(start + 1)} تا ${format.format(Math.min(start + size, ordered.length))} از ${format.format(ordered.length)}`
              : '۰ نتیجه'}
          </span>
          <button
            type="button"
            className="btn"
            aria-label="صفحه قبل"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            ‹
          </button>
          <span>
            صفحهٔ {format.format(current + 1)} از {format.format(pages)}
          </span>
          <button
            type="button"
            className="btn"
            aria-label="صفحه بعد"
            disabled={current + 1 === pages}
            onClick={() => setPage(current + 1)}
          >
            ›
          </button>
        </nav>
      )}
    </>
  );
}
