import React, { useEffect, useRef, useState } from 'react';
import './MetricsPanel.css';

function AnimatedNumber({ target, suffix = '' }) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const start = 0;
    const duration = 1200;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(start + (target - start) * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target]);

  return <>{current}{suffix}</>;
}

export default function MetricsPanel({ report }) {
  const claims = report?.claims || [];
  const accuracyScore = report?.metrics?.accuracy_score ?? 0;
  const accuracy = Math.round(accuracyScore * 100);
  const danger = 100 - accuracy;

  const entailments   = claims.filter(c => (c.classification||'').toLowerCase() === 'entailment').length;
  const contradictions= claims.filter(c => (c.classification||'').toLowerCase() === 'contradiction').length;
  const neutrals      = claims.filter(c => (c.classification||'').toLowerCase() === 'neutral').length;
  const total         = claims.length;

  // SVG ring math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const [strokeDash, setStrokeDash] = useState(circumference);

  useEffect(() => {
    // Animate after mount
    const t = setTimeout(() => {
      setStrokeDash(circumference - (accuracy / 100) * circumference);
    }, 100);
    return () => clearTimeout(t);
  }, [accuracy, circumference]);

  const ringColor = accuracy >= 80 ? '#4ade80' : accuracy >= 50 ? '#fbbf24' : '#f87171';

  return (
    <section className="metrics-panel" aria-label="Audit results">
      {/* Header */}
      <div className="metrics-header">
        <div className="metrics-title-row">
          <div className="metrics-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="url(#metGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="metGrad" x1="2" y1="12" x2="22" y2="12">
                  <stop stopColor="#a78bfa"/><stop offset="1" stopColor="#22d3ee"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2 className="metrics-title">Pythia Audit Report</h2>
          <div className="metrics-badge">
            <span className="badge-dot" />
            {total} Claims Analyzed
          </div>
        </div>
        <div className="divider" />
      </div>

      {/* Main row: ring + breakdown */}
      <div className="metrics-main">
        {/* Accuracy Ring */}
        <div className="ring-wrap">
          <svg className="ring-svg" width="140" height="140" viewBox="0 0 140 140">
            {/* Track */}
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="10"
            />
            {/* Progress */}
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDash}
              transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.5s ease' }}
              filter="url(#ringGlow)"
            />
            <defs>
              <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
          </svg>

          <div className="ring-center">
            <div className="ring-score" style={{ color: ringColor }}>
              <AnimatedNumber target={accuracy} suffix="%" />
            </div>
            <div className="ring-label">Accuracy</div>
          </div>
        </div>

        {/* Score Cards */}
        <div className="score-cards">
          <div className="score-card score-card--green">
            <div className="sc-icon">✅</div>
            <div className="sc-data">
              <div className="sc-value"><AnimatedNumber target={entailments} /></div>
              <div className="sc-label">Entailments</div>
            </div>
            <div className="sc-bar">
              <div className="sc-bar-fill sc-bar-fill--green" style={{ width: total ? `${(entailments/total)*100}%` : '0%' }} />
            </div>
          </div>

          <div className="score-card score-card--red">
            <div className="sc-icon">❌</div>
            <div className="sc-data">
              <div className="sc-value"><AnimatedNumber target={contradictions} /></div>
              <div className="sc-label">Contradictions</div>
            </div>
            <div className="sc-bar">
              <div className="sc-bar-fill sc-bar-fill--red" style={{ width: total ? `${(contradictions/total)*100}%` : '0%' }} />
            </div>
          </div>

          <div className="score-card score-card--gray">
            <div className="sc-icon">⚪</div>
            <div className="sc-data">
              <div className="sc-value"><AnimatedNumber target={neutrals} /></div>
              <div className="sc-label">Neutral</div>
            </div>
            <div className="sc-bar">
              <div className="sc-bar-fill sc-bar-fill--gray" style={{ width: total ? `${(neutrals/total)*100}%` : '0%' }} />
            </div>
          </div>

          {/* Danger Rate */}
          <div className={`danger-card ${danger > 30 ? 'danger-card--high' : ''}`}>
            <div className="danger-icon">🚨</div>
            <div>
              <div className="danger-rate"><AnimatedNumber target={danger} suffix="%" /></div>
              <div className="danger-label">Hallucination Danger Rate</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
