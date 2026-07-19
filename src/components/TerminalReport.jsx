import React from 'react';
import './TerminalReport.css';

const VERDICT_COLORS = {
  entailment:   { text: '#4ade80', label: 'ENTAILMENT' },
  contradiction:{ text: '#f87171', label: 'CONTRADICTION' },
  neutral:      { text: '#9ca3af', label: 'NEUTRAL' },
};

function getVerdict(claim) {
  return (claim.classification || claim.verdict || 'neutral').toLowerCase();
}

export default function TerminalReport({ report, accuracy }) {
  const claims = report?.claims || [];
  const danger = 100 - accuracy;

  return (
    <div className="terminal-wrap">
      {/* Terminal titlebar */}
      <div className="terminal-bar">
        <div className="terminal-dots">
          <span className="dot dot--red" />
          <span className="dot dot--yellow" />
          <span className="dot dot--green" />
        </div>
        <span className="terminal-title">pythia_audit_report.txt</span>
      </div>

      {/* Terminal body */}
      <div className="terminal-body">
        <p className="term-separator">
          {'================== PYTHIA AUDIT REPORT =================='}
        </p>

        {claims.map((claim, i) => {
          const verdict = getVerdict(claim);
          const cfg = VERDICT_COLORS[verdict] || VERDICT_COLORS.neutral;
          return (
            <div key={i} className="term-fact-block">
              <p className="term-fact">
                <span className="term-fact-num">Fact #{i + 1}: </span>
                <span className="term-subject">({claim.subject || '?'})</span>
                <span className="term-arrow"> -&gt; </span>
                <span className="term-predicate">[{claim.predicate || '?'}]</span>
                <span className="term-arrow"> -&gt; </span>
                <span className="term-object">({claim.object || '?'})</span>
              </p>
              <p className="term-verdict">
                Verdict:{' '}
                <span style={{ color: cfg.text, fontWeight: 700 }}>{cfg.label}</span>
              </p>
              <p className="term-divider">{'--------------------------------------------------'}</p>
            </div>
          );
        })}

        <p className="term-metrics">
          <span className="term-emoji">📊</span>
          {' Factual Accuracy: '}
          <span style={{ color: '#4ade80', fontWeight: 700 }}>{accuracy}%</span>
          {'  |  '}
          <span className="term-emoji">🚨</span>
          {' Hallucination Danger Rate: '}
          <span style={{ color: danger > 30 ? '#f87171' : '#fbbf24', fontWeight: 700 }}>{danger}%</span>
        </p>
      </div>
    </div>
  );
}
