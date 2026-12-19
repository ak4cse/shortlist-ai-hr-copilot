import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  Users,
  CheckCircle2,
  BookmarkCheck,
  TrendingUp,
  GitCompare,
  FileWarning,
} from 'lucide-react';
import { PRESET_ROLES } from './data/samples';
import type {
  AnalyzedCandidate,
  CandidateStatus,
  GeneratedJobPosting,
  RawResume,
  RoleConfig,
} from './types';
import { parseResumeFile } from './utils/fileParser';
import { analyzeResumeLocally, generateLocalJobPosting } from './services/localAnalyzer';
import { analyzeResumeWithGemini, generateJobPostingWithGemini } from './services/geminiService';
import { TopNav, type ActiveTab } from './components/TopNav';
import { RoleRubricPanel } from './components/RoleRubricPanel';
import { CandidateCard } from './components/CandidateCard';
import { CandidateXRayModal } from './components/CandidateXRayModal';
import { JDStudioView } from './components/JDStudioView';
import { CompareView } from './components/CompareView';
import { SettingsModal } from './components/SettingsModal';

type FilterTier = 'all' | 'top' | 'shortlisted' | 'hold' | 'pass';

const STORAGE_KEY = 'shortlist_app_state_v1';

interface PersistedState {
  presetKey: string;
  activeTab: ActiveTab;
  role: RoleConfig;
  resumes: RawResume[];
  candidateMeta: Record<string, { status: CandidateStatus; recruiterNotes: string }>;
  compareIds: string[];
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || !parsed.role || !Array.isArray(parsed.resumes)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function App() {
  const initialSaved = useMemo(() => loadPersistedState(), []);

  const [presetKey, setPresetKey] = useState<string>(
    initialSaved?.presetKey || 'fullstack_ai'
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>(
    initialSaved?.activeTab || 'screen'
  );
  const [role, setRole] = useState<RoleConfig>(
    initialSaved?.role || PRESET_ROLES.fullstack_ai.role
  );
  const [resumes, setResumes] = useState<RawResume[]>(
    initialSaved?.resumes || PRESET_ROLES.fullstack_ai.resumes
  );
  const [candidates, setCandidates] = useState<AnalyzedCandidate[]>(() => {
    const rList = initialSaved?.resumes || PRESET_ROLES.fullstack_ai.resumes;
    const rRole = initialSaved?.role || PRESET_ROLES.fullstack_ai.role;
    const meta = initialSaved?.candidateMeta || {};
    return rList
      .map((r) => {
        const analyzed = analyzeResumeLocally(r, rRole);
        if (meta[r.id]) {
          analyzed.status = meta[r.id].status;
          analyzed.recruiterNotes = meta[r.id].recruiterNotes;
        }
        return analyzed;
      })
      .sort((a, b) => b.overallScore - a.overallScore);
  });

  const [generatedJD, setGeneratedJD] = useState<GeneratedJobPosting>(() =>
    generateLocalJobPosting(initialSaved?.role || PRESET_ROLES.fullstack_ai.role)
  );

  const [geminiKey, setGeminiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('shortlist_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingJD, setIsGeneratingJD] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<FilterTier>('all');
  const [compareIds, setCompareIds] = useState<string[]>(
    initialSaved?.compareIds || []
  );
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  // Persist full workspace state to localStorage on every change
  useEffect(() => {
    try {
      const candidateMeta: Record<string, { status: CandidateStatus; recruiterNotes: string }> = {};
      for (const c of candidates) {
        if (c.status !== 'unreviewed' || c.recruiterNotes.trim().length > 0) {
          candidateMeta[c.id] = {
            status: c.status,
            recruiterNotes: c.recruiterNotes,
          };
        }
      }
      const payload: PersistedState = {
        presetKey,
        activeTab,
        role,
        resumes,
        candidateMeta,
        compareIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota/storage errors
    }
  }, [presetKey, activeTab, role, resumes, candidates, compareIds]);

  // Re-score locally whenever role rubric weights, skills, or minYears change
  // while preserving recruiter status & notes.
  useEffect(() => {
    setCandidates((prev) => {
      const prevMap = new Map(prev.map((c) => [c.id, c]));
      return resumes
        .map((r) => {
          const fresh = analyzeResumeLocally(r, role);
          const existing = prevMap.get(r.id);
          if (existing) {
            fresh.status = existing.status;
            fresh.recruiterNotes = existing.recruiterNotes;
          }
          return fresh;
        })
        .sort((a, b) => b.overallScore - a.overallScore);
    });
    setGeneratedJD(generateLocalJobPosting(role));
  }, [
    resumes,
    role.title,
    role.seniority,
    role.minYearsExperience,
    role.mustHaveSkills,
    role.niceToHaveSkills,
    role.weights,
    role.rawJD,
    role.compensation,
    role.location,
    role.locationType,
    role.department,
  ]);

  const handlePresetChange = (key: string) => {
    const preset = PRESET_ROLES[key];
    if (!preset) return;
    setPresetKey(key);
    setRole(preset.role);
    setResumes(preset.resumes);
    setCompareIds([]);
    setFilterTier('all');
    setSearchQuery('');
  };

  const handleSaveKey = (key: string) => {
    setGeminiKey(key);
    try {
      if (key) localStorage.setItem('shortlist_gemini_key', key);
      else localStorage.removeItem('shortlist_gemini_key');
    } catch {
      // ignore storage errors
    }
  };

  const handleFilesUpload = async (fileList: FileList) => {
    setUploadError(null);
    setIsAnalyzing(true);
    try {
      const files = Array.from(fileList);
      const parsed = await Promise.all(files.map((f) => parseResumeFile(f)));
      const valid = parsed.filter((p) => p.rawText.length > 20);
      if (valid.length === 0) {
        setUploadError('Could not extract readable text from the uploaded file(s).');
        setIsAnalyzing(false);
        return;
      }

      const uploadedNames = new Set(valid.map((v) => v.fileName.toLowerCase()));
      setResumes((prev) => [
        ...valid,
        ...prev.filter((r) => !uploadedNames.has(r.fileName.toLowerCase())),
      ]);

      if (geminiKey) {
        const analyzedNew = await Promise.all(
          valid.map((r) => analyzeResumeWithGemini(r, role, geminiKey))
        );
        setCandidates((prev) =>
          [
            ...analyzedNew,
            ...prev.filter((c) => !uploadedNames.has(c.fileName.toLowerCase())),
          ].sort((a, b) => b.overallScore - a.overallScore)
        );
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to parse one or more resume files.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePasteResume = async (name: string, text: string) => {
    const newRes: RawResume = {
      id: `paste_${Date.now()}`,
      fileName: name.endsWith('.txt') ? name : `${name}.txt`,
      fileType: 'txt',
      uploadedAt: new Date().toISOString(),
      rawText: text,
    };
    setResumes((prev) => [newRes, ...prev]);

    if (geminiKey) {
      setIsAnalyzing(true);
      const analyzed = await analyzeResumeWithGemini(newRes, role, geminiKey);
      setCandidates((prev) =>
        [analyzed, ...prev.filter((c) => c.id !== newRes.id)].sort(
          (a, b) => b.overallScore - a.overallScore
        )
      );
      setIsAnalyzing(false);
    }
  };

  const handleRunFullAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const prevMap = new Map(candidates.map((c) => [c.id, c]));
      const results = await Promise.all(
        resumes.map((r) =>
          geminiKey
            ? analyzeResumeWithGemini(r, role, geminiKey)
            : Promise.resolve(analyzeResumeLocally(r, role))
        )
      );
      const merged = results
        .map((c) => {
          const prev = prevMap.get(c.id);
          return prev ? { ...c, status: prev.status, recruiterNotes: prev.recruiterNotes } : c;
        })
        .sort((a, b) => b.overallScore - a.overallScore);
      setCandidates(merged);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRegenerateJD = async () => {
    setIsGeneratingJD(true);
    try {
      const posting = geminiKey
        ? await generateJobPostingWithGemini(role, geminiKey)
        : generateLocalJobPosting(role);
      setGeneratedJD(posting);
    } finally {
      setIsGeneratingJD(false);
    }
  };

  const handleStatusChange = (id: string, status: CandidateStatus) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  const handleNotesChange = (id: string, recruiterNotes: string) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, recruiterNotes } : c)));
  };

  const handleDeleteCandidate = (id: string) => {
    setResumes((prev) => prev.filter((r) => r.id !== id));
    setCompareIds((prev) => prev.filter((cid) => cid !== id));
    if (inspectedId === id) setInspectedId(null);
  };

  const handleClearAllResumes = () => {
    setResumes([]);
    setCompareIds([]);
    setInspectedId(null);
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 4
        ? [...prev.slice(1), id]
        : [...prev, id]
    );
  };

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return candidates.filter((c) => {
      if (filterTier === 'top' && c.tier !== 'Top Pick' && c.tier !== 'Strong Contender')
        return false;
      if (filterTier === 'shortlisted' && c.status !== 'shortlisted') return false;
      if (filterTier === 'hold' && c.status !== 'hold') return false;
      if (filterTier === 'pass' && c.tier !== 'Pass' && c.status !== 'rejected') return false;

      if (q) {
        const hay = `${c.name} ${c.headline} ${c.location} ${c.matchedMustHaves.join(' ')} ${c.bonusSkills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, filterTier, searchQuery]);

  const stats = useMemo(() => {
    const topCount = candidates.filter((c) => c.tier === 'Top Pick').length;
    const shortlistedCount = candidates.filter((c) => c.status === 'shortlisted').length;
    const avgScore =
      candidates.length > 0
        ? Math.round(candidates.reduce((acc, c) => acc + c.overallScore, 0) / candidates.length)
        : 0;
    return { topCount, shortlistedCount, avgScore };
  }, [candidates]);

  const inspectedCandidate = useMemo(
    () => candidates.find((c) => c.id === inspectedId) || null,
    [candidates, inspectedId]
  );

  return (
    <div className="min-h-screen pb-14">
      <TopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        shortlistCount={stats.shortlistedCount}
        compareCount={compareIds.length}
        geminiKeySet={Boolean(geminiKey)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        presetKey={presetKey}
        onPresetChange={handlePresetChange}
      />

      <main className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6">
        {activeTab === 'screen' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Sidebar: Upload + Role Rubric */}
            <div className="lg:col-span-4 xl:col-span-3">
              <RoleRubricPanel
                role={role}
                onUpdateRole={setRole}
                onFilesUpload={handleFilesUpload}
                onPasteResume={handlePasteResume}
                onRunAnalysis={handleRunFullAnalysis}
                onResetSamples={() => handlePresetChange(presetKey)}
                onClearAll={handleClearAllResumes}
                isAnalyzing={isAnalyzing}
                resumeCount={resumes.length}
              />
            </div>

            {/* Right Main: KPIs + Filter Bar + Ranked Candidates */}
            <div className="space-y-4 lg:col-span-8 xl:col-span-9">
              {uploadError && (
                <div className="nb-card flex items-center gap-2 bg-[#FFD0D0] px-4 py-2.5 text-xs font-semibold text-[#1F2421]">
                  <FileWarning className="h-4 w-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* KPI Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="nb-card-flat bg-[#FFFFFF] p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#575E5A]">
                    <span>Screened</span>
                    <Users className="h-4 w-4 text-[#1F2421]" />
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#1F2421]">
                    {candidates.length}
                  </p>
                </div>

                <div className="nb-card-flat bg-[#C7F0D2]/55 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1F2421]">
                    <span>Top Picks</span>
                    <Sparkles className="h-4 w-4 text-[#1F2421]" />
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#1F2421]">
                    {stats.topCount}
                  </p>
                </div>

                <div className="nb-card-flat bg-[#FFE885]/60 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1F2421]">
                    <span>Shortlisted</span>
                    <BookmarkCheck className="h-4 w-4 text-[#1F2421]" />
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#1F2421]">
                    {stats.shortlistedCount}
                  </p>
                </div>

                <div className="nb-card-flat bg-[#E5D4FF]/55 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1F2421]">
                    <span>Avg Fit Score</span>
                    <TrendingUp className="h-4 w-4 text-[#1F2421]" />
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#1F2421]">
                    {stats.avgScore}
                    <span className="text-xs font-normal text-[#575E5A]">/100</span>
                  </p>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="nb-card flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] p-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#575E5A]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by candidate name, skill, or location..."
                    className="nb-input w-full py-1.5 pr-3 pl-9 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', `All (${candidates.length})`],
                      ['top', 'Promising'],
                      ['shortlisted', `Shortlisted (${stats.shortlistedCount})`],
                      ['hold', 'On Hold'],
                      ['pass', 'Low Fit'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilterTier(key)}
                      className={`rounded-lg border border-[#1F2421] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        filterTier === key
                          ? 'bg-[#1F2421] text-[#FFFFFF]'
                          : 'bg-[#FAF8F5] text-[#1F2421] hover:bg-[#F3EFEA]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}

                  {compareIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('compare')}
                      className="nb-btn bg-[#C7F0D2] px-3 py-1 text-xs"
                    >
                      <GitCompare className="h-3.5 w-3.5" />
                      Compare ({compareIds.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Candidate Feed */}
              {filteredCandidates.length === 0 ? (
                <div className="nb-card bg-[#FFFFFF] p-10 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-[#575E5A]" />
                  <p className="mt-2 font-display text-base font-bold text-[#1F2421]">
                    No candidates match this filter
                  </p>
                  <p className="mt-1 text-xs text-[#575E5A]">
                    Try clearing your search query or switching back to &ldquo;All&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredCandidates.map((candidate) => {
                    const globalRank =
                      candidates.findIndex((c) => c.id === candidate.id) + 1;
                    return (
                      <CandidateCard
                        key={candidate.id}
                        candidate={candidate}
                        rank={globalRank}
                        isSelectedForCompare={compareIds.includes(candidate.id)}
                        onToggleCompare={handleToggleCompare}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDeleteCandidate}
                        onInspect={(c) => setInspectedId(c.id)}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'jd' && (
          <JDStudioView
            role={role}
            onUpdateRole={setRole}
            generatedJD={generatedJD}
            onRegenerateJD={handleRegenerateJD}
            isGenerating={isGeneratingJD}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            candidates={candidates}
            compareIds={compareIds}
            role={role}
            onInspect={(c) => setInspectedId(c.id)}
            onBackToScreen={() => setActiveTab('screen')}
          />
        )}
      </main>

      <CandidateXRayModal
        candidate={inspectedCandidate}
        role={role}
        onClose={() => setInspectedId(null)}
        onStatusChange={handleStatusChange}
        onNotesChange={handleNotesChange}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        geminiKey={geminiKey}
        onSaveKey={handleSaveKey}
      />
    </div>
  );
}

export default App;
