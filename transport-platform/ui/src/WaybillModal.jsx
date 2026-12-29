import React, { useEffect, useMemo, useState } from 'react';
import { PersianDateField } from './PersianDateField';
import { digits, editableQuantity, numericText, quantity as number } from './persianNumbers';
import { WaybillOverview } from './WaybillOverview';
const quantities = ['weightKg', 'freightRial', 'baseRial'];

const fieldGroups = [
  {
    title: 'اطلاعات اصلی بارنامه',
    fields: [
      ['number', 'شماره بارنامه'],
      ['serial', 'سریال بارنامه'],
      ['issuedOn', 'تاریخ صدور'],
      ['goods', 'کالا'],
      ['weightKg', 'وزن بار (کیلوگرم)'],
      ['freightRial', 'مبلغ کل بارنامه (ریال)'],
      ['baseRial', 'مبلغ پایه (ریال)'],
    ],
  },
  {
    title: 'مسیر و شرکت‌ها',
    fields: [
      ['origin', 'مبدأ'],
      ['destination', 'مقصد'],
      ['carrier', 'شرکت باربری'],
      ['owner', 'صاحب کالا'],
    ],
  },
  {
    title: 'راننده و ناوگان',
    fields: [
      ['firstName', 'نام راننده اول'],
      ['lastName', 'نام خانوادگی راننده اول'],
      ['national', 'کد ملی راننده اول'],
      ['mobile', 'موبایل راننده اول'],
      ['secondFirstName', 'نام راننده دوم'],
      ['secondLastName', 'نام خانوادگی راننده دوم'],
      ['secondNational', 'کد ملی راننده دوم'],
      ['secondMobile', 'موبایل راننده دوم'],
      ['plateSerial', 'سریال پلاک'],
      ['plate', 'پلاک'],
    ],
  },
];

export function WaybillModal({
  waybill,
  mode,
  activity,
  goodsOptions,
  onClose,
  onEdit,
  onSave,
  onAttachmentsChange,
}) {
  const [draft, setDraft] = useState(waybill);
  useEffect(() => setDraft(waybill), [waybill]);
  const rate = useMemo(() => {
    const weight = Number(draft?.weightKg);
    const freight = Number(draft?.freightRial);
    return weight > 0 && freight >= 0 ? freight / weight : null;
  }, [draft?.weightKg, draft?.freightRial]);
  if (!waybill) return null;
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const readValue = (key) => {
    if (key === 'secondDriver') return draft.secondDriver || '—';
    return draft[key] ?? '';
  };
  const editField = (key, label) =>
    key === 'issuedOn' ? (
      <PersianDateField
        key={key}
        name={key}
        label={label}
        value={readValue(key)}
        onChange={(value) => update(key, value)}
      />
    ) : key === 'goods' ? (
      <label className="waybill-field" key={key}>
        {label}
        <input
          list="waybill-goods-options"
          value={readValue(key)}
          onChange={(event) => update(key, event.target.value)}
          placeholder="جست‌وجو یا نام کالای جدید"
        />
        <datalist id="waybill-goods-options">
          {goodsOptions.map((goods) => (
            <option key={goods} value={goods} />
          ))}
        </datalist>
        <small>از فهرست انتخاب کنید یا نام کالای جدید را وارد کنید.</small>
      </label>
    ) : (
      <label className="waybill-field" key={key}>
        {label}
        <input
          value={quantities.includes(key) ? editableQuantity(readValue(key)) : digits(readValue(key))}
          inputMode={quantities.includes(key) ? 'numeric' : undefined}
          onChange={(event) => {
            const value = numericText(event.target.value);
            if (!quantities.includes(key) || /^\d*$/.test(value)) update(key, value);
          }}
        />
      </label>
    );
  return (
    <div
      className="waybill-view-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <article
        className={mode === 'edit' ? 'waybill-view' : 'waybill-view waybill-case'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="waybill-modal-title"
      >
        <header className="waybill-view-head">
          <div>
            <h2 id="waybill-modal-title">
              {mode === 'edit' ? 'ویرایش بارنامه' : 'پرونده بارنامه'}
              {mode === 'edit' && (
                <>
                  {' '}
                  <bdi>{digits(draft.number)}</bdi>
                </>
              )}
            </h2>
            {mode === 'edit' && (
              <small>
                سریال بارنامه: <bdi>{digits(draft.serial) || '—'}</bdi> · تاریخ صدور:{' '}
                {digits(draft.issuedOn) || '—'}
              </small>
            )}
          </div>
          <button className="close" type="button" aria-label="بستن" onClick={onClose}>
            ×
          </button>
        </header>
        <div className={mode === 'edit' ? 'waybill-view-status' : 'case-hero'}>
          {mode !== 'edit' ? (
            <>
              <div className="case-hero-main">
                <span className="case-kicker">شماره بارنامه</span>
                <h2>{digits(draft.number)}</h2>
                <dl className="case-document-id">
                  <div>
                    <dt>سریال بارنامه</dt>
                    <dd>
                      <bdi>{digits(draft.serial) || '—'}</bdi>
                    </dd>
                  </div>
                  <div>
                    <dt>تاریخ صدور</dt>
                    <dd>{digits(draft.issuedOn) || '—'}</dd>
                  </div>
                </dl>
                <div className="case-tags">
                  <span className="badge working">
                    {draft.stage === 'ready' ? 'آماده پرداخت' : 'در انتظار عملیات'}
                  </span>
                </div>
              </div>
              <div className="case-hero-figures">
                <div className="case-figure">
                  <span>سهم خالص راننده</span>
                  <strong>{number(draft.settlement?.net)}</strong>
                  <small>ریال</small>
                </div>
                <div className="case-figure">
                  <span>مبلغ کل بارنامه</span>
                  <strong>{number(draft.freightRial)}</strong>
                  <small>ریال</small>
                </div>
              </div>
            </>
          ) : (
            <>
              <span className="badge working">در انتظار عملیات</span>
              <div>
                <strong>{number(draft.freightRial)} ریال</strong>
                <small>مبلغ کل بارنامه</small>
              </div>
              <div>
                <strong>{rate == null ? '—' : number(rate)} ریال</strong>
                <small>نرخ محاسباتی هر کیلوگرم</small>
              </div>
            </>
          )}
        </div>
        {mode === 'edit' ? (
          <div className="waybill-edit-body">
            {fieldGroups.map((group) => (
              <section className="waybill-edit-section" key={group.title}>
                <h3>{group.title}</h3>
                <div className="waybill-edit-grid">
                  {group.fields.map(([key, label]) => editField(key, label))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <details className="waybill-specifications" open>
            <summary>مشخصات بارنامه</summary>
            <WaybillOverview waybill={draft} rate={rate} />
          </details>
        )}
        {mode !== 'edit' && (
          <details className="waybill-specifications">
            <summary>صورت‌حساب و وضعیت پرداخت</summary>
            <div className="settlement-table">
              <table>
                <thead>
                  <tr>
                    {['قلم پرداخت', 'مبدأ', 'مقصد', 'مبلغ (ریال)', 'وضعیت پرداخت', 'شماره تراکنش'].map(
                      (label) => (
                        <th key={label}>{label}</th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      title: 'پرداخت بارنامه',
                      amount: waybill.settlement?.net,
                      account: waybill.settlement?.driver?.account,
                      source: waybill.settlement?.fundingDetails,
                    },
                    ...(waybill.settlement?.commissions ?? []),
                    ...(waybill.settlement?.smallPayments ?? []),
                  ].map((item, index) => (
                    <tr key={index}>
                      <td>{item.title}</td>
                      <td>
                        {item.source
                          ? [item.source.payer, item.source.account, item.source.method]
                              .filter(Boolean)
                              .join(' · ')
                          : '—'}
                      </td>
                      <td>
                        {item.recipient || '—'} {digits(item.account)}
                      </td>
                      <td>{number(item.amount)}</td>
                      <td>
                        {{ queue: 'در صف آزمایشی', paid: 'پرداخت قطعی', unknown: 'نامشخص' }[
                          waybill.paymentItems?.[index]?.status
                        ] ||
                          (waybill.stage === 'working' || !waybill.stage
                            ? 'در انتظار عملیات'
                            : 'آماده پرداخت')}
                      </td>
                      <td>صادر نشده</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
        {mode !== 'edit' && (
          <>
            {mode !== 'history' && (
              <details className="waybill-specifications">
                <summary>عملیات و ضمائم</summary>
                <label className="waybill-file-picker">
                  افزودن ضمیمه
                  <input
                    type="file"
                    multiple
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      if (files.length)
                        onAttachmentsChange([...(waybill.attachments ?? []), ...files], 'افزودن ضمیمه');
                      event.target.value = '';
                    }}
                  />
                </label>
                {(waybill.attachments ?? []).length === 0 ? (
                  <p>هنوز ضمیمه‌ای ثبت نشده است.</p>
                ) : (
                  <ul className="waybill-history-list">
                    {waybill.attachments.map((file, index) => (
                      <li key={index}>
                        <bdi>{file.name}</bdi>
                        <button
                          className="text-btn"
                          type="button"
                          onClick={() => {
                            const url = URL.createObjectURL(file);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = file.name;
                            link.click();
                            setTimeout(() => URL.revokeObjectURL(url), 1000);
                          }}
                        >
                          دانلود
                        </button>
                        <button
                          className="text-btn"
                          type="button"
                          onClick={() =>
                            onAttachmentsChange(
                              waybill.attachments.filter((_, position) => position !== index),
                              'حذف ضمیمه',
                            )
                          }
                        >
                          حذف
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </details>
            )}
            <details className="waybill-specifications" open={mode === 'history' || undefined}>
              <summary>سوابق بارنامه</summary>
              {activity.length ? (
                <div className="settlement-table">
                  <table aria-label="سوابق بارنامه">
                    <thead>
                      <tr>
                        <th>اقدام</th>
                        <th>انجام‌دهنده</th>
                        <th>تاریخ و زمان</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activity.map(({ label, at, actor }, index) => (
                        <tr key={index}>
                          <td>{label}</td>
                          <td>{actor || 'ثبت نشده'}</td>
                          <td>
                            <time dateTime={at}>{new Date(at).toLocaleString('fa-IR')}</time>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>هنوز فعالیتی ثبت نشده است.</p>
              )}
            </details>
            <details className="waybill-specifications">
              <summary>لاگ پرداخت</summary>
              <p>هنوز نتیجه‌ای از موتور پرداخت ثبت نشده است.</p>
            </details>
          </>
        )}
        <footer className="waybill-view-foot">
          <button className="btn" type="button" onClick={onClose}>
            بستن
          </button>
          {mode !== 'history' && (
            <button
              className="btn primary"
              type="button"
              onClick={() =>
                mode === 'edit'
                  ? onSave({
                      ...draft,
                      goods: draft.goods?.trim() ?? '',
                      weightKg: Number(draft.weightKg) || 0,
                      freightRial: Number(draft.freightRial) || 0,
                      baseRial: Number(draft.baseRial) || 0,
                      ratePerKg: rate,
                    })
                  : onEdit()
              }
            >
              {mode === 'edit' ? 'ذخیره تغییرات' : 'ویرایش بارنامه'}
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}
