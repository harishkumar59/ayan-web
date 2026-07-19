import React, { useEffect, useRef } from 'react';
import './ClaimCard.css';

const VERDICT_CONFIG = {
  entailment: {
    label: 'ENTAILMENT',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    className: 'card--entailment',
    badgeClass: 'badge--green',
    description: 'Supported by source',
  },
  contradiction: {
    label: 'CONTRADICTION',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    className: 'card--contradiction',
    badgeClass: 'badge--red',
    description: 'Contradicts source ⚠️',
  },
  neutral: {
    label: 'NEUTRAL',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    className: 'card--neutral',
    badgeClass: 'badge--gray',
    description: 'Cannot be verified',
  },
};

export default function ClaimCard({ claim, index }) {
  const cardRef = useRef(null);
  const normalized = (claim.classification || 'neutral').toLowerCase();
  const config = VERDICT_CONFIG[normalized] || VERDICT_CONFIG.neutral;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) el.classList.add('card--visible'); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      className={`claim-card ${config.className}`}
      style={{ '--delay': `${index * 0.07}s` }}
      aria-label={`Fact ${index + 1}: ${config.label}`}
    >
      {/* Top row: number + badge */}
      <div className="card-header">
        <div className="card-number">
          <span className="num-label">Fact</span>
          <span className="num-value">#{String(index + 1).padStart(2, '0')}</span>
        </div>
        <div className={`verdict-badge ${config.badgeClass}`}>
          {config.icon}
          {config.label}
        </div>
        <span className="verdict-desc">{config.description}</span>
      </div>

      {/* Triple: Subject → Predicate → Object */}
      <div className="triple-row">
        <div className="triple-node triple-node--subject">
          <span className="triple-tag">subject</span>
          <span className="triple-value">{claim.subject || '—'}</span>
        </div>

        <div className="triple-arrow">
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
            <path d="M0 6h20M16 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="triple-predicate">{claim.predicate || '→'}</span>
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
            <path d="M0 6h20M16 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <div className="triple-node triple-node--object">
          <span className="triple-tag">object</span>
          <span className="triple-value">{claim.object || '—'}</span>
        </div>
      </div>
    </article>
  );
}
