import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ImportPage } from './ImportPage';
import { TransportSettings } from './TransportSettings';
import '../../../transport-redesign/style.css';
import '../../../transport-redesign/workspace.css';
import '../../../transport-redesign/experience.css';
import '../../../transport-redesign/management.css';
import '../../../transport-redesign/case.css';
import '../../../transport-redesign/operations.css';
import '../../../transport-redesign/contracts.css';
import '../../../transport-redesign/organization.css';
import './style.css';

const groups = [
  ['میز کار', ['نمای کلی', 'جستجوی بارنامه', 'بارنامه‌های راهداری']],
  ['بارنامه‌ها', ['در انتظار عملیات', 'آماده پرداخت', 'صف پرداخت', 'معلق', 'بایگانی']],
  ['مدیریت', ['ذی‌نفعان', 'حساب‌ها', 'قراردادها', 'گزارش‌ها', 'نقش‌ها و دسترسی‌ها']],
];
const working = 'در انتظار عملیات';
const workflow = [working, 'آماده پرداخت', 'صف پرداخت'];
const icons = [
  'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  'M3 6h12v12H3z M15 10h4l2 4v4h-6 M6 20h1m10 0h1',
  'M4 4h16v16H4z M8 8h8m-8 4h5',
  'M3 5h18v14H3z M3 9h18m-13 5h3',
  'M4 6h16 M4 12h16 M4 18h10',
  'M9 5v14m6-14v14',
  'M4 8h16v13H4z M3 3h18v5H3z M9 12h6',
  'M3 20v-3a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  'M3 6h18v13H3z M15 11h6v4h-6z',
  'M5 3h10l4 4v14H5z M8 11h8m-8 4h8',
  'M4 20h16 M7 16v-5m5 5V5m5 11V8',
  'M12 3l8 4v5c0 5-8 9-8 9s-8-4-8-9V7z M9 12l2 2 4-4',
];
function App() {
  const [page, setPage] = useState(working);
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('transport-sidebar');
    return saved ? saved === 'collapsed' : window.matchMedia('(max-width: 720px)').matches;
  });
  const [tooltip, setTooltip] = useState(null);
  const showTooltip = (event, name) => {
    if (!collapsed) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setTooltip({ name, top: bounds.top + bounds.height / 2, right: window.innerWidth - bounds.left });
  };
  return (
    <div className="app transport-shell" data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
      <aside className="sidebar" id="transport-sidebar" onScroll={() => setTooltip(null)}>
        <div className="brand">
          <div className="brand-icon">ص</div>
          <div>
            <strong>صبابار</strong>
            <small>سامانه ترنسپورت</small>
          </div>
        </div>
        <div className="workspace">
          <span className="workspace-icon">ص</span>
          <div>
            <strong>صبابار</strong>
            <small>فضای عملیات حمل</small>
          </div>
          <span>⌄</span>
        </div>
        {groups.map(([group, entries], groupIndex) => (
          <React.Fragment key={group}>
            <div className={groupIndex === 1 ? 'nav-group-label' : 'nav-label'}>{group}</div>
            <nav aria-label={group}>
              {entries.map((name, index) => (
                <button
                  key={name}
                  className={`nav ${groupIndex === 1 ? 'subnav' : ''} ${page === name ? 'active' : ''}`}
                  aria-current={page === name ? 'page' : undefined}
                  aria-label={name}
                  onMouseEnter={(event) => showTooltip(event, name)}
                  onMouseLeave={() => setTooltip(null)}
                  onFocus={(event) => showTooltip(event, name)}
                  onBlur={() => setTooltip(null)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') setTooltip(null);
                  }}
                  onClick={() => {
                    setTooltip(null);
                    setPage(name);
                  }}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={icons[[0, 3, 8][groupIndex] + index]} />
                  </svg>
                  <span className="transport-nav-text">{name}</span>
                </button>
              ))}
            </nav>
          </React.Fragment>
        ))}
        <div className="sidebar-bottom">
          <div className="demo-indicator">
            <i /> محیط نمایشی
          </div>
          <div className="profile">
            <span className="avatar">م</span>
            <div>
              <strong>مدیر سامانه</strong>
              <small>کارشناس عملیات</small>
            </div>
          </div>
        </div>
      </aside>
      {collapsed && tooltip && (
        <div
          className="transport-nav-tooltip"
          aria-hidden="true"
          style={{ top: tooltip.top, right: tooltip.right }}
        >
          {tooltip.name}
        </div>
      )}
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            <button
              type="button"
              className="transport-nav-toggle"
              aria-controls="transport-sidebar"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
              onClick={() => {
                localStorage.setItem('transport-sidebar', collapsed ? 'expanded' : 'collapsed');
                setTooltip(null);
                setCollapsed(!collapsed);
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M15 5v14" />
              </svg>
            </button>
            صبابار <span> / </span> <strong>{page}</strong>
          </div>
          <div className="top-actions">
            <span className="demo-tag">داده آزمایشی</span>
            <span className="top-avatar">م</span>
          </div>
        </header>
        <div className="content">
          <div hidden={!workflow.includes(page)}>
            <ImportPage
              paymentPage={page === 'صف پرداخت' ? 'queue' : page === 'آماده پرداخت' ? 'ready' : null}
            />
          </div>
          {page === 'قراردادها' || page === 'ذی‌نفعان' ? (
            <TransportSettings key={page} kind={page === 'قراردادها' ? 'contracts' : 'commission-rules'} />
          ) : (
            !workflow.includes(page) && (
              <section className="page-head">
                <div>
                  <h1>{page}</h1>
                  <p>این بخش هنوز به بک‌اند متصل نشده است.</p>
                </div>
              </section>
            )
          )}
        </div>
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
