import React, { useState } from 'react';
import { X, Cpu, Sparkles, CheckCircle2, KeyRound } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  geminiKey: string;
  onSaveKey: (key: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  geminiKey,
  onSaveKey,
}) => {
  const [draftKey, setDraftKey] = useState(geminiKey);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(draftKey.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 p-4 backdrop-blur-[2px]">
      <div className="nb-card w-full max-w-lg bg-[#FAF8F5] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1F2421]">
              AI Evaluation Engine
            </h2>
            <p className="mt-1 text-sm text-[#575E5A]">
              Choose how Shortlist scores resumes and drafts job postings.
            </p>
          </div>
          <button
            onClick={onClose}
            className="nb-btn bg-[#FFFFFF] p-1.5"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div className="nb-card-flat bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-[#1F2421]">
                <Cpu className="h-4 w-4" />
                <span>Shortlist Built-in AI Engine</span>
              </div>
              <span className="nb-badge bg-[#C7F0D2] px-2 py-0.5 text-[11px]">
                Active · Zero Setup
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#575E5A]">
              Zero-latency, 100% private semantic &amp; rubric scoring. Extracts skills, aliases,
              quantified impact metrics, experience depth, and direct evidence quotes out of the box
              with no external API key required.
            </p>
          </div>

          <form onSubmit={handleSave} className="nb-card-flat bg-[#E5D4FF]/35 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-[#1F2421]">
                <Sparkles className="h-4 w-4" />
                <span>Custom Gemini 2.5 Flash Key (Optional BYOK)</span>
              </div>
              {geminiKey ? (
                <span className="nb-badge bg-[#C7F0D2] px-2 py-0.5 text-[11px]">
                  <CheckCircle2 className="h-3 w-3" /> Connected
                </span>
              ) : (
                <span className="nb-badge bg-[#FFFFFF] px-2 py-0.5 text-[11px]">
                  Optional
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#575E5A]">
              Provide a Gemini API key to unlock deep LLM reasoning, nuanced career-trajectory
              evaluation, and custom JD copywriting. Stored only in your browser.
            </p>

            <div className="mt-3">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#1F2421]">
                <KeyRound className="h-3.5 w-3.5" />
                Gemini API Key
              </label>
              <input
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="AIzaSy... (leave blank for Local Engine)"
                className="nb-input w-full px-3 py-2 font-mono text-xs text-[#1F2421]"
              />
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              {geminiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftKey('');
                    onSaveKey('');
                    onClose();
                  }}
                  className="nb-btn bg-[#FFD0D0] px-3 py-1.5 text-xs"
                >
                  Clear Key
                </button>
              )}
              <button type="submit" className="nb-btn bg-[#FFE885] px-4 py-1.5 text-xs">
                Save Engine Settings
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
