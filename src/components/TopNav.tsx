import React from 'react';
import { Sparkles, Users, FileText, GitCompare, SlidersHorizontal, Briefcase } from 'lucide-react';

export type ActiveTab = 'screen' | 'jd' | 'compare';

interface TopNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  shortlistCount: number;
  compareCount: number;
  geminiKeySet: boolean;
  onOpenSettings: () => void;
  presetKey: string;
  onPresetChange: (key: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onTabChange,
  shortlistCount,
  compareCount,
  geminiKeySet,
  onOpenSettings,
  presetKey,
  onPresetChange,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#1F2421] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1F2421] bg-[#FFE885] shadow-[2.5px_2.5px_0px_#1F2421]">
            <Sparkles className="h-5 w-5 text-[#1F2421]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-[#1F2421]">
                Shortlist
              </span>
              <span className="nb-badge bg-[#E5D4FF] px-2 py-0.5 text-[11px] text-[#1F2421]">
                AI HR Copilot
              </span>
            </div>
            <p className="text-xs text-[#575E5A]">
              Evidence-backed screening &amp; role launchpad
            </p>
          </div>
        </div>

        {/* Center Workflow Tabs */}
        <nav className="flex items-center gap-1.5 rounded-xl border-2 border-[#1F2421] bg-[#F3EFEA] p-1">
          <button
            onClick={() => onTabChange('screen')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'screen'
                ? 'border-2 border-[#1F2421] bg-[#FFFFFF] text-[#1F2421] shadow-[2px_2px_0px_#1F2421]'
                : 'border-2 border-transparent text-[#575E5A] hover:text-[#1F2421]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Resume Screening</span>
          </button>

          <button
            onClick={() => onTabChange('jd')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'jd'
                ? 'border-2 border-[#1F2421] bg-[#FFFFFF] text-[#1F2421] shadow-[2px_2px_0px_#1F2421]'
                : 'border-2 border-transparent text-[#575E5A] hover:text-[#1F2421]'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>JD &amp; Platforms</span>
          </button>

          <button
            onClick={() => onTabChange('compare')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'compare'
                ? 'border-2 border-[#1F2421] bg-[#FFFFFF] text-[#1F2421] shadow-[2px_2px_0px_#1F2421]'
                : 'border-2 border-transparent text-[#575E5A] hover:text-[#1F2421]'
            }`}
          >
            <GitCompare className="h-4 w-4" />
            <span>Shortlist &amp; Compare</span>
            {(shortlistCount > 0 || compareCount > 0) && (
              <span className="rounded-full border border-[#1F2421] bg-[#C7F0D2] px-1.5 py-0.2 font-mono text-[11px] font-bold">
                {Math.max(shortlistCount, compareCount)}
              </span>
            )}
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 sm:flex">
            <Briefcase className="h-3.5 w-3.5 text-[#575E5A]" />
            <select
              aria-label="Demo Role Preset"
              value={presetKey}
              onChange={(e) => onPresetChange(e.target.value)}
              className="nb-input px-2.5 py-1.5 text-xs font-semibold text-[#1F2421] cursor-pointer"
            >
              <option value="fullstack_ai">Demo: Senior Full-Stack (AI)</option>
              <option value="product_designer">Demo: Senior Product Designer</option>
            </select>
          </div>

          <button
            onClick={onOpenSettings}
            className={`nb-btn px-3 py-1.5 text-xs ${
              geminiKeySet ? 'bg-[#E5D4FF]' : 'bg-[#C7F0D2]'
            }`}
            title="AI Engine Settings"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{geminiKeySet ? 'Gemini AI Active' : 'Shortlist AI · Ready'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
