import React from 'react';
import './Header.css';

export default function Header() {
  return (
    <header className="header">
      {/* Ambient glow orbs */}
      <div className="glow-orb glow-orb--purple" />
      <div className="glow-orb glow-orb--cyan" />

      <div className="header__inner">
        <div className="header__logo-wrap">
          <div className="logo-ring">
            <div className="logo-orbit" />
            <div className="logo-core">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="12" fill="url(#logoGrad)" opacity="0.2"/>
                <path d="M16 4C16 4 10 10 10 16C10 22 16 28 16 28C16 28 22 22 22 16C22 10 16 4 16 4Z" fill="url(#logoGrad)" opacity="0.7"/>
                <path d="M4 16C4 16 10 10 16 10C22 10 28 16 28 16C28 16 22 22 16 22C10 22 4 16 4 16Z" fill="url(#logoGrad2)" opacity="0.7"/>
                <circle cx="16" cy="16" r="3" fill="white"/>
                <defs>
                  <linearGradient id="logoGrad" x1="16" y1="4" x2="16" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a78bfa"/>
                    <stop offset="1" stopColor="#06b6d4"/>
                  </linearGradient>
                  <linearGradient id="logoGrad2" x1="4" y1="16" x2="28" y2="16" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#7c3aed"/>
                    <stop offset="1" stopColor="#22d3ee"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
          <div className="header__text">
            <h1 className="header__title">
              <span className="gradient-text">Pythia</span>
            </h1>
            <p className="header__subtitle">AI Hallucination Audit Engine</p>
          </div>
        </div>

        <div className="header__badge">
          <span className="badge-dot" />
          RAG Fact Verifier
        </div>
      </div>

      <div className="header__tagline">
        <p>Paste a <span className="highlight-purple">source URL</span> and an <span className="highlight-cyan">AI-generated response</span> — Pythia breaks every claim into verifiable facts.</p>
      </div>

      <div className="header__stats">
        <div className="stat-chip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#4ade80" strokeWidth="2"/><path d="M9 12l2 2 4-4" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Entailment
        </div>
        <div className="stat-chip stat-chip--red">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#f87171" strokeWidth="2"/><path d="M15 9l-6 6M9 9l6 6" stroke="#f87171" strokeWidth="2" strokeLinecap="round"/></svg>
          Contradiction
        </div>
        <div className="stat-chip stat-chip--gray">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#9ca3af" strokeWidth="2"/><path d="M12 8v4M12 16h.01" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round"/></svg>
          Neutral
        </div>
      </div>
    </header>
  );
}
