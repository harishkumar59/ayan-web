import React, { useEffect, useState } from 'react';
import './LoadingSpinner.css';

const STEPS = [
  { id: 1, icon: '🌐', label: 'Fetching source URL',        subtext: 'Extracting paragraph content…' },
  { id: 2, icon: '🔬', label: 'Parsing factual triples',     subtext: 'Breaking response into claims…' },
  { id: 3, icon: '⚖️', label: 'Running Pythia audit',        subtext: 'Classifying each claim…' },
  { id: 4, icon: '📊', label: 'Calculating accuracy score',  subtext: 'Building audit report…' },
];

export default function LoadingSpinner({ currentStep = 1 }) {
  const [visibleSteps, setVisibleSteps] = useState([]);

  useEffect(() => {
    setVisibleSteps([]);
    STEPS.forEach((step, i) => {
      setTimeout(() => {
        setVisibleSteps(prev => [...prev, step.id]);
      }, i * 300);
    });
  }, []);

  return (
    <div className="loader-wrap" role="status" aria-label="Audit in progress">
      <div className="loader-center">
        <div className="loader-ring">
          <div className="loader-ring__inner" />
          <div className="loader-ring__pulse" />
          <div className="loader-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="url(#spinGrad)" strokeWidth="2" strokeLinecap="round"/>
              <defs>
                <linearGradient id="spinGrad" x1="2" y1="2" x2="22" y2="22">
                  <stop stopColor="#a78bfa"/>
                  <stop offset="1" stopColor="#22d3ee"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
        <p className="loader-title">Pythia is auditing…</p>
        <p className="loader-subtitle">This may take 10–30 seconds</p>
      </div>

      <div className="loader-steps">
        {STEPS.map((step) => {
          const isVisible  = visibleSteps.includes(step.id);
          const isActive   = step.id === currentStep;
          const isDone     = step.id < currentStep;

          return (
            <div
              key={step.id}
              className={`loader-step ${isVisible ? 'loader-step--visible' : ''} ${isActive ? 'loader-step--active' : ''} ${isDone ? 'loader-step--done' : ''}`}
            >
              <div className="step-indicator">
                {isDone ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17l-5-5" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : isActive ? (
                  <div className="step-dot step-dot--active" />
                ) : (
                  <div className="step-dot" />
                )}
              </div>
              <div className="step-content">
                <span className="step-icon">{step.icon}</span>
                <div className="step-text">
                  <span className="step-label">{step.label}</span>
                  <span className="step-sub">{step.subtext}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
