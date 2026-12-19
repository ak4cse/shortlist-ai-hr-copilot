import React, { useRef, useState } from 'react';
import {
  Upload,
  Plus,
  X,
  Sliders,
  Sparkles,
  FilePlus2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { RoleConfig } from '../types';

interface RoleRubricPanelProps {
  role: RoleConfig;
  onUpdateRole: (updated: RoleConfig) => void;
  onFilesUpload: (files: FileList) => void;
  onPasteResume: (name: string, text: string) => void;
  onRunAnalysis: () => void;
  onResetSamples: () => void;
  onClearAll: () => void;
  isAnalyzing: boolean;
  resumeCount: number;
}

export const RoleRubricPanel: React.FC<RoleRubricPanelProps> = ({
  role,
  onUpdateRole,
  onFilesUpload,
  onPasteResume,
  onRunAnalysis,
  onResetSamples,
  onClearAll,
  isAnalyzing,
  resumeCount,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [newMustSkill, setNewMustSkill] = useState('');
  const [newNiceSkill, setNewNiceSkill] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteName, setPasteName] = useState('');
  const [pasteText, setPasteText] = useState('');

  const addSkill = (type: 'must' | 'nice') => {
    const val = (type === 'must' ? newMustSkill : newNiceSkill).trim();
    if (!val) return;
    if (type === 'must') {
      if (!role.mustHaveSkills.includes(val)) {
        onUpdateRole({ ...role, mustHaveSkills: [...role.mustHaveSkills, val] });
      }
      setNewMustSkill('');
    } else {
      if (!role.niceToHaveSkills.includes(val)) {
        onUpdateRole({ ...role, niceToHaveSkills: [...role.niceToHaveSkills, val] });
      }
      setNewNiceSkill('');
    }
  };

  const removeSkill = (type: 'must' | 'nice', skill: string) => {
    if (type === 'must') {
      onUpdateRole({
        ...role,
        mustHaveSkills: role.mustHaveSkills.filter((s) => s !== skill),
      });
    } else {
      onUpdateRole({
        ...role,
        niceToHaveSkills: role.niceToHaveSkills.filter((s) => s !== skill),
      });
    }
  };

  const handleWeightChange = (key: keyof RoleConfig['weights'], value: number) => {
    onUpdateRole({
      ...role,
      weights: { ...role.weights, [key]: value },
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesUpload(e.dataTransfer.files);
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteText.trim()) return;
    onPasteResume(pasteName.trim() || 'Pasted_Candidate.txt', pasteText.trim());
    setPasteName('');
    setPasteText('');
    setShowPasteBox(false);
  };

  return (
    <aside className="space-y-4">
      {/* Batch Resume Upload Card */}
      <div className="nb-card bg-[#FFFFFF] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#1F2421]">
            1. Resume Batch ({resumeCount})
          </h2>
          <div className="flex items-center gap-2.5">
            {resumeCount > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="flex items-center gap-1 text-xs font-semibold text-[#9B1C1C] hover:underline cursor-pointer"
                title="Remove all resumes"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onResetSamples}
              className="flex items-center gap-1 text-xs font-semibold text-[#575E5A] hover:text-[#1F2421] cursor-pointer"
              title="Restore demo resume batch"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Demo
            </button>
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#1F2421] p-4 text-center transition-colors ${
            isDragging ? 'bg-[#FFE885]/50' : 'bg-[#FAF8F5] hover:bg-[#F3EFEA]'
          }`}
        >
          <Upload className="h-5 w-5 text-[#1F2421]" />
          <p className="mt-1.5 text-xs font-bold text-[#1F2421]">
            Drop PDF, DOCX, TXT, or MD resumes
          </p>
          <p className="mt-0.5 text-[11px] text-[#575E5A]">
            Batch upload supported · click to browse
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onFilesUpload(e.target.files);
                e.target.value = '';
              }
            }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="nb-btn flex-1 bg-[#FFFFFF] px-3 py-1.5 text-xs"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            {showPasteBox ? 'Close Paste Box' : 'Paste Resume Text'}
          </button>
          <button
            type="button"
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className="nb-btn flex-1 bg-[#FFE885] px-3 py-1.5 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isAnalyzing ? 'Analyzing...' : 'Re-Score Batch'}
          </button>
        </div>

        {showPasteBox && (
          <form onSubmit={handlePasteSubmit} className="mt-3 space-y-2 border-t border-[#E5DFD5] pt-3">
            <input
              type="text"
              value={pasteName}
              onChange={(e) => setPasteName(e.target.value)}
              placeholder="Candidate / File Name (optional)"
              className="nb-input w-full px-2.5 py-1.5 text-xs"
            />
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste raw resume text here..."
              className="nb-input w-full px-2.5 py-1.5 text-xs"
            />
            <button type="submit" className="nb-btn w-full bg-[#C7F0D2] py-1.5 text-xs">
              Add to Batch &amp; Score
            </button>
          </form>
        )}
      </div>

      {/* Role & Rubric Calibration Card */}
      <div className="nb-card bg-[#FFFFFF] p-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#1F2421]" />
          <h2 className="font-display text-base font-bold text-[#1F2421]">
            2. Role &amp; Rubric
          </h2>
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
              Target Role
            </label>
            <input
              type="text"
              value={role.title}
              onChange={(e) => onUpdateRole({ ...role, title: e.target.value })}
              className="nb-input w-full px-2.5 py-1.5 text-xs font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                Seniority
              </label>
              <select
                value={role.seniority}
                onChange={(e) =>
                  onUpdateRole({
                    ...role,
                    seniority: e.target.value as RoleConfig['seniority'],
                  })
                }
                className="nb-input w-full px-2 py-1.5 text-xs font-medium"
              >
                <option value="Junior">Junior</option>
                <option value="Mid-Level">Mid-Level</option>
                <option value="Senior">Senior</option>
                <option value="Staff / Lead">Staff / Lead</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                Min Years Exp
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={role.minYearsExperience}
                onChange={(e) =>
                  onUpdateRole({
                    ...role,
                    minYearsExperience: Math.max(0, Number(e.target.value)),
                  })
                }
                className="nb-input w-full px-2.5 py-1.5 font-mono text-xs font-semibold"
              />
            </div>
          </div>

          {/* Must-Have Skills */}
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
              Must-Have Skills
            </label>
            <div className="flex flex-wrap gap-1.5">
              {role.mustHaveSkills.map((skill) => (
                <span
                  key={skill}
                  className="nb-badge bg-[#FFE885] px-2 py-0.5 text-[11px]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill('must', skill)}
                    className="hover:text-[#9B1C1C] cursor-pointer"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5">
              <input
                type="text"
                value={newMustSkill}
                onChange={(e) => setNewMustSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('must'))}
                placeholder="Add must-have..."
                className="nb-input flex-1 px-2.5 py-1 text-xs"
              />
              <button
                type="button"
                onClick={() => addSkill('must')}
                className="nb-btn bg-[#F3EFEA] px-2 py-1"
                aria-label="Add must-have skill"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Nice-to-Have Skills */}
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
              Nice-to-Have Skills
            </label>
            <div className="flex flex-wrap gap-1.5">
              {role.niceToHaveSkills.map((skill) => (
                <span
                  key={skill}
                  className="nb-badge bg-[#CBE7FF] px-2 py-0.5 text-[11px]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill('nice', skill)}
                    className="hover:text-[#9B1C1C] cursor-pointer"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5">
              <input
                type="text"
                value={newNiceSkill}
                onChange={(e) => setNewNiceSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('nice'))}
                placeholder="Add bonus skill..."
                className="nb-input flex-1 px-2.5 py-1 text-xs"
              />
              <button
                type="button"
                onClick={() => addSkill('nice')}
                className="nb-btn bg-[#F3EFEA] px-2 py-1"
                aria-label="Add nice-to-have skill"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Live Weight Sliders */}
          <div className="border-t border-[#E5DFD5] pt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                Live Rubric Weights
              </span>
              <span className="font-mono text-[10px] text-[#575E5A]">Auto-ranks</span>
            </div>

            {(
              [
                ['technicalFit', 'Technical & Skill Fit'],
                ['experienceDepth', 'Experience & Seniority'],
                ['impactEvidence', 'Quantified Impact'],
                ['domainCommunication', 'Domain & JD Alignment'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="mb-2">
                <div className="flex justify-between text-xs font-medium text-[#1F2421]">
                  <span>{label}</span>
                  <span className="font-mono font-bold">{role.weights[key]}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={role.weights[key]}
                  onChange={(e) => handleWeightChange(key, Number(e.target.value))}
                  className="nb-slider mt-1 w-full"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
