import React, { useState } from 'react';
import { PersianDateField } from './PersianDateField';
import { FilterMultiSelect } from './FilterMultiSelect';
import { editableQuantity, numericText } from './persianNumbers';

const choices = {
  owner: ['صاحب کالای نمونه', 'تجارت پارس', 'فولاد شرق'],
  carriers: ['باربری نمونه', 'حمل‌ونقل کویر', 'باربری البرز'],
  origin: ['تهران', 'یزد', 'شیراز', 'اصفهان', 'بندرعباس', 'چابهار'],
  destination: ['تهران', 'یزد', 'شیراز', 'اصفهان', 'بندرعباس', 'چابهار'],
};
const contractFields = [
  ['name', 'عنوان قرارداد'],
  ['owner', 'صاحب کالا'],
  ['carriers', 'باربری‌ها'],
  ['origin', 'مبدأها'],
  ['destination', 'مقصدها'],
  ['goods', 'کالا'],
  ['start', 'شروع اعتبار'],
  ['end', 'پایان اعتبار'],
  ['rate', 'نرخ هر کیلو (ریال)'],
  ['min', 'حداقل وزن'],
  ['max', 'حداکثر وزن'],
  ['shortage', 'کسری مجاز (کیلوگرم)'],
  ['penalty', 'جریمه هر کیلو (ریال)'],
];
const ruleFields = [
  ['title', 'عنوان کمیسیون'],
  ['recipient', 'نام دریافت‌کننده'],
  ['account', 'حساب مقصد'],
  ['contract', 'قرارداد'],
  ['owner', 'صاحب کالا'],
  ['carriers', 'باربری‌ها'],
  ['percent', 'درصد کرایه پایه'],
];
const numeric = ['rate', 'min', 'max', 'shortage', 'penalty', 'percent'];
export const readSettings = (key) => JSON.parse(localStorage.getItem('transport-demo-' + key) || '[]');

export function TransportSettings({ kind }) {
  const isContract = kind === 'contracts';
  const [rows, setRows] = useState(() => readSettings(kind));
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [openField, setOpenField] = useState(null);
  const fields = isContract ? contractFields : ruleFields;
  const title = isContract ? 'قراردادها' : 'ذی‌نفعان و قواعد کمیسیون';
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const persist = (next) => {
    localStorage.setItem('transport-demo-' + kind, JSON.stringify(next));
    setRows(next);
  };
  const submit = (event) => {
    event.preventDefault();
    if (
      isContract &&
      (!draft.carriers?.length ||
        (draft.start && draft.end && draft.start > draft.end) ||
        (draft.min && draft.max && Number(draft.min) > Number(draft.max)))
    ) {
      setError('باربری و ترتیب تاریخ‌ها یا بازهٔ وزن را بررسی کنید.');
      return;
    }
    if (!isContract && !(Number(draft.percent) > 0 && Number(draft.percent) <= 100)) {
      setError('درصد کمیسیون باید بیشتر از صفر و حداکثر صد باشد.');
      return;
    }
    const record = { ...draft, id: draft.id || String(Date.now()) };
    const remaining = rows.filter((row) => row.id !== record.id);
    persist([
      ...remaining.map((row) =>
        isContract && record.preferred && row.owner === record.owner ? { ...row, preferred: false } : row,
      ),
      record,
    ]);
    setDraft(null);
  };
  return (
    <section>
      <div className="page-head">
        <h1>{title}</h1>
        <button
          className="btn primary"
          onClick={() => {
            setDraft({});
            setError('');
          }}
        >
          {isContract ? 'تعریف قرارداد' : 'افزودن قاعده کمیسیون'}
        </button>
      </div>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>عنوان</th>
              <th>{isContract ? 'صاحب کالا و باربری' : 'دریافت‌کننده و حساب'}</th>
              <th>اقدام</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.name || row.title}
                  {row.preferred && ' · پیش‌فرض'}
                </td>
                <td>
                  {isContract
                    ? [row.owner, ...(row.carriers || [])].join(' · ')
                    : [row.recipient, row.account].join(' · ')}
                </td>
                <td>
                  <button
                    className="text-btn"
                    onClick={() => {
                      setDraft(row);
                      setError('');
                    }}
                  >
                    ویرایش
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="empty">رکوردی ثبت نشده است.</p>}
      </div>
      {draft && (
        <div className="waybill-view-backdrop">
          <article
            className="waybill-view transport-settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(event) => {
              if (!event.target.closest('.multi-filter')) setOpenField(null);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpenField(null);
            }}
          >
            <header className="waybill-view-head">
              <h2>{title}</h2>
              <button className="close" type="button" aria-label="بستن" onClick={() => setDraft(null)}>
                ×
              </button>
            </header>
            <form onSubmit={submit}>
              <div className="waybill-edit-body">
                <div className="waybill-edit-grid">
                  {fields.map(([key, label]) =>
                    key === 'start' || key === 'end' ? (
                      <PersianDateField
                        key={key}
                        name={key}
                        label={label}
                        value={draft[key] || ''}
                        onChange={(value) => update(key, value)}
                      />
                    ) : choices[key] && key !== 'owner' ? (
                      <FilterMultiSelect
                        key={key}
                        name={key}
                        label={label}
                        groupName="transport-settings-options"
                        placeholder="انتخاب کنید"
                        options={choices[key]}
                        value={draft[key] || []}
                        onChange={(value) => update(key, value)}
                        open={openField === key}
                        onOpenChange={(open) => setOpenField(open ? key : null)}
                      />
                    ) : (
                      <label className="waybill-field" key={key}>
                        {label}
                        {key === 'owner' || key === 'contract' ? (
                          <select
                            required={isContract && key === 'owner'}
                            value={draft[key] || ''}
                            onChange={(event) => update(key, event.target.value)}
                          >
                            <option value="">انتخاب کنید</option>
                            {(key === 'owner'
                              ? choices.owner.map((name) => ({ id: name, name }))
                              : readSettings('contracts')
                            ).map(({ id, name }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            required={['name', 'title', 'recipient', 'account', 'percent'].includes(key)}
                            value={numeric.includes(key) ? editableQuantity(draft[key]) : draft[key] || ''}
                            onChange={(event) => {
                              const value = numeric.includes(key)
                                ? numericText(event.target.value)
                                : event.target.value;
                              if (
                                !numeric.includes(key) ||
                                (key === 'percent' ? /^\d*(\.\d*)?$/ : /^\d*$/).test(value)
                              )
                                update(key, value);
                            }}
                          />
                        )}
                      </label>
                    ),
                  )}
                  {isContract && (
                    <label>
                      <input
                        type="checkbox"
                        checked={!!draft.preferred}
                        onChange={(event) => update('preferred', event.target.checked)}
                      />{' '}
                      قرارداد پیش‌فرض صاحب کالا
                    </label>
                  )}
                </div>
                {error && <p role="alert">{error}</p>}
              </div>
              <footer className="waybill-view-foot">
                <button className="btn primary" type="submit">
                  ذخیره
                </button>
              </footer>
            </form>
          </article>
        </div>
      )}
    </section>
  );
}

export function automaticSettlement(waybill) {
  const applicable = readSettings('contracts').filter(
    (contract) =>
      contract.owner === waybill.owner &&
      contract.carriers.includes(waybill.carrier) &&
      (!contract.origin?.length || contract.origin.includes(waybill.origin)) &&
      (!contract.destination?.length || contract.destination.includes(waybill.destination)) &&
      (!contract.goods || contract.goods === waybill.goods) &&
      (!contract.start || contract.start <= waybill.issuedOn) &&
      (!contract.end || contract.end >= waybill.issuedOn),
  );
  const contract = applicable.length === 1 ? applicable[0] : applicable.find((item) => item.preferred);
  const base = Number(waybill.baseRial ?? waybill.freightRial);
  const commissions = readSettings('commission-rules')
    .filter(
      (rule) =>
        (!rule.contract || rule.contract === contract?.id) &&
        (!rule.owner || rule.owner === waybill.owner) &&
        (!rule.carriers?.length || rule.carriers.includes(waybill.carrier)),
    )
    .map((rule) => ({ ...rule, amount: Math.round((base * Number(rule.percent)) / 100) }))
    .filter((rule) => rule.amount > 0);
  return { contract, commissions, deductions: [], smallPayments: [] };
}
