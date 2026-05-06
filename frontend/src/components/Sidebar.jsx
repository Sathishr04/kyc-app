import React from 'react';
import { STEPS } from '../hooks/useChat';
import './Sidebar.css';

const FLOW = [
  { key: STEPS.WELCOME,  label: 'Welcome',      icon: '👋' },
  { key: STEPS.UPLOAD,   label: 'Upload ID',    icon: '🪪' },
  { key: STEPS.ANALYZING,label: 'AI Analyze',   icon: '🔍' },
  { key: STEPS.KYC,      label: 'KYC Verify',   icon: '✅' },
  { key: STEPS.CARD_SEL, label: 'Choose Card',  icon: '💳' },
  { key: STEPS.REVIEW,   label: 'Review',       icon: '📋' },
  { key: STEPS.DONE,     label: 'Complete',     icon: '🎉' },
];

const ORDER = FLOW.map(f => f.key);

export function Sidebar({ step }) {
  const currentIdx = ORDER.indexOf(step);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">N</div>
        <div>
          <div className="brand-name">NovaBanc</div>
          <div className="brand-sub">Card Application</div>
        </div>
      </div>

      <nav className="sidebar-steps">
        <p className="steps-label">Progress</p>
        {FLOW.map(({ key, label, icon }, idx) => {
          const done   = idx < currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={key} className={`step ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
              <div className="step-indicator">
                {done ? '✓' : icon}
              </div>
              <span className="step-label">{label}</span>
              {idx < FLOW.length - 1 && <div className={`step-line ${done ? 'done' : ''}`} />}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="security-badge">🔒 256-bit encrypted</div>
        <div className="security-badge">🌍 190+ countries</div>
        <div className="security-badge">⚡ AI-powered KYC</div>
      </div>
    </aside>
  );
}
