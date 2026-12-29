import React, { useState } from 'react';
import { DataTable } from './DataTable';
import { WaybillModal } from './WaybillModal';
import { SettlementFunding, describeFunding } from './SettlementFunding';
import { digits, quantity } from './persianNumbers';
import { approvePayment, canReturn, paymentItems } from './readyPaymentModel.mjs';

export function ReadyPayment({ page, rows, updateRows, recordActivity }) {
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState('');
  const [company, setCompany] = useState('');
  const [dialog, setDialog] = useState(null);
  const [view, setView] = useState(null);
  const [notice, setNotice] = useState('');
  const queue = page === 'queue';
  const ready = rows.flatMap(paymentItems).filter((item) => item.status === (queue ? 'queue' : 'ready'));
  const visible = ready.filter(
    (item) =>
      (!company || item.funding?.payer === company) &&
      digits(`${item.row.number} ${item.recipient || ''} ${item.row.carrier || ''}`).includes(
        digits(query.trim()),
      ),
  );
  const groups = [...new Set(visible.map((item) => item.row))].map((row) => ({
    ...row,
    items: visible.filter((item) => item.row === row),
  }));
  const picked = visible.filter((item) => selected.includes(item.id));
  const toggle = (items, checked) =>
    setSelected((current) =>
      checked
        ? [...new Set([...current, ...items.map((item) => item.id)])]
        : current.filter((id) => !items.some((item) => item.id === id)),
    );
  const open = (kind, items) => {
    setNotice('');
    setDialog({ kind, items, funding: items[0]?.funding });
  };
  const money = (amount) => `${quantity(amount)} ریال`;
  const billNumber = (row) => digits(row.waybillNumber || row.number || '—');
  const companies = [
    ...new Map(ready.map((item) => [item.funding?.payer, item.fundingDetails?.payer])).entries(),
  ].filter(([id]) => id);
  const sameCompany = (items) => new Set(items.map((item) => item.funding?.payer)).size === 1;
  function confirm() {
    const ids = dialog.items.map((item) => item.id);
    const current = rows
      .flatMap(paymentItems)
      .filter((item) => ids.includes(item.id) && item.status === 'ready');
    const affected = [...new Set(current.map((item) => item.row))];
    let message;
    if (!current.length || current.length !== ids.length) message = 'وضعیت اقلام تغییر کرده است.';
    else if (dialog.kind === 'approve' && !approvePayment(rows, ids))
      message = 'شرکت، روش پرداخت یا حساب مقصد اقلام را بررسی کنید.';
    else if (dialog.kind === 'return' && affected.some((row) => !canReturn(row)))
      message = 'تا تعیین تکلیف پرداخت در صف یا نامشخص، بارنامه قابل بازگشت نیست.';
    else if (
      dialog.kind === 'funding' &&
      (!sameCompany(current) ||
        dialog.funding?.payer !== current[0].funding?.payer ||
        !describeFunding(dialog.funding).method ||
        current.some((item) => describeFunding(dialog.funding).fee !== item.fundingDetails?.fee))
    )
      message = 'تغییر تعرفه یا شرکت از این مرحله مجاز نیست؛ پرونده را برای اصلاح برگردانید.';
    if (message) {
      setNotice(message);
      return;
    }
    const action = {
      approve: 'تأیید پرداخت آزمایشی',
      return: 'بازگشت به در انتظار عملیات',
      funding: 'تغییر مبدأ و روش پرداخت',
    }[dialog.kind];
    updateRows((previous) =>
      previous.map((row) => {
        if (!affected.some((entry) => entry.id === row.id)) return row;
        if (dialog.kind === 'return')
          return { ...row, stage: 'working', activity: recordActivity(row, action) };
        const changes = { ...row.paymentItems };
        current
          .filter((item) => item.row.id === row.id)
          .forEach((item) => {
            const index = item.id.split(':').at(-1);
            changes[index] = {
              ...changes[index],
              ...(dialog.kind === 'approve'
                ? { status: 'queue' }
                : { funding: dialog.funding, fundingDetails: describeFunding(dialog.funding) }),
            };
          });
        return {
          ...row,
          paymentItems: changes,
          stage: changes[0]?.status === 'queue' ? 'queue' : row.stage,
          activity: recordActivity(row, action),
        };
      }),
    );
    setSelected([]);
    setDialog(null);
    setNotice(action + ' ثبت شد.');
  }
  const columns = queue
    ? [
        {
          id: 'number',
          label: 'شماره بارنامه',
          render: (item) => (
            <button className="text-btn" onClick={() => setView(item.row)}>
              {billNumber(item.row)}
            </button>
          ),
        },
        { id: 'item', label: 'عنوان قلم', render: (item) => item.title },
        { id: 'recipient', label: 'دریافت‌کننده', render: (item) => item.recipient },
        { id: 'amount', label: 'مبلغ', render: (item) => money(item.amount) },
        { id: 'status', label: 'وضعیت', render: () => 'در صف آزمایشی' },
      ]
    : [
        {
          id: 'select',
          label: 'انتخاب',
          render: (row) => (
            <input
              type="checkbox"
              aria-label={`انتخاب بارنامه ${billNumber(row)}`}
              checked={row.items.every((item) => selected.includes(item.id))}
              onChange={(event) => toggle(row.items, event.target.checked)}
            />
          ),
        },
        { id: 'number', label: 'شماره بارنامه', render: billNumber },
        { id: 'company', label: 'شرکت پرداخت‌کننده', render: (row) => row.items[0].fundingDetails?.payer },
        {
          id: 'amount',
          label: 'مبلغ آماده',
          render: (row) => money(row.items.reduce((total, item) => total + item.amount, 0)),
        },
        {
          id: 'items',
          label: 'اقلام پرداخت',
          render: (row) => (
            <details>
              <summary>
                {quantity(row.items.length)} آماده ·{' '}
                {quantity(paymentItems(row).filter((item) => item.status === 'queue').length)} در صف
              </summary>
              {row.items.map((item) => (
                <label className="ready-payment-item" key={item.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(item.id)}
                    onChange={(event) => toggle([item], event.target.checked)}
                  />
                  {item.title} · {money(item.amount)}
                </label>
              ))}
            </details>
          ),
        },
        {
          id: 'action',
          label: 'اقدام',
          render: (row) => (
            <details>
              <summary aria-label="اقدام‌های بارنامه">•••</summary>
              <button className="text-btn" onClick={() => setView(row)}>
                مشاهده بارنامه
              </button>
              <button className="text-btn" onClick={() => open('approve', row.items)}>
                تأیید پرداخت
              </button>
            </details>
          ),
        },
      ];
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{queue ? 'صف پرداخت' : 'آماده پرداخت'}</h1>
          <p>
            {queue
              ? 'اقلام تأییدشده در صف آزمایشی؛ بدون ارسال بانکی'
              : 'انتخاب و تأیید اقلام تسویه‌شده برای یک شرکت در هر نوبت'}
          </p>
        </div>
      </div>
      <section className="panel">
        <div className="toolbar ready-payment-toolbar">
          <input
            aria-label="جست‌وجوی بارنامه"
            placeholder="شماره بارنامه، دریافت‌کننده یا باربری"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected([]);
            }}
          />
          <select
            aria-label="شرکت پرداخت‌کننده"
            value={company}
            onChange={(event) => {
              setCompany(event.target.value);
              setSelected([]);
            }}
          >
            <option value="">همه شرکت‌ها</option>
            {companies.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          {!queue && (
            <>
              <button
                className="btn"
                disabled={!visible.length}
                onClick={() => toggle(visible, !visible.every((item) => selected.includes(item.id)))}
              >
                {visible.length && visible.every((item) => selected.includes(item.id))
                  ? 'لغو انتخاب نتایج'
                  : 'انتخاب همه نتایج'}
              </button>
              <button
                className="btn primary"
                disabled={!picked.length}
                onClick={() => open('approve', picked)}
              >
                تأیید پرداخت
              </button>
              <button
                className="btn"
                title="تغییر مبدأ و روش پرداخت"
                aria-label="تغییر مبدأ و روش پرداخت"
                disabled={!picked.length}
                onClick={() => open('funding', picked)}
              >
                ⇄
              </button>
              <button
                className="btn"
                title="بازگشت به عملیات"
                aria-label="بازگشت به عملیات"
                disabled={!picked.length}
                onClick={() => open('return', picked)}
              >
                ↩
              </button>
            </>
          )}
        </div>
        {!dialog && notice && (
          <p role="status" className="ready-payment-notice">
            {notice}
          </p>
        )}
        <DataTable
          rows={queue ? visible : groups}
          columns={columns.map(({ id, ...column }) => ({ ...column, key: id }))}
          rowKey={(row) => row.id}
          preferenceKey={`transport-${page}-columns`}
          label={queue ? 'اقلام صف پرداخت' : 'بارنامه‌های آماده پرداخت'}
          resetPageKey={`${query}|${company}`}
          empty={queue ? 'قلمی در صف آزمایشی نیست.' : 'بارنامه‌ای با قلم آماده پرداخت پیدا نشد.'}
        />
      </section>
      {view && (
        <WaybillModal
          waybill={view}
          mode="history"
          activity={view.activity || []}
          onClose={() => setView(null)}
        />
      )}
      {dialog && (
        <div className="waybill-view-backdrop">
          <dialog
            open
            className="ready-payment-dialog"
            aria-modal="true"
            aria-labelledby="ready-payment-title"
            onKeyDown={(event) => {
              if (event.key === 'Escape') setDialog(null);
            }}
          >
            <h2 id="ready-payment-title">
              {
                { approve: 'تأیید پرداخت', funding: 'تغییر مبدأ و روش پرداخت', return: 'بازگشت به عملیات' }[
                  dialog.kind
                ]
              }
            </h2>
            <p>
              {quantity(new Set(dialog.items.map((item) => item.row.id)).size)} بارنامه ·{' '}
              {quantity(dialog.items.length)} قلم انتخابی ·{' '}
              {money(dialog.items.reduce((total, item) => total + item.amount, 0))}
            </p>
            {dialog.kind === 'return' && (
              <p>کل بارنامه و اقلام باز آن برمی‌گردند. پرداخت قطعی و سوابق آن حفظ می‌شوند.</p>
            )}
            {dialog.kind === 'approve' && (
              <p>این تأیید اقلام را به صف آزمایشی می‌فرستد و انتقال بانکی انجام نمی‌دهد.</p>
            )}
            {dialog.kind === 'funding' && dialog.funding && (
              <div className="settlement-inline-form">
                <SettlementFunding
                  lockPayer
                  value={dialog.funding}
                  onChange={(funding) => setDialog({ ...dialog, funding })}
                />
              </div>
            )}
            <ul>
              {dialog.items.map((item) => (
                <li key={item.id}>
                  {billNumber(item.row)} · {item.title} · {item.recipient || '—'} · {money(item.amount)} ·{' '}
                  {item.fundingDetails?.account || '—'} ·{' '}
                  {item.account ? digits(item.account) : 'مقصد ثبت نشده'} ·{' '}
                  {item.fundingDetails?.method || '—'}
                </li>
              ))}
            </ul>
            {notice && <p role="alert">{notice}</p>}
            <div className="settlement-actions">
              <button className="btn primary" onClick={confirm}>
                {dialog.kind === 'approve' ? 'تأیید پرداخت' : 'ثبت'}
              </button>
              <button className="btn" onClick={() => setDialog(null)}>
                انصراف
              </button>
            </div>
          </dialog>
        </div>
      )}
    </>
  );
}
