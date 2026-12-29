import React, { useState } from 'react';
import { DataTable } from './DataTable';
import { PersianDateField } from './PersianDateField';
import { FilterMultiSelect } from './FilterMultiSelect';
import { WaybillModal } from './WaybillModal';
import { SettlementModal } from './SettlementModal';
import { ReadyPayment } from './ReadyPayment';
import { digits, quantity } from './persianNumbers';
const formatter = new Intl.NumberFormat('fa-IR');
export const number = (value) => (value == null ? '—' : formatter.format(value));
export function Preview({ result, valid, reportUrl }) {
  const previewField = (key, label, numeric = false) => ({
    key,
    label,
    value: (row) => row.preview?.[key],
    render: (row) => (numeric ? number(row.preview?.[key]) : row.preview?.[key] || '—'),
  });
  const columns = [
    { key: 'line', label: 'ردیف اکسل', value: (row) => row.line, render: (row) => number(row.line) },
    {
      key: 'number',
      label: 'شماره و سریال',
      value: (row) => row.number,
      render: (row) => (
        <>
          <strong>{row.number || '—'}</strong>
          <small className="subtext">
            <bdi>{row.preview?.serial || '—'}</bdi>
          </small>
        </>
      ),
    },
    previewField('issuedOn', 'تاریخ صدور'),
    {
      ...previewField('driver', 'راننده و پلاک'),
      render: (row) => (
        <>
          {row.preview?.driver || row.driver || '—'}
          <small className="subtext">
            <bdi>{row.preview?.plate || row.plate || '—'}</bdi>
          </small>
        </>
      ),
    },
    previewField('goods', 'کالا'),
    previewField('weightKg', 'وزن (کیلوگرم)', true),
    previewField('baseRial', 'مبلغ پایه (ریال)', true),
    previewField('freightRial', 'باقیمانده کرایه (ریال)', true),
    {
      key: 'result',
      label: 'نتیجه',
      cellClass: 'import-row-result',
      value: (row) => (row.issues.length ? 1 : 0),
      render: (row) =>
        row.issues.length ? (
          <>
            <span className="badge bad">نیاز به اصلاح</span>
            <ul>
              {row.issues.map((issue, index) => (
                <li key={index}>
                  <strong>
                    {issue.field}، ستون <bdi>{issue.column}</bdi>
                  </strong>
                  <br />
                  {issue.message}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <span className="badge good">آماده ثبت</span>
        ),
    },
  ];
  return (
    <section>
      <div className="section-title">
        <h2>پیش‌نمایش بارنامه‌ها</h2>
        <div aria-live="polite">
          {valid ? `${number(valid)} ردیف آمادهٔ ثبت است.` : 'هیچ ردیفی آمادهٔ ثبت نیست.'}
        </div>
      </div>
      {reportUrl && (
        <div className="import-report">
          <span>ردیف‌های خطادار ثبت نمی‌شوند. دلیل خطا در ستون «نتیجه» آمده است.</span>
          <a className="import-download" href={reportUrl} download>
            <span aria-hidden="true">↓</span> دانلود اکسل خطاها
          </a>
        </div>
      )}
      <DataTable
        rows={result.rows}
        columns={columns}
        rowKey={(row) => row.line}
        rowClass={(row) => (row.issues.length ? 'error-row' : undefined)}
        label="پیش‌نمایش بارنامه‌ها"
        empty="ردیفی برای نمایش وجود ندارد."
      />
    </section>
  );
}

const historyFor = (row) =>
  row.activity ??
  (row.uploadedAt ? [{ label: 'ورود بارنامه به سامانه', at: row.uploadedAt, actor: 'ثبت نشده' }] : []);
const recordActivity = (row, label) => [
  { label, at: new Date().toISOString(), actor: 'کاربر آزمایشی' },
  ...historyFor(row),
];

export function WorkingList({ rows, paymentPage }) {
  const [localRows, setLocalRows] = useState(rows);
  const [checked, setChecked] = useState([]);
  const [deleteIds, setDeleteIds] = useState(null);
  const [deleted, setDeleted] = useState([]);
  const [previousRows, setPreviousRows] = useState(rows);
  if (rows !== previousRows) {
    const known = new Set(previousRows.map((row) => row.id));
    setPreviousRows(rows);
    setLocalRows([...localRows, ...rows.filter((row) => !known.has(row.id))]);
  }
  const [filters, setFilters] = useState({});
  const [expanded, setExpanded] = useState(false);
  const [openFilter, setOpenFilter] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [revision, setRevision] = useState(0);
  const [dates, setDates] = useState({});
  const [selectedWaybill, setSelectedWaybill] = useState(null);
  const [viewMode, setViewMode] = useState('view');
  const [settlementWaybill, setSettlementWaybill] = useState(null);
  const recordSelection = (ids, selected) => {
    setLocalRows((current) =>
      current.map((row) =>
        ids.includes(row.id)
          ? { ...row, activity: recordActivity(row, selected ? 'انتخاب بارنامه' : 'لغو انتخاب بارنامه') }
          : row,
      ),
    );
  };
  const updateAttachments = (id, attachments, label) => {
    const update = (row) => ({ ...row, attachments, activity: recordActivity(row, label) });
    setLocalRows((current) => current.map((row) => (row.id === id ? update(row) : row)));
    setSelectedWaybill((current) => (current?.id === id ? update(current) : current));
  };
  const saveWaybill = (next) => {
    setLocalRows((current) =>
      current.map((row) =>
        row.id === next.id ? { ...row, ...next, activity: recordActivity(row, 'ویرایش بارنامه') } : row,
      ),
    );
    setSelectedWaybill(null);
  };
  const fallbackOptions = {
    carrier: ['باربری نمونه', 'حمل‌ونقل کویر', 'باربری البرز'],
    owner: ['صاحب کالای نمونه', 'تجارت پارس', 'فولاد شرق'],
    origin: ['تهران', 'اصفهان', 'یزد', 'بندرعباس'],
    destination: ['یزد', 'چابهار', 'بندرعباس', 'مشهد'],
  };
  const options = (key) => [
    ...new Set([...localRows.map((row) => row[key]).filter(Boolean), ...(fallbackOptions[key] || [])]),
  ];
  const fields = [
    ['number', 'شماره بارنامه'],
    ['national', 'کد ملی راننده اول'],
    ['carrier', 'باربری'],
    ['owner', 'صاحب کالا'],
  ];
  const advanced = [
    ['firstName', 'نام راننده'],
    ['lastName', 'نام خانوادگی راننده'],
    ['mobile', 'موبایل راننده'],
    ['plate', 'پلاک'],
    ['origin', 'مبدأ'],
    ['destination', 'مقصد'],
    ['fileStatus', 'وضعیت فایل بارنامه'],
    ['uploadFrom', 'از تاریخ بارگذاری'],
    ['uploadTo', 'تا تاریخ بارگذاری'],
    ['dateFrom', 'از تاریخ بارنامه'],
    ['dateTo', 'تا تاریخ بارنامه'],
  ];
  const normalize = (value) =>
    String(value ?? '')
      .trim()
      .replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
      .replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
      .replaceAll('ی', 'ی')
      .replaceAll('ک', 'ک')
      .toLowerCase();
  const date = (value) =>
    normalize(value)
      .split(/[/-]/)
      .map((part) => part.padStart(2, '0'))
      .join('/');
  const normalizePlate = (value) => normalize(value).replace(/[^\dء-ی]/g, '');
  const matchesFilter = (row, key, value) => {
    const input = normalize(value);
    if (!input) return true;
    if (key === 'dateFrom') return row.issuedOn && date(row.issuedOn) >= date(input);
    if (key === 'dateTo') return row.issuedOn && date(row.issuedOn) <= date(input);
    if (key === 'uploadFrom') return row.uploadedOn && date(row.uploadedOn) >= date(input);
    if (key === 'uploadTo') return row.uploadedOn && date(row.uploadedOn) <= date(input);
    if (key === 'plate') return normalizePlate(row.plate).includes(normalizePlate(input));
    if (key === 'fileStatus') return normalize(row.fileStatus || 'بارنامه معتبر') === input;
    return normalize(row[key]).includes(input);
  };
  const matches = localRows
    .filter((row) => !row.stage || row.stage === 'working')
    .filter((row) =>
      Object.entries(filters).every(([key, value]) => {
        const values = Array.isArray(value) ? value : [value];
        if (values.length > 1) return values.some((item) => matchesFilter(row, key, item));
        return matchesFilter(row, key, values[0]);
      }),
    );
  const MultiSelectFilter = ({ name, label }) => (
    <FilterMultiSelect
      name={name}
      label={label}
      options={name === 'fileStatus' ? ['بارنامه معتبر', 'خطادار'] : options(name)}
      value={selectedFilters[name] || []}
      onChange={(value) => setSelectedFilters((current) => ({ ...current, [name]: value }))}
      open={openFilter === name}
      onOpenChange={(isOpen) => setOpenFilter(isOpen ? name : null)}
    />
  );
  const PlateFilter = () => (
    <label className="plate-filter">
      پلاک
      <div className="plate-input" dir="ltr">
        <input
          name="plateNumber"
          inputMode="numeric"
          maxLength="3"
          placeholder="۵۵۸"
          aria-label="سه رقم پلاک"
        />
        <select name="plateLetter" aria-label="حرف پلاک" defaultValue="ع">
          <option value="">حرف</option>
          {[
            'الف',
            'ب',
            'پ',
            'ت',
            'ث',
            'ج',
            'چ',
            'ح',
            'خ',
            'د',
            'ذ',
            'ر',
            'ز',
            'ژ',
            'س',
            'ش',
            'ص',
            'ض',
            'ط',
            'ظ',
            'ع',
            'غ',
            'ف',
            'ق',
            'ک',
            'گ',
            'ل',
            'م',
            'ن',
            'و',
            'ه',
            'ی',
          ].map((letter) => (
            <option key={letter}>{letter}</option>
          ))}
        </select>
        <input
          name="plateSerial"
          inputMode="numeric"
          maxLength="2"
          placeholder="۳۵"
          aria-label="دو رقم پلاک"
        />
      </div>
    </label>
  );
  const simple = (key, label) => ({ key, label, value: (row) => row[key] });
  const gridColumns = [
    {
      key: 'select',
      label: 'انتخاب',
      fixed: true,
      render: (row) => (
        <input
          type="checkbox"
          aria-label={`انتخاب بارنامه ${digits(row.number)}`}
          checked={checked.includes(row.id)}
          onChange={(event) => {
            const selected = event.target.checked;
            recordSelection([row.id], selected);
            setChecked((current) =>
              selected ? [...current, row.id] : current.filter((id) => id !== row.id),
            );
          }}
        />
      ),
    },
    {
      key: 'rowNumber',
      label: 'ردیف',
      fixed: true,
      render: (_row, index) => number(index + 1),
      value: (_row, index) => index + 1,
    },
    {
      ...simple('number', 'شماره بارنامه'),
      fixed: true,
      render: (row) => (
        <>
          {digits(row.number)}
          <span className="subtext">{row.serial}</span>
        </>
      ),
    },
    simple('national', 'کد ملی راننده اول'),
    simple('driver', 'نام راننده اول'),
    simple('carrier', 'باربری'),
    simple('owner', 'صاحب کالا'),
    simple('issuedOn', 'تاریخ صدور'),
    { ...simple('freightRial', 'مبلغ بارنامه'), render: (row) => number(row.freightRial) },
    {
      ...simple('stage', 'وضعیت بارنامه'),
      render: () => <span className="badge working">در انتظار عملیات</span>,
    },
    simple('serial', 'سریال بارنامه'),
    simple('plate', 'پلاک'),
    simple('origin', 'مبدأ'),
    simple('destination', 'مقصد'),
    simple('goods', 'کالا'),
    { ...simple('weightKg', 'وزن (کیلوگرم)'), render: (row) => quantity(row.weightKg) },
    {
      key: 'actions',
      label: 'اقدام',
      fixed: true,
      render: (row) => (
        <details className="ops-menu">
          <summary aria-label="اقدام‌های بارنامه">•••</summary>
          <div className="ops-menu-panel">
            <button
              type="button"
              onClick={() => {
                setViewMode('view');
                setSelectedWaybill(row);
              }}
            >
              مشاهده بارنامه
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('edit');
                setSelectedWaybill(row);
              }}
            >
              ویرایش بارنامه
            </button>
            <button type="button" onClick={() => setSettlementWaybill(row)}>
              ثبت تسویه
            </button>
            <button type="button" onClick={() => setDeleteIds([row.id])}>
              حذف بارنامه
            </button>
          </div>
        </details>
      ),
    },
  ];
  if (paymentPage)
    return (
      <ReadyPayment
        key={paymentPage}
        page={paymentPage}
        rows={localRows}
        updateRows={setLocalRows}
        recordActivity={recordActivity}
      />
    );
  return (
    <section className="panel">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const plate = [form.get('plateSerial'), form.get('plateLetter'), form.get('plateNumber')]
            .filter(Boolean)
            .join('');
          const next = Object.fromEntries(
            [...new Set([...form.keys()])].map((key) => [key, form.getAll(key)]),
          );
          for (const [key, value] of Object.entries(next)) if (value.length === 1) next[key] = value[0];
          if (plate) next.plate = plate;
          setFilters(next);
          setRevision((value) => value + 1);
        }}
      >
        <div className="filter-grid">
          {fields.map(([key, label]) =>
            ['carrier', 'owner'].includes(key) ? (
              <MultiSelectFilter key={key} name={key} label={label} />
            ) : (
              <label key={key}>
                {label}
                <input name={key} placeholder={label} />
              </label>
            ),
          )}
          <div className="filter-actions">
            <button className="btn primary">جستجو</button>
            <button
              type="reset"
              className="btn"
              onClick={() => {
                setFilters({});
                setDates({});
                setRevision((value) => value + 1);
              }}
            >
              حذف فیلترها
            </button>
            <button
              type="button"
              className="btn grid-filter-toggle"
              aria-expanded={expanded}
              aria-controls="working-advanced"
              onClick={() => setExpanded((value) => !value)}
              title="فیلترهای تکمیلی"
              aria-label="فیلترهای تکمیلی"
            >
              <span aria-hidden="true">☷</span>
            </button>
          </div>
        </div>
        <div
          id="working-advanced"
          className={`grid-advanced${expanded ? ' expanded' : ''}`}
          inert={!expanded}
        >
          <div>
            <div className="filter-grid">
              {advanced.map(([key, label]) =>
                key.startsWith('date') || key.startsWith('upload') ? (
                  <PersianDateField
                    key={key}
                    name={key}
                    label={label}
                    value={dates[key] || ''}
                    minDate={key.endsWith('To') ? dates[key.replace('To', 'From')] : undefined}
                    maxDate={key.endsWith('From') ? dates[key.replace('From', 'To')] : undefined}
                    onChange={(value) => setDates((current) => ({ ...current, [key]: value }))}
                  />
                ) : ['origin', 'destination', 'fileStatus'].includes(key) ? (
                  <MultiSelectFilter key={key} name={key} label={label} />
                ) : key === 'plate' ? (
                  <PlateFilter key={key} />
                ) : (
                  <label key={key}>
                    {label}
                    <input name={key} placeholder={label} />
                  </label>
                ),
              )}
            </div>
          </div>
        </div>
      </form>
      <div className="toolbar">
        <label>
          <input
            type="checkbox"
            checked={matches.length > 0 && matches.every((row) => checked.includes(row.id))}
            disabled={!matches.length}
            onChange={(event) => {
              const selected = event.target.checked;
              const ids = matches.filter((row) => checked.includes(row.id) !== selected).map((row) => row.id);
              recordSelection(ids, selected);
              setChecked((current) =>
                selected ? [...current, ...ids] : current.filter((id) => !ids.includes(id)),
              );
            }}
          />{' '}
          انتخاب همه نتایج
        </label>
        <button
          type="button"
          className="btn"
          disabled={!checked.some((id) => matches.some((row) => row.id === id))}
          onClick={() => setDeleteIds(matches.filter((row) => checked.includes(row.id)).map((row) => row.id))}
        >
          حذف انتخاب‌شده‌ها
        </button>
      </div>
      <DataTable
        rows={matches}
        columns={gridColumns}
        rowKey={(row) => row.id}
        resetPageKey={revision}
        preferenceKey="sababar:demo-operator:working:columns:v1"
        defaultHidden={['serial', 'plate', 'origin', 'destination', 'goods', 'weightKg']}
        empty={localRows.length ? 'بارنامه‌ای با این فیلترها پیدا نشد.' : 'داده‌ای وجود ندارد.'}
        emptyHelp={localRows.length ? 'فیلترها را تغییر دهید یا پاک کنید و دوباره جست‌وجو کنید.' : undefined}
        label="بارنامه‌های در انتظار عملیات"
      />
      {deleted.length > 0 && (
        <details className="waybill-specifications">
          <summary>سوابق بارنامه‌های حذف‌شده</summary>
          <ul className="waybill-history-list">
            {deleted.map((row) => (
              <li key={row.id}>
                <bdi>{digits(row.number)}</bdi>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setSelectedWaybill(row);
                    setViewMode('history');
                  }}
                >
                  مشاهده سوابق
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {deleteIds && (
        <div className="waybill-view-backdrop">
          <article
            className="waybill-view"
            role="alertdialog"
            aria-modal="true"
            aria-label="تأیید حذف بارنامه"
          >
            <header className="waybill-view-head">
              <h2>حذف {number(deleteIds.length)} بارنامه</h2>
            </header>
            <div className="waybill-edit-body">بارنامه‌های انتخاب‌شده از فهرست آزمایشی حذف می‌شوند.</div>
            <footer className="waybill-view-foot">
              <button type="button" className="btn" onClick={() => setDeleteIds(null)}>
                انصراف
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const removed = localRows
                    .filter((row) => deleteIds.includes(row.id))
                    .map((row) => ({
                      ...row,
                      activity: recordActivity(
                        row,
                        deleteIds.length === 1 ? 'حذف بارنامه' : 'حذف گروهی بارنامه',
                      ),
                    }));
                  setDeleted((current) => [...removed, ...current]);
                  setLocalRows((current) => current.filter((row) => !deleteIds.includes(row.id)));
                  setChecked((current) => current.filter((id) => !deleteIds.includes(id)));
                  setDeleteIds(null);
                }}
              >
                تأیید حذف
              </button>
            </footer>
          </article>
        </div>
      )}
      {settlementWaybill && (
        <SettlementModal
          waybill={settlementWaybill}
          onView={() => {
            setSelectedWaybill(settlementWaybill);
            setViewMode('view');
          }}
          onClose={() => setSettlementWaybill(null)}
          onSubmit={(result) => {
            setSettlementWaybill(null);
            setLocalRows((current) =>
              current.map((row) =>
                row.id === settlementWaybill.id
                  ? {
                      ...row,
                      settlement: result,
                      paymentItems: undefined,
                      stage: 'ready',
                      activity: recordActivity(row, 'ثبت تسویه و ارسال به آماده پرداخت'),
                    }
                  : row,
              ),
            );
          }}
        />
      )}
      {selectedWaybill && (
        <WaybillModal
          key={selectedWaybill.id}
          waybill={selectedWaybill}
          activity={historyFor(selectedWaybill)}
          mode={viewMode}
          goodsOptions={[...new Set(localRows.map((row) => row.goods).filter(Boolean))]}
          onClose={() => setSelectedWaybill(null)}
          onEdit={() => setViewMode('edit')}
          onSave={saveWaybill}
          onAttachmentsChange={(files, label) => updateAttachments(selectedWaybill.id, files, label)}
        />
      )}
    </section>
  );
}
