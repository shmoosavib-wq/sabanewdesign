import React, { useMemo, useState } from 'react';

export function FilterMultiSelect({
  name,
  label,
  options = [],
  value = [],
  onChange,
  open = false,
  onOpenChange,
  groupName = 'working-filter',
  placeholder = 'همه',
}) {
  const [query, setQuery] = useState('');
  const selected = Array.isArray(value) ? value : [];
  const visibleOptions = useMemo(
    () =>
      options.filter((option) =>
        String(option).toLocaleLowerCase('fa').includes(query.trim().toLocaleLowerCase('fa')),
      ),
    [options, query],
  );
  const toggle = (option) =>
    onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  return (
    <div className="multi-filter">
      <span>{label}</span>
      <details className="multi-select" name={groupName} open={open}>
        <summary
          aria-label={`${label}: ${selected.join('، ') || placeholder}`}
          onClick={(event) => {
            event.preventDefault();
            onOpenChange(!open);
          }}
        >
          {selected.length
            ? `${selected.length} مورد: ${selected.slice(0, 2).join('، ')}${selected.length > 2 ? ' و ...' : ''}`
            : placeholder}
        </summary>
        <div className="multi-panel">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`جست‌وجوی ${label}`}
            aria-label={`جست‌وجوی ${label}`}
          />
          {visibleOptions.map((option) => (
            <label key={option}>
              <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} />
              {option}
            </label>
          ))}
          {!visibleOptions.length && <span className="multi-empty">موردی پیدا نشد</span>}
          <button type="button" className="multi-apply" onClick={() => onOpenChange(false)}>
            انتخاب
          </button>
        </div>
      </details>
      {selected.map((option) => (
        <input key={option} type="hidden" name={name} value={option} />
      ))}
    </div>
  );
}
