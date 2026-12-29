export function paymentItems(row) {
  const settlement = row.settlement;
  if (!settlement || row.stage === 'working') return [];
  const { driver, funding, fundingDetails, net } = settlement;
  return [
    {
      title: 'پرداخت بارنامه',
      amount: net,
      account: driver.account,
      recipient:
        driver.accounts.find(
          (entry) => entry.account === driver.account && entry.recipient === (driver.recipient || 'first'),
        )?.holder || driver.name,
    },
    ...settlement.commissions,
    ...settlement.smallPayments,
  ]
    .map((item, index) => ({
      ...item,
      id: `${row.id}:${index}`,
      row,
      funding,
      fundingDetails,
      status: 'ready',
      ...row.paymentItems?.[index],
    }))
    .filter((item) => item.amount > 0);
}

export function canReturn(row) {
  const items = paymentItems(row);
  return (
    items.some((item) => item.status === 'ready') &&
    !items.some(
      (item) =>
        ['queue', 'unknown'].includes(item.status) || (item.id === `${row.id}:0` && item.status === 'paid'),
    )
  );
}

export function approvePayment(rows, ids) {
  const selected = rows.flatMap(paymentItems).filter((item) => ids.includes(item.id));
  if (
    !selected.length ||
    selected.length !== ids.length ||
    selected.some(
      (item) =>
        item.status !== 'ready' || !item.funding?.payer || !item.fundingDetails?.method || !item.account,
    ) ||
    new Set(selected.map((item) => item.funding.payer)).size !== 1
  )
    return null;
  return selected;
}
