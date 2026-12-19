import React, { useState } from 'react';
import { Download, Copy, Check, GitCompare, Sparkles, ArrowLeft } from 'lucide-react';
import type { AnalyzedCandidate, RoleConfig } from '../types';

interface CompareViewProps {
  candidates: AnalyzedCandidate[];
  compareIds: string[];
  role: RoleConfig;
  onInspect: (candidate: AnalyzedCandidate) => void;
  onBackToScreen: () => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  candidates,
  compareIds,
  role,
  onInspect,
  onBackToScreen,
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Show explicitly compared candidates, or fall back to shortlisted, or top 3
  const selected =
    compareIds.length > 0
      ? candidates.filter((c) => compareIds.includes(c.id))
      : candidates.filter((c) => c.status === 'shortlisted').length > 0
      ? candidates.filter((c) => c.status === 'shortlisted')
      : candidates.slice(0, 3);

  const exportCSV = () => {
    const headers = [
      'Rank',
      'Name',
      'Headline',
      'Email',
      'Years Exp',
      'Overall Score',
      'Tier',
      'Status',
      'Matched Must-Haves',
      'Missing Must-Haves',
      'Executive Summary',
    ];
    const rows = candidates.map((c, idx) => [
      idx + 1,
      c.name,
      c.headline,
      c.email,
      c.yearsExperience,
      c.overallScore,
      c.tier,
      c.status,
      c.matchedMustHaves.join('; '),
      c.missingMustHaves.join('; '),
      c.executiveSummary.replace(/"/g, '""'),
    ]);

    const csvContent =
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell)}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${role.title.replace(/[^a-z0-9]+/gi, '_')}_Shortlist.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyExecutiveBrief = () => {
    const md = `# Hiring Shortlist: ${role.title}
**Total Screened:** ${candidates.length} | **Finalists Compared:** ${selected.length}

${selected
  .map(
    (c, i) => `## ${i + 1}. ${c.name} — ${c.overallScore}/100 (${c.tier})
- **Profile:** ${c.headline} (${c.yearsExperience} yrs, ${c.location})
- **Why Picked:** ${c.executiveSummary}
- **Top Strength:** ${c.strengths[0] || 'N/A'}
- **Key Risk to Probe:** ${c.gapsAndRisks[0] || 'None'}
- **Suggested Question:** ${c.interviewQuestions[0] || 'N/A'}`
  )
  .join('\n\n')}`;

    navigator.clipboard.writeText(md);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Header & Export Bar */}
      <div className="nb-card flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] p-4 sm:p-5">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-[#1F2421]" />
            <h2 className="font-display text-xl font-bold text-[#1F2421]">
              Shortlist &amp; Side-by-Side Comparison
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#575E5A]">
            {compareIds.length > 0
              ? `Comparing ${selected.length} selected candidates.`
              : candidates.some((c) => c.status === 'shortlisted')
              ? `Showing ${selected.length} shortlisted finalists.`
              : `Showing top ${selected.length} ranked picks (select Compare or Shortlist in Screening to customize).`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToScreen}
            className="nb-btn bg-[#FFFFFF] px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Screening
          </button>
          <button
            type="button"
            onClick={copyExecutiveBrief}
            className="nb-btn bg-[#E5D4FF] px-3.5 py-1.5 text-xs"
          >
            {copiedSummary ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedSummary ? 'Copied Brief!' : 'Copy Hiring Manager Brief'}
          </button>
          <button
            type="button"
            onClick={exportCSV}
            className="nb-btn bg-[#FFE885] px-3.5 py-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export All CSV
          </button>
        </div>
      </div>

      {/* Comparison Grid */}
      {selected.length === 0 ? (
        <div className="nb-card bg-[#FFFFFF] p-8 text-center">
          <p className="text-sm font-medium text-[#575E5A]">
            No candidates available to compare yet. Upload resumes in Resume Screening.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {selected.slice(0, 4).map((c) => (
            <div
              key={c.id}
              className="nb-card flex flex-col justify-between bg-[#FFFFFF] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-[#E5DFD5] pb-3">
                  <div>
                    <h3
                      onClick={() => onInspect(c)}
                      className="cursor-pointer font-display text-lg font-bold text-[#1F2421] hover:underline"
                    >
                      {c.name}
                    </h3>
                    <p className="text-xs text-[#575E5A]">
                      {c.headline} · <span className="font-mono">{c.yearsExperience} yrs</span>
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#1F2421] bg-[#C7F0D2] px-3 py-1 text-center shadow-[2px_2px_0px_#1F2421]">
                    <span className="font-mono text-lg font-bold text-[#1F2421]">
                      {c.overallScore}
                    </span>
                  </div>
                </div>

                {/* Dimensions */}
                <div className="mt-3 space-y-2">
                  {(
                    [
                      ['Technical', c.dimensions.technicalFit],
                      ['Experience', c.dimensions.experienceDepth],
                      ['Impact', c.dimensions.impactEvidence],
                      ['Domain', c.dimensions.domainCommunication],
                    ] as const
                  ).map(([label, val]) => (
                    <div key={label} className="flex items-center gap-2 text-xs">
                      <span className="w-20 font-medium text-[#575E5A]">{label}</span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#1F2421] bg-[#F3EFEA]">
                        <div
                          className="h-full bg-[#FFE885]"
                          style={{ width: `${val}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono font-bold">{val}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div>
                    <span className="font-bold uppercase tracking-wider text-[#146C2E]">
                      Top Strength
                    </span>
                    <p className="mt-0.5 text-[#1F2421]">{c.strengths[0]}</p>
                  </div>

                  <div>
                    <span className="font-bold uppercase tracking-wider text-[#9B1C1C]">
                      Primary Risk
                    </span>
                    <p className="mt-0.5 text-[#1F2421]">{c.gapsAndRisks[0]}</p>
                  </div>

                  <div>
                    <span className="font-bold uppercase tracking-wider text-[#575E5A]">
                      Must-Have Coverage
                    </span>
                    <p className="mt-0.5 font-mono text-[#1F2421]">
                      {c.matchedMustHaves.length}/{role.mustHaveSkills.length} matched
                      {c.missingMustHaves.length > 0 &&
                        ` (Missing: ${c.missingMustHaves.join(', ')})`}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onInspect(c)}
                className="nb-btn mt-4 w-full bg-[#E5D4FF] py-1.5 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Open X-Ray &amp; Outreach
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
