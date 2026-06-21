'use client';

import React from 'react';

interface NavigationProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

export default function Navigation({ activeView, setActiveView }: NavigationProps) {
  const handleNavClick = (view: string, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveView(view);
  };

  return (
    <nav className="navbar" id="topNav">
      <a href="#dashboard" className="navbar__logo" onClick={(e) => handleNavClick('dashboard', e)}>
        <svg className="navbar__logo-icon" viewBox="0 0 32 32" width="32" height="32">
          <rect width="32" height="32" rx="8" fill="#10B981" />
          <path d="M8 22V10l8 6-8 6z" fill="#fff" opacity=".9" />
          <path d="M16 22V10l8 6-8 6z" fill="#fff" opacity=".6" />
        </svg>
        <span className="navbar__logo-text">Urban<span>Flow</span></span>
      </a>

      <div className="navbar__links" id="navLinks">
        <a
          href="#dashboard"
          className={`navbar__link ${activeView === 'dashboard' ? 'active' : ''}`}
          onClick={(e) => handleNavClick('dashboard', e)}
        >
          <svg className="navbar__link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
          Dashboard
        </a>

        <a
          href="#analysis"
          className={`navbar__link ${activeView === 'analysis' ? 'active' : ''}`}
          onClick={(e) => handleNavClick('analysis', e)}
        >
          <svg className="navbar__link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
          Hotspots Analysis
        </a>
        
        <a
          href="#reports"
          className={`navbar__link ${activeView === 'reports' ? 'active' : ''}`}
          onClick={(e) => handleNavClick('reports', e)}
        >
          <svg className="navbar__link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
          Intelligence Report
        </a>
      </div>

      <div className="navbar__actions">
        {/* User Profile */}
        <div className="navbar__user">
          <div className="navbar__user-avatar">AK</div>
          <span className="navbar__user-name">Anand Kumar</span>
        </div>
      </div>
    </nav>
  );
}
