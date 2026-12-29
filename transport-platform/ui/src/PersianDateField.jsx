import React from 'react';
import datePickerModule from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persianFa from 'react-date-object/locales/persian_fa';

const DatePicker = datePickerModule.default ?? datePickerModule;

const normalizeDate = (date) =>
  date.format('YYYY/MM/DD').replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit));

export function PersianDateField({ name, label, value, onChange, minDate, maxDate }) {
  return (
    <div className="persian-date-field">
      <span>{label}</span>
      <input type="hidden" name={name} value={value} />
      <DatePicker
        calendar={persian}
        locale={persianFa}
        format="YYYY/MM/DD"
        value={value || null}
        minDate={minDate || undefined}
        maxDate={maxDate || undefined}
        portal
        calendarPosition="bottom-right"
        onChange={(date) => onChange(date ? normalizeDate(date) : '')}
        render={(display, openCalendar) => (
          <button
            type="button"
            className="date-trigger"
            onClick={openCalendar}
            aria-label={display ? label + '، ' + display : label}
          >
            <span>{display || 'انتخاب تاریخ'}</span>
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <rect x="4" y="6" width="16" height="15" rx="3" />
              <path d="M8 3v6m8-6v6M4 11h16" />
            </svg>
          </button>
        )}
      />
      {value && (
        <button
          className="date-clear"
          type="button"
          aria-label={'پاک کردن ' + label}
          onClick={() => onChange('')}
        >
          ×
        </button>
      )}
    </div>
  );
}
