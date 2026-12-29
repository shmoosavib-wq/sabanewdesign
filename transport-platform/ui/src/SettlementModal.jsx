import React, { useState } from 'react';
import { PersianDateField } from './PersianDateField';
import { defaultFunding, describeFunding, SettlementFunding } from './SettlementFunding';
import { automaticSettlement } from './TransportSettings';
import { digits, editableQuantity, numericText, quantity } from './persianNumbers';

const groups = {
  commissions: {
    title: 'کمیسیون',
    fields: [
      ['title', 'عنوان'],
      ['recipient', 'دریافت‌کننده'],
      ['account', 'حساب مقصد'],
      ['percent', 'درصد'],
      ['amount', 'مبلغ (ریال)'],
    ],
  },
  deductions: {
    title: 'کسری',
    fields: [
      ['title', 'عنوان'],
      ['weight', 'وزن (کیلوگرم)'],
      ['amount', 'مبلغ (ریال)'],
      ['note', 'یادداشت'],
    ],
  },
  smallPayments: {
    title: 'پرداخت خرد',
    fields: [
      ['title', 'عنوان پرداخت'],
      ['recipient', 'دریافت‌کننده'],
      ['account', 'حساب مقصد'],
      ['amount', 'مبلغ (ریال)'],
    ],
  },
};
const measures = ['amount', 'weight', 'percent'];
const money = (value) => quantity(value) + ' ریال';

function Field({ name, label, value = '', change, required }) {
  const measure = measures.includes(name);
  return (
    <label className="waybill-field">
      {label}
      <input
        required={required}
        inputMode={measure ? 'decimal' : undefined}
        value={measure ? editableQuantity(value) : digits(value)}
        onChange={(event) => {
          const raw = event.target.value;
          const next = measure ? numericText(raw) : raw;
          if (!measure || (name === 'amount' ? /^\d*$/ : /^\d*(\.\d*)?$/).test(next)) change(next);
        }}
      />
    </label>
  );
}

export function SettlementModal({ waybill, onClose, onSubmit, onView }) {
  const [funding, setFunding] = useState(() => waybill.settlement?.funding || defaultFunding());
  const fundingDetails = describeFunding(funding);
  const fee = fundingDetails.fee ?? 0;
  const [items, setItems] = useState(() => waybill.settlement ?? automaticSettlement(waybill));
  const [editor, setEditor] = useState(null);
  const [driver, setDriver] = useState({
    name: waybill.driver,
    national: waybill.national,
    mobile: waybill.mobile,
    second:
      waybill.secondDriver || waybill.secondNational
        ? {
            firstName: waybill.secondFirstName || waybill.secondDriver || '',
            lastName: waybill.secondLastName || '',
            national: waybill.secondNational || '',
            mobile: waybill.secondMobile || '',
          }
        : undefined,
    accounts: [],
    ...(waybill.settlement?.driver ?? {}),
  });
  const [unload, setUnload] = useState(
    waybill.settlement?.unload ?? {
      date: new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date()),
      weight: '',
    },
  );
  const [error, setError] = useState('');
  const [inquiry, setInquiry] = useState(null);
  const recipient = driver.recipient || 'first';
  const verifiedAccount = driver.accounts.find(
    (item) =>
      item.recipient === recipient &&
      item.account === driver.account &&
      item.verification === 'demo-confirmed',
  );
  const recipientName =
    recipient === 'first'
      ? driver.name
      : [driver[recipient]?.firstName, driver[recipient]?.lastName].filter(Boolean).join(' ');
  const gross = Number(waybill.freightRial) || 0;
  const base = Number(waybill.baseRial) || gross;
  const weight = Number(waybill.weightKg);
  const entries = Object.keys(groups).flatMap((key) => items[key]);
  const net = gross - entries.reduce((sum, item) => sum + item.amount, 0) - fee;
  const changeUnloadWeight = (value) => {
    setUnload({ ...unload, weight: value });
    const rate = Number(items.contract?.penalty);
    const shortage = Math.max(0, weight - Number(value) - Number(items.contract?.shortage || 0));
    const amount = value && rate > 0 ? Math.round(shortage * rate) : 0;
    setItems((current) => ({
      ...current,
      deductions: [
        ...current.deductions.filter((item) => !item.automatic),
        ...(amount > 0 ? [{ title: 'کسری قراردادی', amount, weight: shortage, automatic: true }] : []),
      ],
    }));
  };
  const open = (kind, index = -1) => {
    setError('');
    setInquiry(null);
    setEditor({ kind, index, draft: index >= 0 ? { ...items[kind][index] } : {} });
  };
  const change = (name, value) =>
    setEditor((current) => {
      const draft = { ...current.draft, [name]: value };
      if (current.kind === 'commissions' && base > 0) {
        if (name === 'percent') draft.amount = value && String(Math.round((base * Number(value)) / 100));
        if (name === 'amount')
          draft.percent = value && ((Number(value) / base) * 100).toFixed(6).replace(/\.?0+$/, '');
      }
      return { ...current, draft };
    });
  const save = (event) => {
    event.preventDefault();
    const { kind, draft, index } = editor;
    if (kind === 'account') {
      const account = numericText(draft.account ?? '').trim();
      if (inquiry?.status !== 'confirmed' || inquiry.account !== account || inquiry.recipient !== recipient)
        return setError('ابتدا استعلام آزمایشی همین حساب را تأیید کنید.');
      const holder = inquiry.holder;
      setDriver((current) => ({
        ...current,
        account,
        accounts: [
          ...current.accounts.filter(
            (item) => item.account !== account || item.recipient !== (current.recipient || 'first'),
          ),
          { account, holder, recipient, verification: 'demo-confirmed' },
        ],
      }));
    } else if (kind === 'second' || kind === 'third') {
      if (kind === 'third' && (!draft.consent || !draft.documents?.length))
        return setError('رضایت‌نامه و حداقل یک مدرک شخص ثالث لازم است.');
      setDriver((current) => ({
        ...current,
        [kind]: { ...draft, national: numericText(draft.national), mobile: numericText(draft.mobile) },
        ...(kind === 'third' ? { recipient: 'third', account: '' } : {}),
        ...(current[kind] && numericText(draft.national) !== current[kind].national
          ? {
              accounts: current.accounts.filter((item) => item.recipient !== kind),
              ...(current.recipient === kind ? { account: '' } : {}),
            }
          : {}),
      }));
    } else {
      const amount = Number(draft.amount);
      if (!Number.isSafeInteger(amount) || amount <= 0)
        return setError('مبلغ باید عدد صحیح و بزرگ‌تر از صفر باشد.');
      if (net + (index >= 0 ? items[kind][index].amount : 0) - amount < 0)
        return setError('جمع اقلام از مبلغ کل بارنامه بیشتر می‌شود.');
      const row = { ...draft, amount };
      setItems((current) => ({
        ...current,
        [kind]:
          index < 0
            ? [...current[kind], row]
            : current[kind].map((item, position) => (position === index ? row : item)),
      }));
    }
    setEditor(null);
    setError('');
  };
  const editorFields =
    editor?.kind === 'account'
      ? [['account', 'شماره حساب یا شبا']]
      : ['second', 'third'].includes(editor?.kind)
        ? [
            ['firstName', 'نام'],
            ['lastName', 'نام خانوادگی'],
            ['national', 'کد ملی'],
            ['mobile', 'شماره همراه'],
          ]
        : groups[editor?.kind]?.fields;
  return (
    <div
      className="waybill-view-backdrop settlement-workspace"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <article
        className="settlement-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settlement-title"
      >
        <header className="waybill-view-head">
          <div>
            <button className="text-btn" type="button" onClick={onClose}>
              بازگشت به فهرست
            </button>
            <h2 id="settlement-title">
              تسویه بارنامه <bdi>{digits(waybill.number)}</bdi>
            </h2>
            <small>
              {waybill.driver} · {waybill.carrier} · <span className="badge working">در انتظار عملیات</span>
            </small>
          </div>
          <button className="btn" type="button" onClick={onView}>
            مشاهده بارنامه
          </button>
        </header>
        <div className="settlement-facts">
          {[
            ['شماره بارنامه', digits(waybill.number)],
            ['وزن بار', weight > 0 ? quantity(weight) + ' کیلوگرم' : '—'],
            ['نرخ محاسباتی هر کیلو', weight > 0 ? money(Math.round(gross / weight)) : '—'],
            ['صاحب کالا', waybill.owner],
            ['شرکت باربری', waybill.carrier],
          ].map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value || '—'}</strong>
            </div>
          ))}
        </div>
        <div className="settlement-modal-grid">
          <main className="settlement-editor-panel">
            <section className="settlement-card">
              <h3>مقصد سهم راننده</h3>
              <div className="settlement-inline-form settlement-destination">
                <SettlementFunding value={funding} onChange={setFunding} />
              </div>
              <div className="settlement-destination settlement-recipient-panel">
                <div className="settlement-recipient-row">
                  <label className="waybill-field">
                    دریافت‌کننده
                    <select
                      value={driver.recipient || 'first'}
                      onChange={(event) => {
                        const recipient = event.target.value;
                        const accounts = driver.accounts.filter((item) => item.recipient === recipient);
                        setDriver({
                          ...driver,
                          recipient,
                          account: accounts.length === 1 ? accounts[0].account : '',
                        });
                      }}
                    >
                      <option value="first">راننده اول · {driver.name || '—'}</option>
                      {driver.second && (
                        <option value="second">
                          راننده دوم · {driver.second.firstName} {driver.second.lastName}
                        </option>
                      )}
                      {driver.third && (
                        <option value="third">
                          شخص ثالث · {driver.third.firstName} {driver.third.lastName}
                        </option>
                      )}
                    </select>
                  </label>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      open('second');
                      if (driver.second) setEditor({ kind: 'second', index: -1, draft: driver.second });
                    }}
                  >
                    {driver.second ? 'ویرایش راننده دوم' : 'افزودن راننده دوم'}
                  </button>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      open('third');
                      if (driver.third) setEditor({ kind: 'third', index: -1, draft: driver.third });
                    }}
                  >
                    {driver.third ? 'ویرایش شخص ثالث' : 'افزودن شخص ثالث'}
                  </button>
                </div>
                <div className="settlement-recipient-row settlement-account-row">
                  <label className="waybill-field">
                    حساب مقصد
                    <select
                      value={driver.account || ''}
                      onChange={(event) => setDriver({ ...driver, account: event.target.value })}
                    >
                      <option value="">انتخاب حساب</option>
                      {driver.accounts
                        .filter((item) => item.recipient === (driver.recipient || 'first'))
                        .map((item) => (
                          <option key={item.account} value={item.account}>
                            {item.holder} · {digits(item.account)}
                          </option>
                        ))}
                    </select>
                  </label>
                  <button className="btn" type="button" onClick={() => open('account')}>
                    افزودن حساب
                  </button>
                </div>
                {verifiedAccount && <p>صاحب حساب مقصد: {verifiedAccount.holder} · تأیید آزمایشی</p>}
              </div>
            </section>
            {Object.entries(groups).map(
              ([kind, group]) =>
                items[kind].length > 0 && (
                  <section className="settlement-card" key={kind}>
                    <h3>{group.title}</h3>
                    <div className="settlement-table">
                      <table>
                        <thead>
                          <tr>
                            {group.fields.map(([name, label]) => (
                              <th key={name}>{label}</th>
                            ))}
                            <th>اقدام</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items[kind].map((item, index) => (
                            <tr key={index}>
                              {group.fields.map(([name]) => (
                                <td key={name}>
                                  {measures.includes(name) ? quantity(item[name]) : digits(item[name]) || '—'}
                                </td>
                              ))}
                              <td>
                                <button type="button" className="text-btn" onClick={() => open(kind, index)}>
                                  ویرایش
                                </button>
                                <button
                                  type="button"
                                  className="text-btn"
                                  onClick={() =>
                                    setItems({
                                      ...items,
                                      [kind]: items[kind].filter((_, position) => position !== index),
                                    })
                                  }
                                >
                                  حذف
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ),
            )}
            <div className="settlement-card settlement-actions">
              {Object.entries(groups).map(([kind, group]) => (
                <button type="button" className="btn" key={kind} onClick={() => open(kind)}>
                  افزودن {group.title}
                </button>
              ))}
            </div>
            <section className="settlement-card">
              <h3>اطلاعات تخلیه</h3>
              <div className="settlement-inline-form">
                <PersianDateField
                  name="unload"
                  label="تاریخ تخلیه"
                  value={unload.date}
                  onChange={(date) => setUnload({ ...unload, date })}
                />
                <Field
                  name="weight"
                  label="وزن تخلیه (کیلوگرم)"
                  value={unload.weight}
                  change={changeUnloadWeight}
                />
              </div>
            </section>
          </main>
          <aside className="settlement-invoice">
            <header>
              <small>صبابار / تسویه بارنامه</small>
              <h3>پیش‌صورتحساب</h3>
              <small>بارنامه {digits(waybill.number)} · مبالغ به ریال</small>
            </header>
            <dl>
              <div>
                <dt>مبنای محاسبه</dt>
                <dd>
                  {items.contract?.name || 'بدون قرارداد'} · {money(base)}
                </dd>
              </div>
              <div>
                <dt>مبلغ کل بارنامه</dt>
                <dd>{money(gross)}</dd>
              </div>
              {entries.map((item, index) => (
                <div key={index}>
                  <dt>{item.title}</dt>
                  <dd>− {money(item.amount)}</dd>
                </div>
              ))}
              <div>
                <dt>کارمزد پرداخت (آزمایشی)</dt>
                <dd>
                  {fee > 0 ? '− ' : ''}
                  {money(fee)}
                </dd>
              </div>
              <div className="settlement-total">
                <dt>خالص سهم راننده</dt>
                <dd>{money(net)}</dd>
              </div>
            </dl>
          </aside>
        </div>
        <footer className="waybill-view-foot settlement-footer">
          <span>همه اقلام باز با هم به «آماده پرداخت» می‌روند.</span>
          <button
            type="button"
            className="btn primary"
            disabled={!unload.date || !verifiedAccount || !fundingDetails.method || net < 0}
            onClick={() => onSubmit({ ...items, driver, unload, funding, fundingDetails, net })}
          >
            ثبت تسویه
          </button>
        </footer>
      </article>
      {editor && (
        <div
          className="waybill-view-backdrop settlement-subdialog"
          role="presentation"
          onMouseDown={(event) => event.target === event.currentTarget && setEditor(null)}
        >
          <article
            className="waybill-view"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settlement-editor-title"
          >
            <header className="waybill-view-head">
              <h2 id="settlement-editor-title">
                {editor.index < 0 ? 'افزودن' : 'ویرایش'}{' '}
                {groups[editor.kind]?.title ||
                  (editor.kind === 'account' ? 'حساب' : editor.kind === 'third' ? 'شخص ثالث' : 'راننده دوم')}
              </h2>
              <button type="button" className="close" aria-label="بستن فرم" onClick={() => setEditor(null)}>
                ×
              </button>
            </header>
            <form onSubmit={save}>
              <div className="waybill-edit-body">
                <div className="waybill-edit-grid">
                  {editorFields.map(([name, label]) => (
                    <Field
                      key={name}
                      name={name}
                      label={label}
                      required={!['weight', 'note', 'percent'].includes(name)}
                      value={editor.draft[name]}
                      change={(value) => {
                        if (editor.kind === 'account') setInquiry(null);
                        change(name, value);
                      }}
                    />
                  ))}
                </div>
                {editor.kind === 'account' && (
                  <>
                    <label className="waybill-field">
                      سناریوی استعلام آزمایشی
                      <select
                        value={editor.draft.scenario || 'confirmed'}
                        onChange={(event) => {
                          setInquiry(null);
                          change('scenario', event.target.value);
                        }}
                      >
                        <option value="confirmed">تطبیق مالک</option>
                        <option value="mismatch">مغایرت مالک</option>
                        <option value="unavailable">سرویس در دسترس نیست</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const account = numericText(editor.draft.account ?? '').trim();
                        if (!account || !recipientName)
                          return setError('حساب و نام دریافت‌کننده را مشخص کنید.');
                        setError('');
                        setInquiry({
                          account,
                          recipient,
                          holder: recipientName,
                          status: editor.draft.scenario || 'confirmed',
                        });
                      }}
                    >
                      استعلام آزمایشی حساب
                    </button>
                    {inquiry && (
                      <p role="status">
                        {inquiry.status === 'confirmed'
                          ? 'مالک حساب در دمو: ' + inquiry.holder
                          : inquiry.status === 'mismatch'
                            ? 'مالک حساب با دریافت‌کننده مطابقت ندارد.'
                            : 'نتیجه نامشخص است؛ ثبت حساب ممکن نیست.'}
                      </p>
                    )}
                  </>
                )}
                {editor.kind === 'third' &&
                  [
                    ['consent', 'رضایت‌نامه'],
                    ['documents', 'مدارک شخص ثالث'],
                  ].map(([key, label]) => (
                    <label key={key} className="waybill-field">
                      {label}
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        multiple={key === 'documents'}
                        onChange={(event) => {
                          const files = [...event.target.files];
                          if (!files.length) return;
                          if (
                            files.some(
                              (file) =>
                                file.size > 10 * 1024 * 1024 || !/\.(pdf|png|jpe?g)$/i.test(file.name),
                            )
                          ) {
                            event.target.value = '';
                            return setError(
                              'فرمت فایل باید PDF، PNG یا JPEG و حجم آن حداکثر ۱۰ مگابایت باشد.',
                            );
                          }
                          setError('');
                          change(key, key === 'consent' ? files[0] : files);
                        }}
                      />
                      <small>
                        {key === 'consent'
                          ? editor.draft.consent?.name
                          : editor.draft.documents?.map((file) => file.name).join('، ')}
                      </small>
                    </label>
                  ))}
                {error && <p role="alert">{error}</p>}
              </div>
              <footer className="waybill-view-foot">
                <button type="button" className="btn" onClick={() => setEditor(null)}>
                  انصراف
                </button>
                <button type="submit" className="btn primary">
                  ثبت
                </button>
              </footer>
            </form>
          </article>
        </div>
      )}
    </div>
  );
}
