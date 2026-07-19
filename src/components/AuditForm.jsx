import React, { useState } from 'react';
import './AuditForm.css';

export default function AuditForm({ onSubmit, isLoading }) {
  const [url, setUrl] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [urlError, setUrlError] = useState('');

  const isValidUrl = (str) => {
    try { new URL(str); return true; } catch { return false; }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setUrlError('');

    if (!url.trim()) {
      setUrlError('Please enter a URL.');
      return;
    }
    if (!isValidUrl(url.trim())) {
      setUrlError('Please enter a valid URL (include https://).');
      return;
    }
    if (!aiResponse.trim()) return;

    onSubmit(url.trim(), aiResponse.trim());
  };

  const handleExampleFill = () => {
    setUrl('https://en.wikipedia.org/wiki/Artificial_intelligence');
    setAiResponse('Artificial intelligence was invented in 1950 by Alan Turing. AI systems can only perform tasks they were explicitly programmed to do and cannot learn from data. The first AI program ever written was Deep Blue, which defeated humans at chess in 1950. Machine learning, a subset of AI, involves algorithms that improve automatically through experience.');
  };

  return (
    <form className="audit-form" onSubmit={handleSubmit} id="audit-form">
      <div className="form-grid">
        {/* URL Input */}
        <div className="form-group">
          <label htmlFor="url-input" className="form-label">
            <span className="label-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            Source URL
            <span className="label-hint">ground truth context</span>
          </label>
          <div className={`input-wrap ${urlError ? 'input-wrap--error' : ''}`}>
            <input
              id="url-input"
              type="text"
              className="form-input"
              placeholder="https://example.com/article..."
              value={url}
              onChange={(e) => { setUrl(e.target.value); setUrlError(''); }}
              disabled={isLoading}
            />
            <div className="input-glow" />
          </div>
          {urlError && <p className="form-error">{urlError}</p>}
        </div>

        {/* AI Response Textarea */}
        <div className="form-group">
          <label htmlFor="ai-response" className="form-label">
            <span className="label-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            AI-Generated Response
            <span className="label-hint">text to audit</span>
          </label>
          <div className="input-wrap textarea-wrap">
            <textarea
              id="ai-response"
              className="form-textarea"
              placeholder="Paste the AI-generated text you want to fact-check against the source URL..."
              value={aiResponse}
              onChange={(e) => setAiResponse(e.target.value)}
              rows={6}
              disabled={isLoading}
            />
            <div className="input-glow" />
            <div className="char-count">{aiResponse.length} chars</div>
          </div>
        </div>
      </div>

      {/* Action Row */}
      <div className="form-actions">
        <button
          type="button"
          className="btn-example"
          onClick={handleExampleFill}
          disabled={isLoading}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Load Example
        </button>

        <button
          id="audit-submit-btn"
          type="submit"
          className={`btn-audit ${isLoading ? 'btn-audit--loading' : ''}`}
          disabled={isLoading || !url.trim() || !aiResponse.trim()}
        >
          {isLoading ? (
            <>
              <div className="btn-spinner" />
              Auditing...
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Run Pythia Audit
            </>
          )}
        </button>
      </div>
    </form>
  );
}
