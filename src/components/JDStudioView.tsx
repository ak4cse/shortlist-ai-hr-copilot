import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Globe,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Megaphone,
} from 'lucide-react';
import type { GeneratedJobPosting, RoleConfig } from '../types';

interface JDStudioViewProps {
  role: RoleConfig;
  onUpdateRole: (updated: RoleConfig) => void;
  generatedJD: GeneratedJobPosting;
  onRegenerateJD: () => void;
  isGenerating: boolean;
}

export const JDStudioView: React.FC<JDStudioViewProps> = ({
  role,
  onUpdateRole,
  generatedJD,
  onRegenerateJD,
  isGenerating,
}) => {
  const [copiedMD, setCopiedMD] = useState(false);
  const [copiedHookIdx, setCopiedHookIdx] = useState<number | null>(null);

  const copyMarkdown = () => {
    navigator.clipboard.writeText(generatedJD.markdownReady);
    setCopiedMD(true);
    setTimeout(() => setCopiedMD(false), 1800);
  };

  const copyHook = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedHookIdx(idx);
    setTimeout(() => setCopiedHookIdx(null), 1800);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Raw JD & Role Inputs */}
      <section className="space-y-4 lg:col-span-5">
        <div className="nb-card bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#1F2421]">
              Role Brief &amp; Raw JD
            </h2>
            <span className="nb-badge bg-[#E5D4FF] px-2.5 py-0.5 text-[11px]">
              Input
            </span>
          </div>
          <p className="mt-1 text-xs text-[#575E5A]">
            Paste rough hiring-manager notes or an existing JD. Shortlist structures it into
            an inclusive posting and picks the highest-ROI job boards.
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                Job Title
              </label>
              <input
                type="text"
                value={role.title}
                onChange={(e) => onUpdateRole({ ...role, title: e.target.value })}
                className="nb-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                  Department
                </label>
                <input
                  type="text"
                  value={role.department}
                  onChange={(e) => onUpdateRole({ ...role, department: e.target.value })}
                  className="nb-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                  Work Mode
                </label>
                <select
                  value={role.locationType}
                  onChange={(e) =>
                    onUpdateRole({
                      ...role,
                      locationType: e.target.value as RoleConfig['locationType'],
                    })
                  }
                  className="nb-input w-full px-2.5 py-2 text-xs font-medium"
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                  Location
                </label>
                <input
                  type="text"
                  value={role.location}
                  onChange={(e) => onUpdateRole({ ...role, location: e.target.value })}
                  className="nb-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                  Compensation Band
                </label>
                <input
                  type="text"
                  value={role.compensation}
                  onChange={(e) => onUpdateRole({ ...role, compensation: e.target.value })}
                  placeholder="e.g. ₹35L – ₹50L + Equity"
                  className="nb-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#575E5A]">
                Raw Job Description / Notes
              </label>
              <textarea
                rows={9}
                value={role.rawJD}
                onChange={(e) => onUpdateRole({ ...role, rawJD: e.target.value })}
                className="nb-input w-full p-3 text-xs leading-relaxed"
                placeholder="Paste raw JD or bullet notes..."
              />
            </div>

            <button
              type="button"
              onClick={onRegenerateJD}
              disabled={isGenerating}
              className="nb-btn w-full bg-[#FFE885] py-2.5 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              {isGenerating
                ? 'Crafting Posting & Channel Plan...'
                : 'Generate Ready-to-Publish Posting'}
            </button>
          </div>
        </div>
      </section>

      {/* Right: Ready-to-Publish Posting + Platform Recommendations */}
      <section className="space-y-5 lg:col-span-7">
        {/* Inclusivity & Quality Audit */}
        <div className="nb-card bg-[#FFFFFF] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#1F2421]">
              JD Quality &amp; Inclusivity Audit
            </h3>
            <span className="nb-badge bg-[#C7F0D2] px-3 py-1 font-mono text-xs font-bold">
              Score: {generatedJD.inclusivityScore}/100
            </span>
          </div>
          <div className="mt-3 space-y-1.5">
            {generatedJD.auditItems.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 rounded-lg border border-[#1F2421]/20 px-3 py-2 text-xs ${
                  item.type === 'good' ? 'bg-[#C7F0D2]/30' : 'bg-[#FFE885]/45'
                }`}
              >
                {item.type === 'good' ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#146C2E]" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#92400E]" />
                )}
                <span className="text-[#1F2421]">{item.message}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ready-to-Publish Posting */}
        <div className="nb-card bg-[#FFFFFF] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD5] pb-3">
            <div>
              <span className="nb-badge bg-[#CBE7FF] px-2.5 py-0.5 text-[11px]">
                Ready to Publish
              </span>
              <h2 className="mt-1.5 font-display text-xl font-bold text-[#1F2421]">
                {generatedJD.headline}
              </h2>
              <p className="text-xs font-medium text-[#575E5A]">
                {generatedJD.subheadline}
              </p>
            </div>

            <button
              type="button"
              onClick={copyMarkdown}
              className="nb-btn bg-[#FFE885] px-3.5 py-1.5 text-xs"
            >
              {copiedMD ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedMD ? 'Copied Markdown!' : 'Copy Full Posting'}
            </button>
          </div>

          <div className="mt-4 space-y-4 text-xs leading-relaxed text-[#1F2421]">
            <p className="rounded-xl border border-[#1F2421]/20 bg-[#FAF8F5] p-3 text-sm font-medium">
              {generatedJD.hook}
            </p>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#575E5A]">
                About the Role
              </h4>
              <p className="mt-1">{generatedJD.mission}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#575E5A]">
                  What You&apos;ll Do
                </h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {generatedJD.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#575E5A]">
                  What You Bring
                </h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {generatedJD.requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#575E5A]">
                  Nice to Have
                </h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {generatedJD.niceToHaves.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#575E5A]">
                  Benefits &amp; Culture
                </h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {generatedJD.benefits.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="rounded-lg border-l-4 border-[#1F2421] bg-[#C7F0D2]/30 px-3 py-2 italic text-[#1F2421]">
              {generatedJD.inclusivityNote}
            </p>
          </div>
        </div>

        {/* Recommended Platforms */}
        <div className="nb-card bg-[#FFFFFF] p-5">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-[#1F2421]" />
            <h3 className="font-display text-base font-bold text-[#1F2421]">
              Recommended Platforms to Post On
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#575E5A]">
            Ranked by candidate quality &amp; audience fit for {role.seniority} {role.department} roles.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {generatedJD.platforms.map((p, idx) => (
              <div
                key={p.platform}
                className="nb-card-flat flex flex-col justify-between bg-[#FAF8F5] p-3.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#1F2421]">
                        {p.platform}
                      </h4>
                      <span className="text-[11px] font-medium text-[#575E5A]">
                        {p.category}
                      </span>
                    </div>
                    <span className="nb-badge bg-[#C7F0D2] px-2 py-0.5 font-mono text-[11px] font-bold">
                      {p.fitScore}% Fit
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#1F2421]">
                    {p.whyItFits}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-[#575E5A]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Globe className="h-3 w-3" /> {p.estimatedReach}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Clock className="h-3 w-3" /> {p.bestTimeToPost}
                    </span>
                    <span className="nb-badge bg-[#FFFFFF] px-1.5 py-0 text-[10px]">
                      {p.costTier}
                    </span>
                  </div>
                </div>

                <div className="mt-3 border-t border-[#E5DFD5] pt-2.5">
                  <p className="rounded-md border border-[#1F2421]/20 bg-[#FFFFFF] p-2 font-mono text-[11px] text-[#1F2421]">
                    {p.tailoredHook}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyHook(p.tailoredHook, idx)}
                    className="nb-btn mt-2 w-full bg-[#FFFFFF] py-1 text-[11px]"
                  >
                    {copiedHookIdx === idx ? (
                      <>
                        <Check className="h-3 w-3" /> Copied Hook!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Platform Post Hook
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
