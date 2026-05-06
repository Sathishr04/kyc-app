import React from 'react';
import './Messages.css';

/* ── IDCard component ── */
function IDCard({ data }) {
  if (!data) return null;
  const mask = (s) => s ? s.slice(0, 3) + '•'.repeat(Math.max(0, s.length - 5)) + s.slice(-2) : '—';
  return (
    <div className="id-card">
      <div className="id-card-header">
        <span className="id-flag">{data.flag_emoji}</span>
        <div>
          <div className="id-country">{data.country_name}</div>
          <div className="id-type">{data.id_type}</div>
        </div>
        <div className="id-confidence">
          {Math.round(data.confidence_score * 100)}% confidence
        </div>
      </div>
      <div className="id-fields">
        {[
          ['Full name',      data.full_name],
          ['ID number',      mask(data.id_number)],
          ['Date of birth',  data.date_of_birth || '—'],
          ['Nationality',    data.nationality   || '—'],
          ['KYC provider',   data.kyc_provider],
        ].map(([label, val]) => (
          <div className="id-field" key={label}>
            <span className="id-label">{label}</span>
            <span className="id-value">{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── KYC Result component ── */
function KYCBadge({ result }) {
  if (!result) return null;
  const ok = result.status === 'verified';
  return (
    <div className={`kyc-result ${result.status}`}>
      <div className="kyc-header">
        <span className="kyc-icon">{ok ? '✓' : '✗'}</span>
        <span className="kyc-status">Identity {ok ? 'Verified' : 'Failed'}</span>
        <span className="kyc-ref">{result.reference_id}</span>
      </div>
      {ok && (
        <div className="kyc-fields">
          {result.verified_fields.map(f => (
            <span className="kyc-tag" key={f}>{f}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Application summary ── */
function AppSummary({ data }) {
  if (!data) return null;
  return (
    <div className="app-summary">
      <div className="app-summary-header">
        <span className="app-icon">🎉</span>
        <div>
          <div className="app-title">Application Submitted</div>
          <div className="app-ref">{data.reference_number}</div>
        </div>
        <span className="app-badge">{data.status}</span>
      </div>
      <div className="app-fields">
        {[
          ['Applicant',  data.applicant_name],
          ['Country',    data.country],
          ['Card type',  data.card_type],
          ['Delivery',   data.estimated_delivery],
          ['App ID',     data.application_id],
        ].map(([label, val]) => (
          <div className="id-field" key={label}>
            <span className="id-label">{label}</span>
            <span className="id-value">{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Typing indicator ── */
export function TypingIndicator() {
  return (
    <div className="msg bot typing-msg">
      <div className="avatar">N</div>
      <div className="bubble bot">
        <span className="dot" /><span className="dot" /><span className="dot" />
      </div>
    </div>
  );
}

/* ── Main Message component ── */
export function Message({ msg }) {
  const isBot = msg.role === 'bot';

  const content = () => {
    if (msg.type === 'id_extracted') return <IDCard data={msg.data} />;
    if (msg.type === 'kyc_done')     return <KYCBadge result={msg.data} />;
    if (msg.type === 'application_done') return <AppSummary data={msg.data} />;

    if (!msg.content) return null;

    // bold markdown **text**
    const parts = msg.content.split(/(\*\*[^*]+\*\*)/g);
    return <span>{parts.map((p, i) =>
      p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p
    )}</span>;
  };

  return (
    <div className={`msg ${isBot ? 'bot' : 'user'}`}>
      {isBot && <div className="avatar">N</div>}
      <div className={`bubble ${isBot ? 'bot' : 'user'}`}>
        {content()}
      </div>
    </div>
  );
}
