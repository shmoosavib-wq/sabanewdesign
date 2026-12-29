import assert from 'node:assert/strict';
import test from 'node:test';
import { approvePayment, canReturn, paymentItems } from '../src/readyPaymentModel.mjs';

function bill(id, payer = 'saba') {
  return {
    id,
    stage: 'ready',
    settlement: {
      driver: { account: 'demo-driver', accounts: [] },
      funding: { payer },
      fundingDetails: { method: 'demo' },
      net: 900,
      commissions: [{ title: 'کمیسیون', amount: 100, account: 'demo-commission' }],
      deductions: [{ amount: 10 }],
      smallPayments: [],
    },
  };
}

test('selects independent items and excludes deductions', () => {
  const row = bill('first');
  assert.equal(paymentItems(row).length, 2);
  assert.deepEqual(
    approvePayment([row], ['first:1']).map((item) => item.amount),
    [100],
  );
});

test('rejects cross-company, repeated, and already queued selections', () => {
  const first = bill('first');
  const second = bill('second', 'other');
  assert.equal(approvePayment([first, second], ['first:0', 'second:0']), null);
  assert.equal(approvePayment([first], ['first:0', 'first:0']), null);
  first.paymentItems = { 1: { status: 'queue' } };
  assert.equal(approvePayment([first], ['first:1']), null);
  assert.equal(canReturn(first), false);
});

test('blocks return after the driver share is final or an item is unresolved', () => {
  const row = bill('first');
  assert.equal(canReturn(row), true);
  row.paymentItems = { 0: { status: 'paid' } };
  assert.equal(canReturn(row), false);
  row.paymentItems = { 1: { status: 'unknown' } };
  assert.equal(canReturn(row), false);
});
