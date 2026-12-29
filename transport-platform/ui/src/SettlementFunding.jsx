import React from 'react';
import { quantity } from './persianNumbers';

const payers = [
  {
    id: 'saba',
    name: 'شرکت صبابار (نمونه)',
    accounts: [
      { id: 'operations', name: 'حساب عملیاتی · ۱۰۰۱', methods: ['internal', 'paya'] },
      { id: 'reserve', name: 'حساب دوم · ۱۰۰۲', methods: ['paya'] },
    ],
  },
  {
    id: 'test',
    name: 'شرکت پرداخت‌کننده دوم (نمونه)',
    accounts: [{ id: 'test-operations', name: 'حساب عملیاتی · ۲۰۰۱', methods: ['paya'] }],
  },
];
const methods = {
  internal: { name: 'حساب به حساب', fee: 0 },
  paya: { name: 'پایا', fee: 50000 },
};

export function defaultFunding(payer = payers[0]) {
  const account = payer.accounts[0];
  return { payer: payer.id, account: account.id, method: account.methods[0] };
}

export function describeFunding(value) {
  const payer = payers.find((entry) => entry.id === value.payer);
  const account = payer?.accounts.find((entry) => entry.id === value.account);
  const method = account?.methods.includes(value.method) ? methods[value.method] : null;
  return { payer: payer?.name, account: account?.name, method: method?.name, fee: method?.fee };
}

export function SettlementFunding({ value, onChange, lockPayer = false }) {
  const payer = payers.find((entry) => entry.id === value.payer);
  const account = payer?.accounts.find((entry) => entry.id === value.account);
  const details = describeFunding(value);
  return (
    <>
      <label className="waybill-field">
        شرکت پرداخت‌کننده
        <select
          value={value.payer}
          disabled={lockPayer}
          onChange={(event) =>
            onChange(defaultFunding(payers.find((entry) => entry.id === event.target.value)))
          }
        >
          {payers.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name}
            </option>
          ))}
        </select>
      </label>
      <label className="waybill-field">
        حساب مبدأ
        <select
          value={value.account}
          onChange={(event) => {
            const next = payer.accounts.find((entry) => entry.id === event.target.value);
            onChange({
              ...value,
              account: next.id,
              method: next.methods.includes(value.method) ? value.method : next.methods[0],
            });
          }}
        >
          {payer?.accounts.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name}
            </option>
          ))}
        </select>
      </label>
      <label className="waybill-field">
        روش پرداخت
        <select value={value.method} onChange={(event) => onChange({ ...value, method: event.target.value })}>
          {account?.methods.map((key) => (
            <option key={key} value={key}>
              {methods[key].name}
            </option>
          ))}
        </select>
      </label>
      <div className="waybill-field">
        <span>کارمزد آزمایشی</span>
        <strong>{quantity(details.fee)} ریال</strong>
      </div>
    </>
  );
}
