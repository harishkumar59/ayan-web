import React, { useState, useCallback, useRef } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Header from './components/Header';
import AuditForm from './components/AuditForm';
import LoadingSpinner from './components/LoadingSpinner';
import ClaimCard from './components/ClaimCard';
import MetricsPanel from './components/MetricsPanel';
import TerminalReport from './components/TerminalReport';
import HighlightedText from './components/HighlightedText';
import './App.css';

// ── Configuration ──────────────────────────────────────────────
const OPENROUTER_API_KEY = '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';
const MODEL = 'openrouter/auto';

// ── CORS Proxies (tried in order until one works) ──────────────
const CORS_PROXIES = [
  (u) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
  (u) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`,
  (u) => `https://thingproxy.freeboard.io/fetch/${u}`,
];

// ── Helpers ────────────────────────────────────────────────────
async function scrapeWebsite(url) {
  let lastError = null;

  for (const makeProxy of CORS_PROXIES) {
    try {
      const proxyUrl = makeProxy(url);
      const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const paragraphs = Array.from(doc.querySelectorAll('p'))
        .map(p => p.textContent.trim())
        .filter(t => t.length > 30);

      const text = paragraphs.join(' ').slice(0, 4000);
      if (text.length < 50) throw new Error('Not enough readable text on that page.');
      return text;
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(
    `Could not fetch the URL after trying multiple proxies. ` +
    `Make sure the URL is publicly accessible. (${lastError?.message})`
  );
}

async function runPythiaAudit(context, aiResponse) {
  const auditPrompt = `You are acting as a RAG Hallucination Audit Engine.
Break down the Response into individual factual statements (triples: subject, predicate, object).
Then, evaluate every single triple against the Source Context.

Classify the verdict strictly as:
- ENTAILMENT: Supported by the context.
- CONTRADICTION: Lies or contradicts the context.
- NEUTRAL: Unmentioned or cannot be verified.

Source Context: ${context}
AI Generated Response: ${aiResponse}

Return the output STRICTLY as a valid JSON object matching this structure:
{
  "claims": [
    {"subject": "Topic", "predicate": "action", "object": "value", "classification": "entailment"}
  ],
  "metrics": {"accuracy_score": 1.0}
}`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'Pythia Hallucination Auditor',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: auditPrompt }],
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const rawContent = data?.choices?.[0]?.message?.content;
  if (!rawContent) throw new Error('Empty response from AI model.');

  const parsed = JSON.parse(rawContent);

  // Normalize classification field – some models return "verdict" instead
  if (parsed.claims) {
    parsed.claims = parsed.claims.map(c => ({
      ...c,
      classification: (c.classification || c.verdict || 'neutral').toLowerCase(),
    }));
  }

  return parsed;
}

// ── Verdict helper ─────────────────────────────────────────────
function countBy(claims, verdict) {
  return claims.filter(c => (c.classification || '').toLowerCase() === verdict).length;
}

// ── Main App ───────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState('idle');
  const [loadStep, setLoadStep] = useState(1);
  const [report, setReport] = useState(null);
  const [lastAiResponse, setLastAiResponse] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('terminal'); // 'terminal' | 'cards'
  const resultsRef = useRef(null);

  const handleAudit = useCallback(async (url, aiResponse) => {
    setPhase('loading');
    setError('');
    setReport(null);
    setLastAiResponse(aiResponse);
    setLoadStep(1);

    try {
      setLoadStep(1);
      const context = await scrapeWebsite(url);

      setLoadStep(2);
      await new Promise(r => setTimeout(r, 500));

      setLoadStep(3);
      const result = await runPythiaAudit(context, aiResponse);

      setLoadStep(4);
      await new Promise(r => setTimeout(r, 350));

      setReport(result);
      setPhase('results');
      setView('terminal');

      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);

    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred.');
      setPhase('error');
    }
  }, []);

  const handleReset = () => {
    setPhase('idle');
    setReport(null);
    setLastAiResponse('');
    setError('');
    setFilter('all');
  };

  const allClaims = report?.claims || [];
  const accuracyScore = report?.metrics?.accuracy_score ?? 0;
  const accuracy = Math.round(accuracyScore * 100);

  const filteredClaims = filter === 'all'
    ? allClaims
    : allClaims.filter(c => (c.classification || '').toLowerCase() === filter);

  return (
    <div className="app">
      <Header />

      <main className="main">
        {/* Form */}
        {phase !== 'loading' && (
          <div className="form-section">
            <AuditForm onSubmit={handleAudit} isLoading={phase === 'loading'} />
          </div>
        )}

        {/* Loading */}
        {phase === 'loading' && (
          <div className="loading-section">
            <LoadingSpinner currentStep={loadStep} />
          </div>
        )}

        {/* Error */}
        {phase === 'error' && (
          <div className="error-section">
            <div className="error-card">
              <div className="error-icon">⚠️</div>
              <h3 className="error-title">Audit Failed</h3>
              <p className="error-message">{error}</p>
              <button className="btn-retry" onClick={handleReset}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M1 4v6h6M23 20v-6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        {phase === 'results' && report && (
          <div className="results-section" ref={resultsRef}>

            {/* Divider */}
            <div className="section-divider">
              <div className="divider-line" />
              <span className="divider-label">Audit Complete</span>
              <div className="divider-line" />
            </div>

            {/* Metrics summary */}
            <MetricsPanel report={report} />

            {/* ── View Toggle ─────────────────────────────────── */}
            <div className="results-content" style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>

              <div className="view-toggle-row">
                <h2 className="section-heading">Results</h2>
                <div className="view-toggle" role="tablist">
                  <button
                    role="tab"
                    aria-selected={view === 'terminal'}
                    className={`vtab ${view === 'terminal' ? 'vtab--active' : ''}`}
                    onClick={() => setView('terminal')}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <rect x="2" y="3" width="20" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <path d="M7 8l3 3-3 3M13 14h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Terminal View
                  </button>
                  <button
                    role="tab"
                    aria-selected={view === 'cards'}
                    className={`vtab ${view === 'cards' ? 'vtab--active' : ''}`}
                    onClick={() => setView('cards')}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                      <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                      <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                      <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Card View
                  </button>
                </div>
              </div>

              {/* ── TERMINAL VIEW ────────────────────────────── */}
              {view === 'terminal' && (
                <div className="terminal-view-wrap">
                  {/* Highlighted AI Response */}
                  <HighlightedText aiResponse={lastAiResponse} claims={allClaims} />

                  {/* Terminal Report */}
                  <TerminalReport report={report} accuracy={accuracy} />
                </div>
              )}

              {/* ── CARD VIEW ────────────────────────────────── */}
              {view === 'cards' && (
                <div className="cards-view-wrap">
                  <div className="claims-header">
                    <h3 className="claims-title">
                      Factual Analysis
                      <span className="claims-count">{allClaims.length} claims</span>
                    </h3>

                    <div className="filter-tabs" role="tablist">
                      {['all', 'entailment', 'contradiction', 'neutral'].map(f => (
                        <button
                          key={f}
                          role="tab"
                          aria-selected={filter === f}
                          className={`filter-tab ${filter === f ? 'filter-tab--active' : ''}`}
                          onClick={() => setFilter(f)}
                        >
                          {f === 'all'
                            ? `All (${allClaims.length})`
                            : f === 'entailment'   ? `✅ (${countBy(allClaims, 'entailment')})`
                            : f === 'contradiction' ? `❌ (${countBy(allClaims, 'contradiction')})`
                            : `⚪ (${countBy(allClaims, 'neutral')})`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="claims-grid">
                    {filteredClaims.length === 0 ? (
                      <div className="no-claims">No claims match this filter.</div>
                    ) : (
                      filteredClaims.map((claim, i) => (
                        <ClaimCard key={i} claim={claim} index={i} />
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* New Audit CTA */}
            <div className="new-audit-row">
              <button className="btn-new-audit" onClick={handleReset}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12l7-7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Run New Audit
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>
          Built with <span style={{ color: '#f87171' }}>♥</span> using{' '}
          <span className="footer-accent">Pythia</span> + OpenRouter AI
        </p>
        <p className="footer-sub">Hallucination detection powered by triple-based reasoning graphs</p>
      </footer>
      <Analytics />
    </div>
  );
}
