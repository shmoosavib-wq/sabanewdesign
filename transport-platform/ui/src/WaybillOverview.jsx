import React from 'react';
import { digits, quantity } from './persianNumbers';

function Card({ kind, title, icon, fields, children }) {
  return (
    <section className={`bill-object-card bill-object-${kind}`}>
      <h3>
        <span className="bill-object-icon" aria-hidden="true">
          {icon}
        </span>
        {title}
      </h3>
      {fields && (
        <dl>
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <bdi>{value ?? '—'}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}

export function WaybillOverview({ waybill, rate }) {
  const bill = waybill;
  const drivers = [[bill.driver, bill.national, bill.mobile, 'راننده اول']];
  if (bill.secondDriver || bill.secondNational)
    drivers.push([bill.secondDriver, bill.secondNational, bill.secondMobile, 'راننده دوم']);
  const plate = bill.plate ? (
    <span className="bill-plate">
      <span className="bill-plate-mark">IR</span>
      <span className="bill-plate-number">{digits(bill.plate)}</span>
      {bill.plateSerial && (
        <span className="bill-plate-region">
          <small>ایران</small>
          {digits(bill.plateSerial)}
        </span>
      )}
    </span>
  ) : null;
  return (
    <div className="bill-object-grid">
      <div className="bill-object-main">
        <Card
          kind="truck"
          title="اطلاعات وسیله نقلیه"
          icon="▰"
          fields={[
            ['مبدأ', bill.origin],
            ['مقصد', bill.destination],
            ['پلاک ناوگان', plate],
          ]}
        />
        <Card
          kind="cargo"
          title="اطلاعات عمومی"
          icon="◇"
          fields={[
            ['کالا', bill.goods],
            ['وزن', bill.weightKg == null ? null : quantity(bill.weightKg) + ' کیلوگرم'],
            ['تاریخ آپلود بارنامه', digits(bill.uploadedOn) || null],
            ['نرخ (بر حسب کیلوگرم)', rate == null ? null : quantity(Math.round(rate)) + ' ریال'],
          ]}
        />
        <Card kind="drivers" title="اطلاعات رانندگان" icon="♙">
          <div className="bill-driver-scroll">
            <table aria-label="اطلاعات رانندگان">
              <thead>
                <tr>
                  {['نام راننده', 'کد ملی', 'موبایل', 'نقش'].map((label) => (
                    <th scope="col" key={label}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {drivers.map((driver) => (
                  <tr key={driver[3]}>
                    {driver.map((value, index) => (
                      <td key={index}>
                        <bdi>{digits(value) || '—'}</bdi>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <div className="bill-object-context">
        <Card
          kind="document"
          title="اطلاعات بارنامه"
          icon="▤"
          fields={[
            ['شماره بارنامه', digits(bill.number)],
            ['سریال بارنامه', digits(bill.serial) || null],
            ['تاریخ صدور', digits(bill.issuedOn) || null],
            [
              'وضعیت',
              <span key="status" className="bill-object-status">
                {bill.stage === 'ready' ? 'آماده پرداخت' : 'در انتظار عملیات'}
              </span>,
            ],
          ]}
        />
        <Card
          kind="building"
          title="اطرافیان و ذینفعان"
          icon="▦"
          fields={[
            ['صاحب کالا', bill.owner],
            ['باربری', bill.carrier],
          ]}
        />
      </div>
    </div>
  );
}
