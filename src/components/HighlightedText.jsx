import React, { useMemo } from 'react';
import './HighlightedText.css';

const VERDICT_STYLE = {
  entailment:    { bg: 'rgba(74, 222, 128, 0.18)',  border: 'rgba(74, 222, 128, 0.45)',  color: '#4ade80',  label: 'ENTAILMENT' },
  contradiction: { bg: 'rgba(248, 113, 113, 0.18)', border: 'rgba(248, 113, 113, 0.45)', color: '#f87171',  label: 'CONTRADICTION' },
  neutral:       { bg: 'rgba(156, 163, 175, 0.14)', border: 'rgba(156, 163, 175, 0.35)', color: '#9ca3af',  label: 'NEUTRAL' },
};

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSegments(text, claims) {
  // Collect highlight ranges: {start, end, verdict}
  const ranges = [];

  for (const claim of claims) {
    const verdict = (claim.classification || claim.verdict || 'neutral').toLowerCase();
    // Highlight subject and object phrases
    const terms = [claim.subject, claim.object].filter(t => t && t.trim().length > 2 && t !== '—');

    for (const term of terms) {
      try {
        const re = new RegExp(escapeRegex(term.trim()), 'gi');
        let m;
        while ((m = re.exec(text)) !== null) {
          ranges.push({ start: m.index, end: m.index + m[0].length, verdict });
        }
      } catch (_) {/* skip bad regex */}
    }
  }

  // Sort by start, resolve overlaps (first claim wins)
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start >= cursor) {
      merged.push(r);
      cursor = r.end;
    }
  }

  // Build segment list
  const segments = [];
  let pos = 0;
  for (const r of merged) {
    if (r.start > pos) segments.push({ text: text.slice(pos, r.start), verdict: null });
    segments.push({ text: text.slice(r.start, r.end), verdict: r.verdict });
    pos = r.end;
  }
  if (pos < text.length) segments.push({ text: text.slice(pos), verdict: null });

  return segments;
}

export default function HighlightedText({ aiResponse, claims }) {
  const segments = useMemo(() => buildSegments(aiResponse, claims), [aiResponse, claims]);

  const highlighted = segments.filter(s => s.verdict).length;

  return (
    <div className="hl-wrap">
      {/* Header */}
      <div className="hl-header">
        <div className="hl-title-row">
          <span className="hl-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="url(#hlGrad)" strokeWidth="2" strokeLinecap="round"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="url(#hlGrad)" strokeWidth="2" strokeLinecap="round"/>
              <defs>
                <linearGradient id="hlGrad" x1="2" y1="2" x2="22" y2="22">
                  <stop stopColor="#a78bfa"/><stop offset="1" stopColor="#22d3ee"/>
                </linearGradient>
              </defs>
            </svg>
          </span>
          <h3 className="hl-title">AI Response — Fact Highlighting</h3>
          <span className="hl-badge">{highlighted} phrases tagged</span>
        </div>

        {/* Legend */}
        <div className="hl-legend">
          {Object.entries(VERDICT_STYLE).map(([k, v]) => (
            <span key={k} className="legend-pill" style={{ background: v.bg, borderColor: v.border, color: v.color }}>
              {k === 'entailment' ? '✅' : k === 'contradiction' ? '❌' : '⚪'} {v.label}
            </span>
          ))}
        </div>
      </div>

      {/* Text body */}
      <div className="hl-text" aria-label="AI response with fact highlights">
        {segments.map((seg, i) => {
          if (!seg.verdict) return <span key={i}>{seg.text}</span>;
          const style = VERDICT_STYLE[seg.verdict] || VERDICT_STYLE.neutral;
          return (
            <mark
              key={i}
              className="hl-mark"
              style={{
                background: style.bg,
                boxShadow: `0 0 0 1px ${style.border}`,
                color: style.color,
              }}
              title={style.label}
            >
              {seg.text}
            </mark>
          );
        })}
      </div>
    </div>
  );
}
