import React from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookmarkCheck,
  Clock,
  XCircle,
  ChevronRight,
  MapPin,
  Trash2,
} from 'lucide-react';
import type { AnalyzedCandidate, CandidateStatus, CandidateTier } from '../types';

interface CandidateCardProps {
  candidate: AnalyzedCandidate;
  rank: number;
  isSelectedForCompare: boolean;
  onToggleCompare: (id: string) => void;
  onStatusChange: (id: string, status: CandidateStatus) => void;
  onDelete: (id: string) => void;
  onInspect: (candidate: AnalyzedCandidate) => void;
}

const TIER_STYLES: Record<CandidateTier, { bg: string; label: string }> = {
  'Top Pick': { bg: 'bg-[#C7F0D2]', label: 'Top Pick' },
  'Strong Contender': { bg: 'bg-[#CBE7FF]', label: 'Strong Contender' },
  Potential: { bg: 'bg-[#FFE885]', label: 'Potential' },
  Pass: { bg: 'bg-[#FFD0D0]', label: 'Low Fit' },
};

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  rank,
  isSelectedForCompare,
  onToggleCompare,
  onStatusChange,
  onDelete,
  onInspect,
}) => {
  const tierStyle = TIER_STYLES[candidate.tier];

  return (
    <article className="nb-card-interactive bg-[#FFFFFF] p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        {/* Left: Identity & Summary */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="nb-badge bg-[#F3EFEA] px-2 py-0.5 font-mono text-xs font-bold">
              #{rank}
            </span>
            <h3
              onClick={() => onInspect(candidate)}
              className="cursor-pointer font-display text-lg font-bold text-[#1F2421] hover:underline"
            >
              {candidate.name}
            </h3>
            <span className={`nb-badge ${tierStyle.bg} px-2.5 py-0.5 text-xs`}>
              <Sparkles className="h-3 w-3" />
              {tierStyle.label}
            </span>
            {candidate.status === 'shortlisted' && (
              <span className="nb-badge bg-[#1F2421] px-2.5 py-0.5 text-[11px] text-[#FFFFFF]">
                Shortlisted
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#575E5A]">
            <span className="font-semibold text-[#1F2421]">{candidate.headline}</span>
            <span>·</span>
            <span className="font-mono font-medium">{candidate.yearsExperience} yrs exp</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {candidate.location}
            </span>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-[#1F2421]">
            {candidate.executiveSummary}
          </p>
        </div>

        {/* Right: Overall Score Box */}
        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
          <div
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-[#1F2421] px-4 py-2 shadow-[2.5px_2.5px_0px_#1F2421] ${tierStyle.bg}`}
          >
            <span className="font-mono text-2xl font-bold leading-none text-[#1F2421]">
              {candidate.overallScore}
            </span>
            <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1F2421]">
              Match / 100
            </span>
          </div>
        </div>
      </div>

      {/* Skills Matrix Row */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        {candidate.matchedMustHaves.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 rounded-md border border-[#1F2421] bg-[#C7F0D2]/60 px-2 py-0.5 text-[11px] font-semibold text-[#1F2421]"
          >
            <CheckCircle2 className="h-3 w-3 text-[#146C2E]" />
            {skill}
          </span>
        ))}
        {candidate.missingMustHaves.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#9B1C1C] bg-[#FFD0D0]/45 px-2 py-0.5 text-[11px] font-semibold text-[#7F1D1D]"
          >
            <AlertCircle className="h-3 w-3" />
            Missing: {skill}
          </span>
        ))}
        {candidate.matchedNiceToHaves.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center rounded-md border border-[#1F2421]/30 bg-[#CBE7FF]/55 px-2 py-0.5 text-[11px] font-medium text-[#1F2421]"
          >
            + {skill}
          </span>
        ))}
      </div>

      {/* Action Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DFD5] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onStatusChange(
                candidate.id,
                candidate.status === 'shortlisted' ? 'unreviewed' : 'shortlisted'
              )
            }
            className={`nb-btn px-2.5 py-1 text-xs ${
              candidate.status === 'shortlisted'
                ? 'bg-[#C7F0D2]'
                : 'bg-[#FFFFFF] hover:bg-[#C7F0D2]/50'
            }`}
          >
            <BookmarkCheck className="h-3.5 w-3.5" />
            Shortlist
          </button>

          <button
            type="button"
            onClick={() =>
              onStatusChange(
                candidate.id,
                candidate.status === 'hold' ? 'unreviewed' : 'hold'
              )
            }
            className={`nb-btn px-2.5 py-1 text-xs ${
              candidate.status === 'hold'
                ? 'bg-[#FFE885]'
                : 'bg-[#FFFFFF] hover:bg-[#FFE885]/50'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Hold
          </button>

          <button
            type="button"
            onClick={() =>
              onStatusChange(
                candidate.id,
                candidate.status === 'rejected' ? 'unreviewed' : 'rejected'
              )
            }
            className={`nb-btn px-2.5 py-1 text-xs ${
              candidate.status === 'rejected'
                ? 'bg-[#FFD0D0]'
                : 'bg-[#FFFFFF] hover:bg-[#FFD0D0]/50'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" />
            Pass
          </button>

          <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F2421]/30 bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#1F2421] hover:bg-[#F3EFEA]">
            <input
              type="checkbox"
              checked={isSelectedForCompare}
              onChange={() => onToggleCompare(candidate.id)}
              className="h-3.5 w-3.5 accent-[#1F2421]"
            />
            Compare
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDelete(candidate.id)}
            className="nb-btn bg-[#FFFFFF] px-2 py-1 text-xs text-[#7F1D1D] hover:bg-[#FFD0D0]"
            title="Remove candidate from batch"
            aria-label={`Delete ${candidate.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onInspect(candidate)}
            className="nb-btn bg-[#E5D4FF] px-3 py-1 text-xs"
          >
            <span>X-Ray &amp; Questions</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
