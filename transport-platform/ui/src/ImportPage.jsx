import React, { useEffect, useRef, useState } from 'react';
import { number, Preview, WorkingList } from './ImportTables';

const api = '/demo/transport/import/';
const fields = [
  ['carrierId', 'شرکت باربری'],
  ['cargoOwnerId', 'صاحب کالا'],
  ['originId', 'مبدأ'],
  ['destinationId', 'مقصد'],
];

const errorReport = (token) => api + 'errors/' + token;

async function request(path, options) {
  const response = await fetch(api + path, options);
  const result = await response.json().catch(() => null);
  if (!response.ok) throw Error(result?.error || 'درخواست انجام نشد.');
  return result;
}

export function ImportPage({ paymentPage }) {
  const [choices, setChoices] = useState({});
  const [scope, setScope] = useState({});
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [result, setResult] = useState(null);
  const [working, setWorking] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  const ready = fields.every(([key]) => scope[key]);
  const errorRows = result?.rows.filter((row) => row.issues.length) ?? [];
  const valid = result ? result.rows.length - errorRows.length : 0;
  function resetFile() {
    setResult(null);
    setFile(null);
    setFileKey((key) => key + 1);
    setError('');
  }
  useEffect(() => {
    Promise.all([request('scope'), request('working')])
      .then(([options, rows]) => {
        setChoices(options);
        setWorking(rows);
      })
      .catch((failure) => setError(failure.message));
  }, []);
  async function run(operation) {
    setBusy(true);
    setError('');
    try {
      await operation();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  function preview(event) {
    event.preventDefault();
    if (!ready || !file || busy) return;
    const body = new FormData();
    Object.entries(scope).forEach(([key, value]) => body.append(key, value));
    body.append('file', file);
    setResult(null);
    run(async () => setResult(await request('preview', { method: 'POST', body })));
  }
  function confirm() {
    if (busy || !result?.token) return;
    run(async () => {
      const recorded = await request('confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: result.token, scope }),
      });
      const count = recorded.rows.filter((row) => row.id).length;
      if (!count) {
        setResult({ ...recorded, token: result.token });
        return;
      }
      setReceipt({ count, token: result.token, errors: recorded.rows.filter((row) => row.issues.length) });
      dialog.current.close();
      setWorking(await request('working'));
    });
  }
  return (
    <>
      <div className="page-head" hidden={Boolean(paymentPage)}>
        <div>
          <h1>در انتظار عملیات</h1>
          <p>فهرست بارنامه‌ها و فیلترهای جستجو</p>
        </div>
        <button
          type="button"
          className="btn primary"
          disabled={busy}
          aria-haspopup="dialog"
          onClick={() => {
            resetFile();
            setReceipt(null);
            dialog.current.showModal();
          }}
        >
          بارگذاری بارنامه
        </button>
      </div>
      {receipt && (
        <div className="notice" role="status">
          {number(receipt.count)} بارنامه ثبت شد.
          {receipt.errors.length > 0 && (
            <>
              {' '}
              {number(receipt.errors.length)} ردیف ثبت نشد.{' '}
              <a className="import-download" href={errorReport(receipt.token)} download>
                دانلود اکسل خطاها
              </a>
            </>
          )}
        </div>
      )}
      {error && !dialog.current?.open && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      <WorkingList rows={working} paymentPage={paymentPage} />
      <dialog
        ref={dialog}
        className="modal import-dialog"
        aria-labelledby="import-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <div className="modal-head">
          <h2 id="import-title">بارگذاری بارنامه</h2>
          <button
            type="button"
            className="close"
            disabled={busy}
            aria-label="بستن"
            onClick={() => dialog.current.close()}
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          {error && (
            <p role="alert" className="error-row notice">
              {error}
            </p>
          )}
          <form id="excel-import" onSubmit={preview} aria-busy={busy} hidden={Boolean(result)}>
            <div className="filter-grid">
              {fields.map(([key, label]) => (
                <label key={key}>
                  {label}
                  <select
                    required
                    disabled={busy}
                    value={scope[key] || ''}
                    onChange={(event) => {
                      setScope({ ...scope, [key]: event.target.value });
                      setFile(null);
                      setFileKey(fileKey + 1);
                      setResult(null);
                      setError('');
                    }}
                  >
                    <option value="">انتخاب کنید</option>
                    {choices[key] && <option value={choices[key].id}>{choices[key].name}</option>}
                  </select>
                </label>
              ))}
            </div>
            <div className="contract-upload-file">
              <label>
                اکسل بارنامه‌ها
                <input
                  key={fileKey}
                  type="file"
                  required
                  accept=".xls,.xlsx"
                  disabled={!ready || busy}
                  onChange={(event) => {
                    setFile(event.target.files[0] || null);
                    setResult(null);
                    setError('');
                  }}
                />
                <small>{ready ? 'XLS یا XLSX · تا ۵ مگابایت' : 'ابتدا چهار فیلد بالا را انتخاب کنید.'}</small>
              </label>
              <a className="text-btn" href={api + 'template'}>
                دانلود اکسل نمونه
              </a>
            </div>
          </form>
          {result && (
            <Preview
              result={result}
              valid={valid}
              reportUrl={errorRows.length ? errorReport(result.token) : null}
            />
          )}
        </div>
        <div className="modal-foot import-actions">
          {!result && (
            <button
              type="submit"
              form="excel-import"
              className="btn primary"
              disabled={!ready || !file || busy}
            >
              {busy ? 'در حال پردازش…' : 'بررسی فایل'}
            </button>
          )}
          {result && valid > 0 && (
            <button type="button" className="btn primary" disabled={busy} onClick={confirm}>
              {busy ? 'در حال ثبت…' : 'ثبت'}
            </button>
          )}
          {errorRows.length > 0 && (
            <button type="button" className="btn" disabled={busy} onClick={resetFile}>
              بارگذاری مجدد
            </button>
          )}
          <button type="button" className="btn" disabled={busy} onClick={() => dialog.current.close()}>
            بستن
          </button>
        </div>
      </dialog>
    </>
  );
}
