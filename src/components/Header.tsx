import React from 'react';
import { Search, Bell, HelpCircle, Moon, Sun, Cpu } from 'lucide-react';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenAlerts: () => void;
  alertCount: number;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenAlerts,
  alertCount,
  darkMode,
  setDarkMode,
}) => {
  return (
    <header className="app-header h-14 border-b border-[#1a1a1a] bg-[#080808] px-4 flex items-center justify-between text-[#e5e5e5] select-none z-20 sticky top-0">
      {/* Left Tags / Breadcrumb */}
      <div className="header-context flex items-center gap-2 text-xs font-medium">
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111111] border border-[#262626] text-[#e5e5e5] text-[11px] tracking-wide">
          <span className="w-1.5 h-1.5 rounded-full bg-[#f27d26] animate-pulse" />
          AI Radiology Intelligence
        </span>
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0a0a0a] border border-[#1a1a1a] text-[#737373] text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
          Grad-CAM Neural Inference
        </span>
      </div>

      {/* Middle Search Bar */}
      <div className="min-w-0 flex-1 max-w-xl mx-2 sm:mx-4">
        <button
          onClick={onOpenSearch}
          className="w-full h-9 flex items-center justify-between gap-2 bg-[#050505] border border-[#1a1a1a] hover:border-[#3a3a3a] text-[#737373] text-xs px-3 sm:px-3.5 rounded-lg transition-colors group cursor-pointer"
        >
          <div className="min-w-0 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#737373] group-hover:text-white transition-colors" />
            <span className="hidden sm:block truncate">Search patients, studies, DICOM records...</span>
            <span className="sm:hidden truncate">Search records...</span>
          </div>
          <kbd className="hidden md:inline-flex shrink-0 items-center gap-0.5 text-[10px] bg-[#111111] border border-[#262626] text-[#737373] px-1.5 py-0.5 rounded font-mono">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Tools */}
      <div className="flex items-center gap-3">
        {/* Model Status Mini Indicator */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs text-[#737373] bg-[#050505] px-2.5 py-1 rounded-md border border-[#1a1a1a]">
          <Cpu className="w-3.5 h-3.5 text-[#f27d26]" />
          <span>Model: <strong className="text-white font-mono">CNN-V4</strong></span>
        </div>

        {/* Notifications */}
        <button
          onClick={onOpenAlerts}
          className="relative p-1.5 rounded-lg text-[#737373] hover:text-white hover:bg-[#111111] transition-colors cursor-pointer"
          title="Critical Alerts"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#f27d26] text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-[#050505]">
              {alertCount}
            </span>
          )}
        </button>

        {/* Help */}
        <button className="p-1.5 rounded-lg text-[#737373] hover:text-white hover:bg-[#111111] transition-colors cursor-pointer" title="Documentation & Help">
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Dark / Light Mode */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center gap-1.5 text-xs text-[#e5e5e5] bg-[#0a0a0a] border border-[#1a1a1a] px-2.5 py-1 rounded-lg hover:border-[#262626] transition-colors cursor-pointer"
        >
          {darkMode ? (
            <>
              <Moon className="w-3.5 h-3.5 text-[#f27d26]" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#737373]">Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#737373]">Light</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
