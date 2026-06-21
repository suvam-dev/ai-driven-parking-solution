'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import Navigation from '@/components/Navigation';
import DashboardView from '@/components/DashboardView';
import EventsView from '@/components/EventsView';
import AnalysisView from '@/components/AnalysisView';
import ResourcesView from '@/components/ResourcesView';
import ReportsView from '@/components/ReportsView';
import SettingsView from '@/components/SettingsView';
import IntelligenceView from '@/components/IntelligenceView';

export default function Home() {
  const [activeView, setActiveView] = useState('intelligence');

  useEffect(() => {
    const savedTheme = localStorage.getItem('urbanflow-theme');
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, []);

  return (
    <>
      <Navigation activeView={activeView} setActiveView={setActiveView} />
      <main className={cn("relative min-h-screen w-full bg-black", activeView === 'analysis' ? "overflow-hidden h-screen" : "overflow-auto")}>
        {activeView === 'dashboard' && <DashboardView setActiveView={setActiveView} />}
        {activeView === 'events' && <EventsView />}
        {activeView === 'analysis' && <AnalysisView />}
        {activeView === 'resources' && <ResourcesView />}
        {activeView === 'reports' && <ReportsView />}
        {activeView === 'settings' && <SettingsView />}
        {activeView === 'intelligence' && <IntelligenceView />}
      </main>
    </>
  );
}

