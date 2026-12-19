import React, { useState } from 'react';
import {
  X,
  Quote,
  MessageSquareText,
  Mail,
  Copy,
  Check,
  FileText,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { AnalyzedCandidate, CandidateStatus, RoleConfig } from '../types';

interface CandidateXRayModalProps {
  candidate: AnalyzedCandidate | null;
  role: RoleConfig;
  onClose: () => void;
  onStatusChange: (id: string, status: CandidateStatus) => void;
  onNotesChange: (id: string, notes: string) => void;
}

export const CandidateXRayModal: React.FC<CandidateXRayModalProps> = ({
  candidate,
  role,
  onClose,
  onStatusChange,
  onNotesChange,
}) => {
  const [emailTone, setEmailTone] = useState<'invite' | 'reject'>('invite');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showRawResume, setShowRawResume] = useState(false);

  if (!candidate) return null;

  const firstName = candidate.name.split(' ')[0] || 'there';
  const topStrength = candidate.strengths[0] || `your background in ${candidate.headline}`;
  const outreachText =
    emailTone === 'invite'
      ? `Subject: Next steps for ${role.title} — ${candidate.name}\n\nHi ${firstName},\n\nThanks for applying to the ${role.title} role! Our team was especially impressed by ${topStrength.replace(/\.$/, '').toLowerCase()}.\n\nWe'd love to schedule a 30-minute intro & technical chat this week to learn more about your work and share what we're building. What times work best for you over the next 2-3 days?\n\nBest,\nHiring Team`
      : `Subject: Update on your ${role.title} application\n\nHi ${firstName},\n\nThank you for taking the time to share your profile for the ${role.title} role.\n\nWhile we appreciated your experience in ${candidate.headline}, we are moving forward with candidates whose background aligns more closely with our immediate ${role.mustHaveSkills.slice(0, 2).join(' & ')} requirements.\n\nWe'll keep your profile in mind for future openings and wish you the very best.\n\nWarm regards,\nHiring Team`;

  const copyOutreach = () => {
    navigator.clipboard.writeText(outreachText);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 p-3 sm:p-6 backdrop-blur-[2px]">
      <div className="nb-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden bg-[#FAF8F5]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#1F2421] bg-[#FFFFFF] px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold text-[#1F2421]">
                {candidate.name}
              </h2>
              <span className="nb-badge bg-[#FFE885] px-2.5 py-0.5 font-mono text-xs font-bold">
                {candidate.overallScore}/100 · {candidate.tier}
              </span>
              <span className="nb-badge bg-[#F3EFEA] px-2 py-0.5 font-mono text-[11px]">
                {candidate.analysisEngine === 'gemini-ai' ? 'Gemini AI' : 'Local Rubric'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#575E5A]">
              {candidate.headline} · {candidate.yearsExperience} yrs · {candidate.location} ·{' '}
              <span className="font-mono">{candidate.email}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="nb-btn bg-[#FFFFFF] p-1.5"
            aria-label="Close X-Ray"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Executive Summary + Rubric Bars */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="nb-card-flat bg-[#FFFFFF] p-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#575E5A]">
                AI Pick Reasoning
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#1F2421]">
                {candidate.executiveSummary}
              </p>

              <div className="mt-3 space-y-2">
                <div>
                  <span className="flex items-center gap-1 text-xs font-bold text-[#146C2E]">
                    <TrendingUp className="h-3.5 w-3.5" /> Key Strengths
                  </span>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#1F2421]">
                    {candidate.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="flex items-center gap-1 text-xs font-bold text-[#9B1C1C]">
                    <ShieldAlert className="h-3.5 w-3.5" /> Gaps &amp; Risks
                  </span>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#1F2421]">
                    {candidate.gapsAndRisks.map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="nb-card-flat bg-[#FFFFFF] p-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#575E5A]">
                Rubric Dimension Breakdown
              </h3>
              <div className="mt-3 space-y-3">
                {(
                  [
                    ['Technical & Skill Fit', candidate.dimensions.technicalFit, 'bg-[#C7F0D2]'],
                    ['Experience & Seniority', candidate.dimensions.experienceDepth, 'bg-[#CBE7FF]'],
                    ['Quantified Impact', candidate.dimensions.impactEvidence, 'bg-[#FFE885]'],
                    ['Domain & JD Alignment', candidate.dimensions.domainCommunication, 'bg-[#E5D4FF]'],
                  ] as const
                ).map(([label, score, color]) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs font-semibold text-[#1F2421]">
                      <span>{label}</span>
                      <span className="font-mono font-bold">{score}/100</span>
                    </div>
                    <div className="mt-1 h-3 w-full overflow-hidden rounded-full border border-[#1F2421] bg-[#F3EFEA]">
                      <div
                        className={`h-full border-r border-[#1F2421] ${color}`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {candidate.bonusSkills.length > 0 && (
                <div className="mt-4 border-t border-[#E5DFD5] pt-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                    Bonus Discovered Skills
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {candidate.bonusSkills.map((b) => (
                      <span
                        key={b}
                        className="rounded-md border border-[#1F2421]/30 bg-[#F3EFEA] px-2 py-0.5 text-[11px] font-medium"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Direct Evidence Quotes */}
          <div className="nb-card-flat bg-[#FFFFFF] p-4">
            <div className="flex items-center gap-2">
              <Quote className="h-4 w-4 text-[#1F2421]" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#575E5A]">
                Resume Evidence X-Ray
              </h3>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {candidate.evidenceQuotes.map((ev, i) => (
                <div
                  key={i}
                  className={`rounded-xl border border-[#1F2421] p-3 ${
                    ev.type === 'strength' ? 'bg-[#C7F0D2]/35' : 'bg-[#FFD0D0]/35'
                  }`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#1F2421]">
                    {ev.claim}
                  </span>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-[#1F2421]">
                    &ldquo;{ev.quote}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tailored Interview Questions */}
          <div className="nb-card-flat bg-[#E5D4FF]/35 p-4">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#1F2421]" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#1F2421]">
                Tailored Interview Questions
              </h3>
            </div>
            <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[#1F2421]">
              {candidate.interviewQuestions.map((q, idx) => (
                <li key={idx} className="font-medium">
                  {q}
                </li>
              ))}
            </ol>
          </div>

          {/* Outreach & Recruiter Notes */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="nb-card-flat bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#1F2421]" />
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#575E5A]">
                    1-Click Outreach Draft
                  </h3>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setEmailTone('invite')}
                    className={`rounded-md border border-[#1F2421] px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      emailTone === 'invite' ? 'bg-[#C7F0D2]' : 'bg-[#FAF8F5]'
                    }`}
                  >
                    Invite
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailTone('reject')}
                    className={`rounded-md border border-[#1F2421] px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      emailTone === 'reject' ? 'bg-[#FFD0D0]' : 'bg-[#FAF8F5]'
                    }`}
                  >
                    Polite Pass
                  </button>
                </div>
              </div>
              <pre className="mt-2.5 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#1F2421]/30 bg-[#FAF8F5] p-3 font-sans text-xs leading-relaxed text-[#1F2421]">
                {outreachText}
              </pre>
              <button
                type="button"
                onClick={copyOutreach}
                className="nb-btn mt-2.5 bg-[#FFE885] px-3 py-1.5 text-xs"
              >
                {copiedEmail ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedEmail ? 'Copied Email!' : 'Copy Outreach Email'}
              </button>
            </div>

            <div className="nb-card-flat bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#575E5A]">
                  Recruiter Notes &amp; Raw Resume
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRawResume((v) => !v)}
                  className="flex items-center gap-1 text-xs font-semibold text-[#1F2421] underline cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {showRawResume ? 'Hide Raw Text' : 'View Raw Resume'}
                </button>
              </div>

              {showRawResume ? (
                <pre className="mt-2.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#1F2421]/30 bg-[#FAF8F5] p-3 font-mono text-[11px] leading-relaxed text-[#1F2421]">
                  {candidate.rawText}
                </pre>
              ) : (
                <textarea
                  rows={6}
                  value={candidate.recruiterNotes}
                  onChange={(e) => onNotesChange(candidate.id, e.target.value)}
                  placeholder="Add hiring manager feedback, salary expectations, or notice period notes..."
                  className="nb-input mt-2.5 w-full p-3 text-xs"
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#1F2421] bg-[#FFFFFF] px-5 py-3">
          <span className="text-xs font-medium text-[#575E5A]">
            Source file: <span className="font-mono text-[#1F2421]">{candidate.fileName}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStatusChange(candidate.id, 'shortlisted')}
              className={`nb-btn px-3.5 py-1.5 text-xs ${
                candidate.status === 'shortlisted' ? 'bg-[#C7F0D2]' : 'bg-[#FFFFFF]'
              }`}
            >
              {candidate.status === 'shortlisted' ? '✓ Shortlisted' : 'Move to Shortlist'}
            </button>
            <button type="button" onClick={onClose} className="nb-btn bg-[#FFE885] px-4 py-1.5 text-xs">
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
