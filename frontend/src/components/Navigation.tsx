"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Map, FileText, User, BrainCircuit } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isAuthenticated, getUsername, removeToken } from '@/lib/auth';

interface NavigationProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

export default function Navigation({ activeView, setActiveView }: NavigationProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsernameState] = useState('');

  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
    if (isAuthenticated()) {
      setUsernameState(getUsername());
    }
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analysis', label: 'Hotspots', icon: Map },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'intelligence', label: 'Intelligence', icon: BrainCircuit },
  ];

  return (
    <div className="fixed top-6 inset-x-0 z-50 flex justify-center pointer-events-none">
      <motion.nav 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="pointer-events-auto flex items-center gap-4 rounded-full border border-white/10 bg-black/40 px-4 py-2 shadow-2xl backdrop-blur-xl"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 pr-6 border-r border-white/10">
          <div className="flex size-8 items-center justify-center rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
            <svg viewBox="0 0 32 32" className="size-5">
              <path d="M8 22V10l8 6-8 6z" fill="#fff" opacity=".9" />
              <path d="M16 22V10l8 6-8 6z" fill="#fff" opacity=".6" />
            </svg>
          </div>
          <span className="font-bold text-white tracking-tight">Urban<span className="text-emerald-400">Flow</span></span>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1">
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            const Icon = tab.icon;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={cn(
                  "relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive ? "text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/10 border border-white/5"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className="size-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Auth / Profile */}
        {isLoggedIn ? (
          <div className="pl-6 border-l border-white/10 flex items-center gap-4">
            <button className="flex items-center gap-2 rounded-full border border-white/5 bg-white/5 px-3 py-1.5 transition-colors hover:bg-white/10">
              <div className="flex size-6 items-center justify-center rounded-full bg-gradient-to-tr from-blue-500 to-emerald-500 text-[10px] font-bold text-white uppercase">
                {username ? username.substring(0, 2) : 'U'}
              </div>
              <span className="text-xs font-medium text-gray-300">{username || 'User'}</span>
            </button>
            <button onClick={() => { removeToken(); setIsLoggedIn(false); window.location.href = '/login'; }} className="text-xs font-medium text-gray-400 hover:text-white transition-colors">
              Logout
            </button>
          </div>
        ) : (
          <div className="pl-6 border-l border-white/10 flex items-center gap-3">
            <a href="/login" className="text-xs font-medium text-gray-400 hover:text-white transition-colors">Sign In</a>
            <a href="/signup" className="flex items-center justify-center rounded-full bg-emerald-500/90 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500">Sign Up</a>
          </div>
        )}
      </motion.nav>
    </div>
  );
}
