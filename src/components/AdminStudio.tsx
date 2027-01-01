import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Cloud,
  Database,
  Download,
  Edit3,
  Eye,
  FileJson,
  FolderKanban,
  Gamepad2,
  History,
  Lock,
  Palette,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  ContentStatus,
  ManagedCertification,
  ManagedJournalEntry,
  ManagedProject,
  ManagedSkill,
  TowerAmbiance,
  TowerSpaceId,
  usePortfolioStore,
} from '../store/PortfolioStore';
import { DomainId, Lang, Theme } from '../data/types';
import {
  AnalyticsSnapshot,
  loadAnalytics,
  resetLocalAnalytics,
  subscribeAnalytics,
} from '../services/analytics';

interface AdminStudioProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onOpenDynamicCv: () => void;
  onPreviewTheme?: (theme: Theme) => void;
}

type AdminTab =
  | 'overview'
  | 'certifications'
  | 'projects'
  | 'skills'
  | 'profile'
  | 'appearance'
  | 'journal'
  | 'missions'
  | 'analytics'
  | 'backup';

const STATUS_BADGE: Record<ContentStatus, string> = {
  published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  draft: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  archived: 'bg-ballet/15 text-ballet border-ballet/40/30',
};

export const AdminStudio: React.FC<AdminStudioProps> = ({ open, lang, onClose, onOpenDynamicCv, onPreviewTheme }) => {
  const store = usePortfolioStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [email, setEmail] = useState('rahmanidouae2005@gmail.com');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContentStatus>('all');
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot>(() => loadAnalytics());

  // Certification editor state
  const [editingCert, setEditingCert] = useState<ManagedCertification | null>(null);
  // Project editor state
  const [editingProj, setEditingProj] = useState<ManagedProject | null>(null);
  // Skill editor state
  const [editingSkill, setEditingSkill] = useState<ManagedSkill | null>(null);
  // DR Financial Times journal editor state
  const [editingJournal, setEditingJournal] = useState<ManagedJournalEntry | null>(null);
  // Profile editor state
  const [profileDraft, setProfileDraft] = useState(() => ({
    name: store.data.profile.name,
    roleFr: store.data.profile.role.fr,
    roleEn: store.data.profile.role.en,
    taglineFr: store.data.profile.tagline.fr,
    taglineEn: store.data.profile.tagline.en,
    availabilityFr: store.data.profile.availability.fr,
    availabilityEn: store.data.profile.availability.en,
    summaryFr: store.data.profile.summary.fr,
    summaryEn: store.data.profile.summary.en,
    email: store.data.profile.email,
    linkedin: store.data.profile.linkedin,
    github: store.data.profile.github,
  }));

  const [appearanceDraft, setAppearanceDraft] = useState(() => ({
    defaultTheme: store.data.siteSettings.defaultTheme || ('ballet' as Theme),
    customAccentHex: store.data.siteSettings.customAccentHex || '',
    enableAnimations: store.data.siteSettings.enableAnimations !== false,
    heroSloganFr:
      store.data.siteSettings.heroSlogan?.fr ||
      'Feminine energy. Financial intelligence. Limitless ambition.',
    heroSloganEn:
      store.data.siteSettings.heroSlogan?.en ||
      'Feminine energy. Financial intelligence. Limitless ambition.',
    heroSignatureFr:
      store.data.siteSettings.heroSignaturePhrase?.fr ||
      'Feminine energy. Financial intelligence. Limitless ambition.',
    heroSignatureEn:
      store.data.siteSettings.heroSignaturePhrase?.en ||
      'Feminine energy. Financial intelligence. Limitless ambition.',
    towerAmbiance: (store.data.siteSettings.towerAmbiance || 'morning') as TowerAmbiance,
    towerDefaultSpace: (store.data.siteSettings.towerDefaultSpace || 'lobby') as TowerSpaceId,
    towerTickerFr:
      store.data.siteSettings.towerTicker?.fr ||
      'DR HEADQUARTERS · ACTUARIAT & FINANCE QUANTITATIVE · STAGE PFE FÉV. 2027',
    towerTickerEn:
      store.data.siteSettings.towerTicker?.en ||
      'DR HEADQUARTERS · ACTUARIAL SCIENCE & QUANT FINANCE · PFE INTERNSHIP FEB 2027',
  }));

  const [importText, setImportText] = useState('');

  useEffect(() => {
    if (!open) return;
    setAnalytics(loadAnalytics());
    return subscribeAnalytics(setAnalytics);
  }, [open]);

  useEffect(() => {
    setProfileDraft({
      name: store.data.profile.name,
      roleFr: store.data.profile.role.fr,
      roleEn: store.data.profile.role.en,
      taglineFr: store.data.profile.tagline.fr,
      taglineEn: store.data.profile.tagline.en,
      availabilityFr: store.data.profile.availability.fr,
      availabilityEn: store.data.profile.availability.en,
      summaryFr: store.data.profile.summary.fr,
      summaryEn: store.data.profile.summary.en,
      email: store.data.profile.email,
      linkedin: store.data.profile.linkedin,
      github: store.data.profile.github,
    });
  }, [store.data.profile]);

  const showMsg = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback((cur) => (cur === msg ? null : cur)), 3200);
  };

  const filteredCerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.data.certifications.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.title.fr.toLowerCase().includes(q) ||
        c.title.en.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q)
      );
    });
  }, [store.data.certifications, search, statusFilter]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.data.projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.fr.toLowerCase().includes(q) ||
        p.title.en.toLowerCase().includes(q) ||
        p.organization.fr.toLowerCase().includes(q)
      );
    });
  }, [store.data.projects, search, statusFilter]);

  const draftCount = useMemo(() => {
    return (
      store.data.projects.filter((p) => p.status === 'draft').length +
      store.data.certifications.filter((c) => c.status === 'draft').length +
      store.data.skills.filter((s) => s.status === 'draft').length
    );
  }, [store.data]);

  // Ensure #admin is never indexed by search engines while open
  useEffect(() => {
    const meta = document.querySelector('meta[name="robots"]');
    if (!meta) return;
    if (open) {
      meta.setAttribute('content', 'noindex, nofollow');
    } else {
      meta.setAttribute('content', 'index, follow');
    }
    return () => {
      meta.setAttribute('content', 'index, follow');
    };
  }, [open]);

  if (!open) return null;

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    const res = await store.loginAdmin(email, password);
    setLoginBusy(false);
    if (!res.ok && res.error) showMsg(res.error);
  };

  const handleNewCert = () => {
    setEditingCert({
      id: 'cert-' + Date.now(),
      title: { fr: '', en: '' },
      issuer: '',
      platform: 'Coursera',
      date: String(new Date().getFullYear()),
      year: new Date().getFullYear(),
      domains: ['actuariat-risques'],
      summary: { fr: '', en: '' },
      status: 'published',
      displayOrder: store.data.certifications.length + 1,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert || !editingCert.title.fr.trim() || !editingCert.issuer.trim()) {
      showMsg('Veuillez renseigner le titre et l’organisme.');
      return;
    }
    const cleanCert: ManagedCertification = {
      ...editingCert,
      title: {
        fr: editingCert.title.fr.trim(),
        en: editingCert.title.en.trim() || editingCert.title.fr.trim(),
      },
      summary: {
        fr: editingCert.summary.fr.trim(),
        en: editingCert.summary.en.trim() || editingCert.summary.fr.trim(),
      },
    };
    const res = await store.upsertCertification(cleanCert);
    if (res.ok) {
      showMsg('Certification enregistrée et synchronisée en temps réel.');
      setEditingCert(null);
    } else if (res.error) {
      showMsg(res.error);
    }
  };

  const handleNewProject = () => {
    setEditingProj({
      id: 'proj-' + Date.now(),
      kind: 'project',
      featured: false,
      title: { fr: '', en: '' },
      organization: { fr: 'EMSI Tanger', en: 'EMSI Tangier' },
      period: { fr: '2026', en: '2026' },
      year: 2026,
      domains: ['actuariat-risques'],
      tools: ['Python', 'Excel'],
      tagline: { fr: '', en: '' },
      context: { fr: '', en: '' },
      objectives: { fr: ['Analyser et modéliser les risques'], en: ['Analyze and model financial risks'] },
      methodology: { fr: ['Approche quantitative structurée'], en: ['Structured quantitative methodology'] },
      dataUsed: { fr: 'Données financières et actuarielles', en: 'Financial and actuarial datasets' },
      modelsAndAnalyses: { fr: ['Modélisation analytique'], en: ['Analytical modeling'] },
      results: { fr: '', en: '' },
      resultsNote: { fr: 'Projet académique / professionnel vérifié', en: 'Verified academic / professional project' },
      vizType: 'tmsa-pipeline',
      skillsDemonstrated: { fr: ['Analyse financière'], en: ['Financial analysis'] },
      limitsAndPerspectives: { fr: 'Extensible à d’autres portefeuilles.', en: 'Extensible to additional portfolios.' },
      status: 'published',
      displayOrder: store.data.projects.length + 1,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProj || !editingProj.title.fr.trim()) {
      showMsg('Veuillez renseigner le titre du projet.');
      return;
    }
    const clean: ManagedProject = {
      ...editingProj,
      title: { fr: editingProj.title.fr.trim(), en: editingProj.title.en.trim() || editingProj.title.fr.trim() },
      organization: {
        fr: editingProj.organization.fr.trim() || 'Douae Rahmani',
        en: editingProj.organization.en.trim() || editingProj.organization.fr.trim() || 'Douae Rahmani',
      },
      tagline: { fr: editingProj.tagline.fr.trim(), en: editingProj.tagline.en.trim() || editingProj.tagline.fr.trim() },
      context: { fr: editingProj.context.fr.trim(), en: editingProj.context.en.trim() || editingProj.context.fr.trim() },
      results: { fr: editingProj.results.fr.trim(), en: editingProj.results.en.trim() || editingProj.results.fr.trim() },
    };
    const res = await store.upsertProject(clean);
    if (res.ok) {
      showMsg('Projet enregistré et propagé en temps réel.');
      setEditingProj(null);
    } else if (res.error) {
      showMsg(res.error);
    }
  };

  const handleNewSkill = () => {
    setEditingSkill({
      id: 'skill-' + Date.now(),
      domainId: 'actuariat-risques',
      name: { fr: '', en: '' },
      description: { fr: '', en: '' },
      proof: { fr: '', en: '' },
      tools: ['Python'],
      projectIds: [],
      certificationIds: [],
      status: 'published',
      displayOrder: store.data.skills.length + 1,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.name.fr.trim()) return;
    const clean: ManagedSkill = {
      ...editingSkill,
      name: { fr: editingSkill.name.fr.trim(), en: editingSkill.name.en.trim() || editingSkill.name.fr.trim() },
      description: {
        fr: editingSkill.description.fr.trim(),
        en: editingSkill.description.en.trim() || editingSkill.description.fr.trim(),
      },
      proof: {
        fr: editingSkill.proof.fr.trim(),
        en: editingSkill.proof.en.trim() || editingSkill.proof.fr.trim(),
      },
    };
    const res = await store.upsertSkill(clean);
    if (res.ok) {
      showMsg('Compétence enregistrée et synchronisée.');
      setEditingSkill(null);
    }
  };

  const handleDownloadBackup = () => {
    const json = store.exportJsonBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'douae-portfolio-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showMsg('Sauvegarde JSON téléchargée.');
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-midnight-950/85 backdrop-blur-md p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="DR Admin Studio"
      data-testid="admin-studio-modal"
    >
      <div className="w-full max-w-6xl h-[92vh] rounded-2xl border border-ballet/25/70 bg-midnight-950 text-ivory shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-midnight-700 bg-midnight-900/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sigpink/20 to-burgundy/20 border border-sigpink/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-sigpink" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-base sm:text-lg tracking-tight text-white">
                  DR Admin Studio
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border border-sigpink/30 bg-sigpink/10 text-sigpink">
                  Single Source of Truth
                </span>
              </div>
              <p className="text-[11px] text-ballet/75">
                {store.syncMode === 'supabase'
                  ? 'Supabase PostgreSQL · Realtime & RLS actifs'
                  : 'Mode local (connectez Supabase pour la synchro multi-appareils & Auth serveur)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border ' +
                (store.connectionStatus === 'connected'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300')
              }
            >
              <Cloud className="w-3.5 h-3.5" />
              {store.connectionStatus === 'connected' ? 'Realtime OK' : store.connectionStatus}
            </span>
            {store.isAdminAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={onOpenDynamicCv}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-ballet/25 bg-midnight-800/80 hover:border-ballet/50 text-pearl transition"
                >
                  <Eye className="w-3.5 h-3.5 text-sigpink" />
                  {lang === 'fr' ? 'Aperçu CV' : 'CV Preview'}
                </button>
                <button
                  type="button"
                  onClick={() => void store.logoutAdmin()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-ballet/25 hover:border-rose-400/50 text-ballet hover:text-rose-300 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{lang === 'fr' ? 'Déconnexion' : 'Sign out'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer DR Admin Studio"
              className="p-2 rounded-lg border border-ballet/25/80 hover:border-ballet/40 text-ballet hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {feedback && (
          <div className="px-6 py-2 bg-sigpink/15 border-b border-sigpink/30 text-pearl text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sigpink shrink-0" />
            {feedback}
          </div>
        )}

        {/* Auth Gate */}
        {!store.isAdminAuthenticated ? (
          <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl border border-midnight-700 bg-midnight-900/80 p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-sigpink/15 border border-sigpink/30 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-sigpink" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">
                    {lang === 'fr' ? 'Authentification Administrateur' : 'Administrator Sign-In'}
                  </h3>
                  <p className="text-xs text-ballet/75">
                    {lang === 'fr'
                      ? 'Accès réservé à Douae Rahmani · Les visiteurs publics restent en lecture seule.'
                      : 'Restricted to Douae Rahmani · Public visitors have read-only access.'}
                  </p>
                </div>
              </div>

              {store.syncMode === 'supabase' ? (
                <form onSubmit={handleSupabaseLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs text-ballet/75 mb-1">Email Supabase Auth</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3.5 py-2.5 text-sm text-white focus:border-ballet focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ballet/75 mb-1">Mot de passe</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3.5 py-2.5 text-sm text-white focus:border-ballet focus:outline-none"
                    />
                  </div>
                  {store.authError && (
                    <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                      {store.authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={loginBusy}
                    className="w-full py-2.5 rounded-xl bg-sigpink hover:bg-ballet text-midnight-950 font-semibold text-sm transition disabled:opacity-50"
                  >
                    {loginBusy ? 'Connexion...' : 'Se connecter via Supabase Auth'}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 leading-relaxed">
                    <strong>Mode local actif :</strong> les variables <code className="font-mono">VITE_SUPABASE_URL</code> et{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> ne sont pas encore configurées. Vos
                    modifications se synchronisent immédiatement entre onglets sur ce navigateur via{' '}
                    <code className="font-mono">BroadcastChannel + localStorage</code>. Suivez{' '}
                    <code className="font-mono">docs/supabase-setup.md</code> pour activer Supabase Auth + PostgreSQL RLS.
                  </div>
                  <button
                    type="button"
                    data-testid="admin-local-login-btn"
                    onClick={() => {
                      const res = store.loginLocalSandbox();
                      if (res.ok) showMsg('Session administrateur locale ouverte.');
                    }}
                    className="w-full py-2.5 rounded-xl bg-sigpink hover:bg-ballet text-midnight-950 font-semibold text-sm transition flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {lang === 'fr'
                      ? 'Ouvrir DR Admin Studio (Mode Démo Local)'
                      : 'Open DR Admin Studio (Local Demo Mode)'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            {/* Sidebar Navigation */}
            <nav className="md:w-56 border-b md:border-b-0 md:border-r border-midnight-700 bg-midnight-900/50 p-2.5 flex md:flex-col gap-1 overflow-x-auto shrink-0">
              {(
                [
                  { id: 'overview', label: 'Vue d’ensemble', icon: BarChart3 },
                  { id: 'certifications', label: 'Certifications', icon: Award, badge: store.data.certifications.length },
                  { id: 'projects', label: 'Projets & X-Ray', icon: FolderKanban, badge: store.data.projects.length },
                  { id: 'journal', label: 'DR Financial Times', icon: FileJson, badge: (store.data.journal || []).length },
                  { id: 'skills', label: 'Compétences', icon: Sparkles, badge: store.data.skills.length },
                  { id: 'profile', label: 'Profil & Parcours', icon: User },
                  { id: 'appearance', label: 'Apparence & Identité', icon: Palette },
                  { id: 'missions', label: 'Missions ↔ Projets', icon: Gamepad2 },
                  { id: 'analytics', label: 'Analytics Réels', icon: Activity },
                  { id: 'backup', label: 'Historique & Backup', icon: History },
                ] as { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={'admin-tab-' + item.id}
                    onClick={() => {
                      setTab(item.id);
                      setSearch('');
                    }}
                    className={
                      'flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ' +
                      (active
                        ? 'bg-rosegold/20 text-ivory border border-rosegold/45'
                        : 'text-ballet/75 hover:text-ivory hover:bg-midnight-800/60 border border-transparent')
                    }
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </span>
                    {typeof item.badge === 'number' && (
                      <span className="px-1.5 py-0.5 rounded-md bg-midnight-800 text-[10px] font-mono text-ballet">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Main Panel */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* TAB: OVERVIEW */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-xl text-white">Tableau de bord central</h3>
                      <p className="text-xs text-ballet/75">
                        Connecté en tant que <span className="text-sigpink font-mono">{store.adminEmail}</span> · Dernière synchro :{' '}
                        {new Date(store.data.lastSyncedAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void store.resyncNow()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ballet/25 bg-midnight-900 hover:border-ballet/50 text-xs text-pearl transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-sigpink" />
                      Resynchroniser
                    </button>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/70 p-4">
                      <div className="flex items-center justify-between text-xs text-ballet/75">
                        <span>Projets publiés</span>
                        <Briefcase className="w-4 h-4 text-sigpink" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-white">{store.publishedProjects.length}</p>
                      <p className="text-[11px] text-ballet/55 mt-0.5">sur {store.data.projects.length} au total</p>
                    </div>
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/70 p-4">
                      <div className="flex items-center justify-between text-xs text-ballet/75">
                        <span>Certifications</span>
                        <Award className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-white">{store.publishedCertifications.length}</p>
                      <p className="text-[11px] text-ballet/55 mt-0.5">synchronisées mur 3D & CV</p>
                    </div>
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/70 p-4">
                      <div className="flex items-center justify-between text-xs text-ballet/75">
                        <span>Compétences</span>
                        <Sparkles className="w-4 h-4 text-indigo-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-white">{store.publishedSkills.length}</p>
                      <p className="text-[11px] text-ballet/55 mt-0.5">{store.data.domains.length} domaines clés</p>
                    </div>
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/70 p-4">
                      <div className="flex items-center justify-between text-xs text-ballet/75">
                        <span>Brouillons protégés</span>
                        <Clock className="w-4 h-4 text-amber-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-white">{draftCount}</p>
                      <p className="text-[11px] text-ballet/55 mt-0.5">invisibles du public</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-3">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-ballet/75">
                      Dernières modifications (Audit Trail)
                    </h4>
                    <div className="divide-y divide-midnight-700/80">
                      {store.data.versions.slice(0, 6).map((v) => (
                        <div key={v.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-1.5 py-0.5 rounded bg-midnight-800 font-mono text-[10px] uppercase text-sigpink">
                              {v.action}
                            </span>
                            <span className="text-pearl truncate">{v.summary}</span>
                          </div>
                          <span className="text-[11px] font-mono text-ballet/55 shrink-0">
                            {new Date(v.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: CERTIFICATIONS */}
              {tab === 'certifications' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Gestion des Certifications</h3>
                      <p className="text-xs text-ballet/75">
                        Toute publication met à jour simultanément les compteurs, la timeline, le mur 3D, le CV dynamique et Ask Douae.
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-add-cert-btn"
                      onClick={handleNewCert}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sigpink hover:bg-ballet text-midnight-950 font-semibold text-xs transition"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter une certification
                    </button>
                  </div>

                  {/* Search & Filter */}
                  <div className="flex flex-wrap gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="w-3.5 h-3.5 text-ballet/75 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Rechercher une certification..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-midnight-700 bg-midnight-900 text-xs text-white focus:border-ballet focus:outline-none"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | ContentStatus)}
                      className="px-3 py-2 rounded-xl border border-midnight-700 bg-midnight-900 text-xs text-pearl"
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="published">Publiées</option>
                      <option value="draft">Brouillons</option>
                      <option value="archived">Archivées</option>
                    </select>
                  </div>

                  {/* Certification Editor Form */}
                  {editingCert && (
                    <form
                      onSubmit={handleSaveCert}
                      data-testid="cert-editor-form"
                      className="rounded-2xl border border-sigpink/40 bg-midnight-900/90 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-pearl">
                          Éditeur de certification (Prévisualisation & Publication)
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditingCert(null)}
                          className="text-xs text-ballet/75 hover:text-white"
                        >
                          Annuler
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-ballet/75 mb-1">Titre (FR) *</label>
                          <input
                            data-testid="cert-title-fr"
                            type="text"
                            required
                            value={editingCert.title.fr}
                            onChange={(e) =>
                              setEditingCert({
                                ...editingCert,
                                title: { ...editingCert.title, fr: e.target.value },
                              })
                            }
                            placeholder="Ex: CFA Level I — Quantitative Methods"
                            className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-ballet/75 mb-1">Title (EN)</label>
                          <input
                            data-testid="cert-title-en"
                            type="text"
                            value={editingCert.title.en}
                            onChange={(e) =>
                              setEditingCert({
                                ...editingCert,
                                title: { ...editingCert.title, en: e.target.value },
                              })
                            }
                            placeholder="Optional English title"
                            className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-ballet/75 mb-1">Organisme émetteur *</label>
                          <input
                            data-testid="cert-issuer"
                            type="text"
                            required
                            value={editingCert.issuer}
                            onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })}
                            placeholder="Ex: IBM, Coursera, Institut des Actuaires"
                            className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] text-ballet/75 mb-1">Date / Année</label>
                            <input
                              data-testid="cert-date"
                              type="text"
                              value={editingCert.date || ''}
                              onChange={(e) =>
                                setEditingCert({
                                  ...editingCert,
                                  date: e.target.value,
                                  year: parseInt(e.target.value.replace(/\D/g, '').slice(0, 4), 10) || 2026,
                                })
                              }
                              placeholder="2026"
                              className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-ballet/75 mb-1">Statut</label>
                            <select
                              data-testid="cert-status"
                              value={editingCert.status}
                              onChange={(e) =>
                                setEditingCert({ ...editingCert, status: e.target.value as ContentStatus })
                              }
                              className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                            >
                              <option value="published">Publiée</option>
                              <option value="draft">Brouillon</option>
                              <option value="archived">Archivée</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] text-ballet/75 mb-1">Résumé analytique (FR)</label>
                        <textarea
                          data-testid="cert-summary-fr"
                          rows={2}
                          value={editingCert.summary.fr}
                          onChange={(e) =>
                            setEditingCert({
                              ...editingCert,
                              summary: { ...editingCert.summary, fr: e.target.value },
                            })
                          }
                          placeholder="Compétences validées par cette certification..."
                          className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                      </div>

                      {/* Live Preview Card */}
                      <div className="rounded-xl border border-midnight-700 bg-midnight-950/70 p-3">
                        <p className="text-[10px] font-mono uppercase text-ballet/55 mb-1">Aperçu avant publication</p>
                        <p className="text-sm font-semibold text-white">
                          {editingCert.title.fr || 'Titre de la certification'}
                        </p>
                        <p className="text-xs text-sigpink">
                          {editingCert.issuer || 'Organisme'} · {editingCert.date || '2026'}
                        </p>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="submit"
                          data-testid="cert-save-btn"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-midnight-950 font-semibold text-xs transition"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Enregistrer & Publier
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Certifications List */}
                  <div className="space-y-2.5">
                    {filteredCerts.map((cert) => (
                      <div
                        key={cert.id}
                        data-testid={'admin-cert-row-' + cert.id}
                        className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-white">{cert.title.fr}</span>
                            <span
                              className={
                                'px-2 py-0.5 rounded-full text-[10px] font-mono border ' + STATUS_BADGE[cert.status]
                              }
                            >
                              {cert.status}
                            </span>
                          </div>
                          <p className="text-xs text-ballet/75 mt-0.5">
                            {cert.issuer} {cert.platform ? '· ' + cert.platform : ''} {cert.date ? '· ' + cert.date : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={'Monter ' + cert.title.fr}
                            title="Monter"
                            onClick={() => void store.reorderCertifications(cert.id, 'up').then(() => showMsg('Ordre mis à jour.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-ivory transition"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={'Descendre ' + cert.title.fr}
                            title="Descendre"
                            onClick={() => void store.reorderCertifications(cert.id, 'down').then(() => showMsg('Ordre mis à jour.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-ivory transition"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={(cert.status === 'archived' ? 'Désarchiver ' : 'Archiver ') + cert.title.fr}
                            title={cert.status === 'archived' ? 'Désarchiver' : 'Archiver'}
                            onClick={() => void store.toggleArchiveCertification(cert.id).then(() => showMsg(cert.status === 'archived' ? 'Certification republiée.' : 'Certification archivée.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-champagne/60 text-ballet/80 hover:text-champagne transition"
                          >
                            {cert.status === 'archived' ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            aria-label={'Modifier ' + cert.title.fr}
                            onClick={() => setEditingCert(cert)}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-sigpink transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={'Supprimer ' + cert.title.fr}
                            onClick={() => void store.deleteCertification(cert.id).then(() => showMsg('Certification supprimée.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-rose-400/60 text-ballet/80 hover:text-rose-300 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: PROJECTS */}
              {tab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Gestion des Projets & Études de Cas</h3>
                      <p className="text-xs text-ballet/75">
                        Ajout, modification, publication ou archivage propagés au Portfolio, Bureau 3D, Jeu, CV et Assistant.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleNewProject}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sigpink hover:bg-ballet text-midnight-950 font-semibold text-xs transition"
                    >
                      <Plus className="w-4 h-4" />
                      Nouveau projet
                    </button>
                  </div>

                  {editingProj && (
                    <form
                      onSubmit={handleSaveProject}
                      className="rounded-2xl border border-sigpink/40 bg-midnight-900/90 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-pearl">Éditeur de projet</h4>
                        <button type="button" onClick={() => setEditingProj(null)} className="text-xs text-ballet/75">
                          Annuler
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Titre (FR) *"
                          value={editingProj.title.fr}
                          onChange={(e) =>
                            setEditingProj({ ...editingProj, title: { ...editingProj.title, fr: e.target.value } })
                          }
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Title (EN)"
                          value={editingProj.title.en}
                          onChange={(e) =>
                            setEditingProj({ ...editingProj, title: { ...editingProj.title, en: e.target.value } })
                          }
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Organisation (FR)"
                          value={editingProj.organization.fr}
                          onChange={(e) =>
                            setEditingProj({
                              ...editingProj,
                              organization: { fr: e.target.value, en: e.target.value },
                            })
                          }
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={editingProj.year}
                            onChange={(e) => setEditingProj({ ...editingProj, year: Number(e.target.value) || 2026 })}
                            className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                          />
                          <select
                            value={editingProj.status}
                            onChange={(e) =>
                              setEditingProj({ ...editingProj, status: e.target.value as ContentStatus })
                            }
                            className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                          >
                            <option value="published">Publié</option>
                            <option value="draft">Brouillon</option>
                            <option value="archived">Archivé</option>
                          </select>
                        </div>
                        <input
                          type="text"
                          placeholder="Outils (séparés par virgule : Python, Excel, R)"
                          value={editingProj.tools.join(', ')}
                          onChange={(e) =>
                            setEditingProj({
                              ...editingProj,
                              tools: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                            })
                          }
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="url"
                          placeholder="Lien GitHub ou Démo (optionnel)"
                          value={editingProj.githubUrl || ''}
                          onChange={(e) => setEditingProj({ ...editingProj, githubUrl: e.target.value })}
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Accroche courte (FR)"
                        value={editingProj.tagline.fr}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, tagline: { ...editingProj.tagline, fr: e.target.value } })
                        }
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        placeholder="Résultats obtenus (FR)"
                        value={editingProj.results.fr}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, results: { ...editingProj.results, fr: e.target.value } })
                        }
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-midnight-950 font-semibold text-xs"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Enregistrer le projet
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {filteredProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-white">{proj.title.fr}</span>
                            <span className={'px-2 py-0.5 rounded-full text-[10px] font-mono border ' + STATUS_BADGE[proj.status]}>
                              {proj.status}
                            </span>
                          </div>
                          <p className="text-xs text-ballet/75 mt-0.5">
                            {proj.organization.fr} · {proj.period.fr} · {proj.tools.join(', ')}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={'Monter ' + proj.title.fr}
                            title="Monter"
                            onClick={() => void store.reorderProjects(proj.id, 'up').then(() => showMsg('Ordre des projets mis à jour.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-ivory transition"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={'Descendre ' + proj.title.fr}
                            title="Descendre"
                            onClick={() => void store.reorderProjects(proj.id, 'down').then(() => showMsg('Ordre des projets mis à jour.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-ivory transition"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={(proj.status === 'archived' ? 'Désarchiver ' : 'Archiver ') + proj.title.fr}
                            title={proj.status === 'archived' ? 'Désarchiver' : 'Archiver'}
                            onClick={() => void store.toggleArchiveProject(proj.id).then(() => showMsg(proj.status === 'archived' ? 'Projet republié.' : 'Projet archivé.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-champagne/60 text-ballet/80 hover:text-champagne transition"
                          >
                            {proj.status === 'archived' ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            aria-label={'Modifier ' + proj.title.fr}
                            onClick={() => setEditingProj(proj)}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-sigpink transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={'Supprimer ' + proj.title.fr}
                            onClick={() => void store.deleteProject(proj.id).then(() => showMsg('Projet supprimé.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-rose-400/60 text-ballet/80 hover:text-rose-300 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: SKILLS */}
              {tab === 'skills' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-white">Compétences ({store.data.skills.length})</h3>
                    <button
                      type="button"
                      onClick={handleNewSkill}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sigpink text-midnight-950 font-semibold text-xs"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter
                    </button>
                  </div>

                  {editingSkill && (
                    <form onSubmit={handleSaveSkill} className="rounded-2xl border border-sigpink/40 bg-midnight-900 p-4 space-y-3">
                      <div className="grid sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Nom compétence (FR) *"
                          value={editingSkill.name.fr}
                          onChange={(e) =>
                            setEditingSkill({ ...editingSkill, name: { ...editingSkill.name, fr: e.target.value } })
                          }
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        />
                        <select
                          value={editingSkill.domainId}
                          onChange={(e) => setEditingSkill({ ...editingSkill, domainId: e.target.value as DomainId })}
                          className="rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                        >
                          {store.data.domains.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.label.fr}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Description courte (FR)"
                        value={editingSkill.description.fr}
                        onChange={(e) =>
                          setEditingSkill({
                            ...editingSkill,
                            description: { ...editingSkill.description, fr: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingSkill(null)} className="px-3 py-1.5 text-xs text-ballet/75">
                          Annuler
                        </button>
                        <button type="submit" className="px-4 py-1.5 rounded-xl bg-emerald-500 text-midnight-950 font-semibold text-xs">
                          Enregistrer
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {store.data.skills.map((sk) => (
                      <div key={sk.id} className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{sk.name.fr}</p>
                          <p className="text-[11px] text-ballet/75 truncate">{sk.tools.join(', ')}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={'Monter ' + sk.name.fr}
                            title="Monter"
                            onClick={() => void store.reorderSkills(sk.id, 'up').then(() => showMsg('Ordre des compétences mis à jour.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-ivory transition"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={'Descendre ' + sk.name.fr}
                            title="Descendre"
                            onClick={() => void store.reorderSkills(sk.id, 'down').then(() => showMsg('Ordre des compétences mis à jour.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-sigpink/60 text-ballet/80 hover:text-ivory transition"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={(sk.status === 'archived' ? 'Désarchiver ' : 'Archiver ') + sk.name.fr}
                            title={sk.status === 'archived' ? 'Désarchiver' : 'Archiver'}
                            onClick={() => void store.toggleArchiveSkill(sk.id).then(() => showMsg(sk.status === 'archived' ? 'Compétence republiée.' : 'Compétence archivée.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 hover:border-champagne/60 text-ballet/80 hover:text-champagne transition"
                          >
                            {sk.status === 'archived' ? <ArchiveRestore className="w-3 h-3" /> : <Archive className="w-3 h-3" />}
                          </button>
                          <button type="button" aria-label={'Modifier ' + sk.name.fr} onClick={() => setEditingSkill(sk)} className="p-1.5 rounded-lg border border-ballet/20 text-ballet/80 hover:text-sigpink">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={'Supprimer ' + sk.name.fr}
                            onClick={() => void store.deleteSkill(sk.id).then(() => showMsg('Compétence supprimée.'))}
                            className="p-1.5 rounded-lg border border-ballet/20 text-ballet/80 hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: PROFILE */}
              {tab === 'profile' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await store.updateProfile({
                      name: profileDraft.name,
                      role: { fr: profileDraft.roleFr, en: profileDraft.roleEn },
                      tagline: { fr: profileDraft.taglineFr, en: profileDraft.taglineEn },
                      availability: { fr: profileDraft.availabilityFr, en: profileDraft.availabilityEn },
                      summary: { fr: profileDraft.summaryFr, en: profileDraft.summaryEn },
                      email: profileDraft.email,
                      linkedin: profileDraft.linkedin,
                      github: profileDraft.github,
                    });
                    if (res.ok) showMsg('Profil mis à jour sur tout le site & le CV dynamique.');
                  }}
                  className="space-y-4"
                >
                  <h3 className="font-display font-bold text-lg text-white">Profil Public & Disponibilité</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-ballet/75 mb-1">Nom complet</label>
                      <input
                        type="text"
                        value={profileDraft.name}
                        onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-ballet/75 mb-1">Email professionnel</label>
                      <input
                        type="email"
                        value={profileDraft.email}
                        onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-ballet/75 mb-1">Titre professionnel (FR)</label>
                      <input
                        type="text"
                        value={profileDraft.roleFr}
                        onChange={(e) => setProfileDraft({ ...profileDraft, roleFr: e.target.value })}
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-ballet/75 mb-1">Professional Title (EN)</label>
                      <input
                        type="text"
                        value={profileDraft.roleEn}
                        onChange={(e) => setProfileDraft({ ...profileDraft, roleEn: e.target.value })}
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-ballet/75 mb-1">Disponibilité (FR)</label>
                      <input
                        type="text"
                        value={profileDraft.availabilityFr}
                        onChange={(e) => setProfileDraft({ ...profileDraft, availabilityFr: e.target.value })}
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-ballet/75 mb-1">Availability (EN)</label>
                      <input
                        type="text"
                        value={profileDraft.availabilityEn}
                        onChange={(e) => setProfileDraft({ ...profileDraft, availabilityEn: e.target.value })}
                        className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-ballet/75 mb-1">Biographie (FR)</label>
                    <textarea
                      rows={3}
                      value={profileDraft.summaryFr}
                      onChange={(e) => setProfileDraft({ ...profileDraft, summaryFr: e.target.value })}
                      className="w-full rounded-xl border border-ballet/25 bg-midnight-900 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sigpink hover:bg-ballet text-midnight-950 font-semibold text-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Publier les modifications du profil
                  </button>
                </form>
              )}

              {/* TAB: MISSIONS <-> PROJECTS */}
              {tab === 'missions' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">Associations Missions ↔ Projets Réels</h3>
                    <p className="text-xs text-ballet/75">
                      Définissez quels projets authentiques de votre portfolio s’affichent dans chaque mission de « A Day With Douae ».
                    </p>
                  </div>
                  <div className="space-y-3">
                    {store.data.missionProjects.map((mp) => (
                      <div key={mp.missionId} className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-2.5">
                        <p className="text-sm font-semibold text-white">{mp.missionTitle.fr}</p>
                        <div className="flex flex-wrap gap-2">
                          {store.publishedProjects.map((proj) => {
                            const linked = mp.projectIds.includes(proj.id);
                            return (
                              <button
                                key={proj.id}
                                type="button"
                                onClick={() => {
                                  const nextIds = linked
                                    ? mp.projectIds.filter((id) => id !== proj.id)
                                    : [...mp.projectIds, proj.id];
                                  void store.updateMissionProjects(mp.missionId, nextIds).then(() => showMsg('Association mise à jour.'));
                                }}
                                className={
                                  'px-2.5 py-1 rounded-lg text-xs border transition ' +
                                  (linked
                                    ? 'border-ballet/60 bg-sigpink/15 text-pearl'
                                    : 'border-ballet/25 bg-midnight-950 text-ballet/75 hover:text-pearl')
                                }
                              >
                                {linked ? '✓ ' : '+ '}
                                {proj.title.fr}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: REAL ANALYTICS */}
              {tab === 'analytics' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Analytics Réels (Respect de la vie privée)</h3>
                      <p className="text-xs text-ballet/75">
                        Compteurs strictement réels (aucune donnée inventée).{' '}
                        {store.syncMode === 'local'
                          ? 'Stockage local sur ce navigateur jusqu’à connexion Supabase.'
                          : 'Agrégés via public.analytics_events.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        resetLocalAnalytics();
                        setAnalytics(loadAnalytics());
                        showMsg('Compteurs locaux réinitialisés.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ballet/25 text-xs text-ballet hover:text-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Réinitialiser
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {[
                      { label: 'Visites', val: analytics.visits },
                      { label: 'Jeux lancés', val: analytics.gameLaunches },
                      { label: 'Missions finies', val: analytics.missionsCompleted },
                      { label: 'Télécharg. CV', val: analytics.cvDownloads },
                      { label: 'Messages', val: analytics.messagesSent },
                      {
                        label: 'Objets 3D',
                        val: Object.values(analytics.officeInteractions).reduce((a, b) => a + b, 0),
                      },
                    ].map((kpi) => (
                      <div key={kpi.label} className="rounded-xl border border-midnight-700 bg-midnight-900/70 p-3">
                        <p className="text-[11px] text-ballet/75">{kpi.label}</p>
                        <p className="mt-1 font-display text-xl font-bold text-white">{kpi.val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-2">
                      <h4 className="text-xs font-mono uppercase text-ballet/75">Projets les plus consultés</h4>
                      {Object.keys(analytics.projectViews).length === 0 ? (
                        <p className="text-xs text-ballet/55">Aucune consultation enregistrée pour le moment.</p>
                      ) : (
                        Object.entries(analytics.projectViews)
                          .sort((a, b) => b[1] - a[1])
                          .map(([pid, count]) => (
                            <div key={pid} className="flex justify-between text-xs">
                              <span className="text-pearl">{pid}</span>
                              <span className="font-mono text-sigpink">{count}</span>
                            </div>
                          ))
                      )}
                    </div>
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-2">
                      <h4 className="text-xs font-mono uppercase text-ballet/75">Interactions Bureau Virtuel 3D</h4>
                      {Object.keys(analytics.officeInteractions).length === 0 ? (
                        <p className="text-xs text-ballet/55">Aucune interaction enregistrée pour le moment.</p>
                      ) : (
                        Object.entries(analytics.officeInteractions)
                          .sort((a, b) => b[1] - a[1])
                          .map(([station, count]) => (
                            <div key={station} className="flex justify-between text-xs">
                              <span className="text-pearl">{station}</span>
                              <span className="font-mono text-emerald-300">{count}</span>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: BACKUP & HISTORY */}
              {/* APPEARANCE & IDENTITY */}
              {tab === 'appearance' && (
                <div className="space-y-5" data-testid="admin-appearance-panel">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-white">
                        Apparence, Identité &amp; Tour 3D — The Pink Intelligence Empire
                      </h3>
                      <p className="text-xs text-ballet/75">
                        Personnalisez le thème, l’accent rose gold, les animations et les textes signature en temps réel.
                      </p>
                    </div>
                  </div>

                  {/* Theme Selector */}
                  <div className="rounded-xl border border-rosegold/25 bg-midnight-900/70 p-4 space-y-3">
                    <p className="text-xs font-mono uppercase text-dusty">Ambiance visuelle par défaut</p>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {([
                        { id: 'ballet', name: 'Ballet Rose', desc: 'Pearl Pink, Ballet Rose & Champagne Gold', bg: '#FFF0F5', accent: '#A7436B' },
                        { id: 'burgundy', name: 'Burgundy Elegance', desc: 'Ivory éditorial, Burgundy & Signature Pink', bg: '#FFFAF7', accent: '#702343' },
                        { id: 'midnight', name: 'Midnight Muse', desc: 'Midnight Plum, Burgundy & Signature Pink', bg: '#180D17', accent: '#E88DB2' },
                      ] as const).map((t) => {
                        const selected = appearanceDraft.defaultTheme === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setAppearanceDraft((d) => ({ ...d, defaultTheme: t.id }));
                              onPreviewTheme?.(t.id);
                            }}
                            className={
                              'text-left rounded-xl p-3.5 border transition ' +
                              (selected
                                ? 'border-champagne bg-burgundy/30'
                                : 'border-midnight-700 bg-midnight-950/60 hover:border-rosegold/40')
                            }
                          >
                            <div className="flex items-center gap-2 mb-1.5">
                              <span
                                className="w-4 h-4 rounded-full border border-white/30"
                                style={{ backgroundColor: t.bg }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white/30"
                                style={{ backgroundColor: t.accent }}
                              />
                              <span className="text-xs font-semibold text-white">{t.name}</span>
                            </div>
                            <p className="text-[11px] text-ballet/75">{t.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Accent & Animations */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-2.5">
                      <label className="text-xs font-mono uppercase text-ballet/75 block">
                        Couleur d’accent personnalisée (optionnel)
                      </label>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={/^#[0-9a-fA-F]{6}$/.test(appearanceDraft.customAccentHex) ? appearanceDraft.customAccentHex : '#B76E79'}
                          onChange={(e) => setAppearanceDraft((d) => ({ ...d, customAccentHex: e.target.value }))}
                          className="w-10 h-9 rounded-lg border border-ballet/25 bg-transparent cursor-pointer"
                        />
                        <input
                          type="text"
                          value={appearanceDraft.customAccentHex}
                          onChange={(e) => setAppearanceDraft((d) => ({ ...d, customAccentHex: e.target.value }))}
                          placeholder="#B76E79 (vide = défaut du thème)"
                          className="flex-1 px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs font-mono text-white"
                        />
                        <button
                          type="button"
                          onClick={() => setAppearanceDraft((d) => ({ ...d, customAccentHex: '' }))}
                          className="px-2.5 py-2 rounded-lg border border-ballet/25 text-[11px] text-ballet hover:border-rosegold"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-white">Animations ambiantes (soie &amp; signature)</p>
                        <p className="text-[11px] text-ballet/75 mt-0.5">
                          Active ou désactive les rubans nacrés et micro-animations en temps réel.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={appearanceDraft.enableAnimations}
                        onChange={(e) => setAppearanceDraft((d) => ({ ...d, enableAnimations: e.target.checked }))}
                        className="w-4 h-4 accent-rosegold"
                      />
                    </div>
                  </div>

                  {/* Editorial Hero Signature Copy */}
                  <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-3">
                    <p className="text-xs font-mono uppercase text-ballet/75">Textes Signature du Hero (FR / EN)</p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-ballet/75 block mb-1">Slogan (FR)</label>
                        <input
                          type="text"
                          value={appearanceDraft.heroSloganFr}
                          onChange={(e) => setAppearanceDraft((d) => ({ ...d, heroSloganFr: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-ballet/75 block mb-1">Slogan (EN)</label>
                        <input
                          type="text"
                          value={appearanceDraft.heroSloganEn}
                          onChange={(e) => setAppearanceDraft((d) => ({ ...d, heroSloganEn: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-ballet/75 block mb-1">Phrase signature (FR)</label>
                        <input
                          type="text"
                          value={appearanceDraft.heroSignatureFr}
                          onChange={(e) => setAppearanceDraft((d) => ({ ...d, heroSignatureFr: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-ballet/75 block mb-1">Signature phrase (EN)</label>
                        <input
                          type="text"
                          value={appearanceDraft.heroSignatureEn}
                          onChange={(e) => setAppearanceDraft((d) => ({ ...d, heroSignatureEn: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Digital Twin / Pink Financial Tower 3D Controls */}
                  <div className="rounded-xl border border-sigpink/30 bg-midnight-900/70 p-4 space-y-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-widest text-champagne">
                        Digital Twin · DR HEADQUARTERS (The Pink Financial Tower 3D)
                      </p>
                      <p className="text-xs text-ballet mt-0.5">
                        Configure l’ambiance lumineuse par défaut, la salle d’arrivée et le bandeau des écrans 3D.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-ballet block mb-1.5">
                          Ambiance temporelle par défaut de la Tour 3D
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'morning', label: 'Morning Elegance' },
                              { id: 'golden', label: 'Golden Hour' },
                              { id: 'midnight', label: 'Midnight Exec' },
                            ] as const
                          ).map((amb) => (
                            <button
                              key={amb.id}
                              type="button"
                              data-testid={`admin-tower-ambiance-${amb.id}`}
                              onClick={() =>
                                setAppearanceDraft((d) => ({ ...d, towerAmbiance: amb.id }))
                              }
                              className={`px-2 py-2 rounded-lg border text-[11px] font-medium transition ${
                                appearanceDraft.towerAmbiance === amb.id
                                  ? 'border-champagne bg-burgundy/60 text-ivory'
                                  : 'border-ballet/25 bg-midnight-950 text-ballet hover:border-sigpink/50'
                              }`}
                            >
                              {amb.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-ballet block mb-1.5">
                          Espace d’arrivée par défaut (8 salles)
                        </label>
                        <select
                          data-testid="admin-tower-space-select"
                          value={appearanceDraft.towerDefaultSpace}
                          onChange={(e) =>
                            setAppearanceDraft((d) => ({
                              ...d,
                              towerDefaultSpace: e.target.value as TowerSpaceId,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-ivory"
                        >
                          <option value="lobby">RDC — Grand Entrance Lobby</option>
                          <option value="command">F12 — Financial Command Center</option>
                          <option value="datalab">F18 — Innovation &amp; Data Lab</option>
                          <option value="gallery">F24 — Achievement Gallery</option>
                          <option value="boardroom">F30 — The Strategy Boardroom</option>
                          <option value="vault">F36 — The Secret Vault</option>
                          <option value="penthouse">F42 — The Executive Penthouse</option>
                          <option value="rooftop">F48 — The Vision Rooftop</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-ballet block mb-1">
                          Bandeau écrans 3D (FR)
                        </label>
                        <input
                          type="text"
                          data-testid="admin-tower-ticker-fr"
                          value={appearanceDraft.towerTickerFr}
                          onChange={(e) =>
                            setAppearanceDraft((d) => ({ ...d, towerTickerFr: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-ivory"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-ballet block mb-1">
                          3D Screens Ticker (EN)
                        </label>
                        <input
                          type="text"
                          value={appearanceDraft.towerTickerEn}
                          onChange={(e) =>
                            setAppearanceDraft((d) => ({ ...d, towerTickerEn: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-midnight-950 border border-ballet/25 text-xs text-ivory"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Live Preview Card */}
                  <div className="rounded-xl border border-champagne/40 bg-midnight-950 p-4 space-y-1.5">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-champagne">
                      Aperçu avant publication
                    </p>
                    <p className="font-display text-2xl text-ivory">
                      DR — <span className="italic text-sigpink">The Pink Intelligence Empire</span>
                    </p>
                    <p className="text-xs text-ballet">{appearanceDraft.heroSloganFr}</p>
                    <p className="editorial-italic text-base text-ivory/90">“{appearanceDraft.heroSignatureFr}”</p>
                    <p className="text-[11px] font-mono text-champagne pt-1">
                      Tour 3D : {appearanceDraft.towerAmbiance} · {appearanceDraft.towerDefaultSpace} · {appearanceDraft.towerTickerFr}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      data-testid="save-appearance-btn"
                      onClick={async () => {
                        const res = await store.updateSiteSettings({
                          defaultTheme: appearanceDraft.defaultTheme,
                          customAccentHex: appearanceDraft.customAccentHex.trim(),
                          enableAnimations: appearanceDraft.enableAnimations,
                          heroSlogan: { fr: appearanceDraft.heroSloganFr, en: appearanceDraft.heroSloganEn },
                          heroSignaturePhrase: {
                            fr: appearanceDraft.heroSignatureFr,
                            en: appearanceDraft.heroSignatureEn,
                          },
                          towerAmbiance: appearanceDraft.towerAmbiance,
                          towerDefaultSpace: appearanceDraft.towerDefaultSpace,
                          towerTicker: {
                            fr: appearanceDraft.towerTickerFr,
                            en: appearanceDraft.towerTickerEn,
                          },
                        });
                        if (res.ok) {
                          onPreviewTheme?.(appearanceDraft.defaultTheme);
                          showMsg('Apparence & identité publiées en temps réel sur tout le portfolio.');
                        } else if (res.error) {
                          showMsg(res.error);
                        }
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-burgundy to-rosegold text-ivory text-xs font-semibold"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Publier l’apparence en temps réel
                    </button>
                  </div>
                </div>
              )}

              {tab === 'journal' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg text-ink">The DR Financial Times — Brèves & Actualités</h3>
                      <p className="text-xs text-muted">
                        Seules les entrées au statut « published » apparaissent dans le journal public. Les brouillons restent privés jusqu’à votre validation.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingJournal({
                          id: 'ft-' + Date.now(),
                          category: 'academic',
                          date: new Date().toISOString().slice(0, 10),
                          title: { fr: '', en: '' },
                          summary: { fr: '', en: '' },
                          source: { fr: 'Validation manuelle (Admin Studio)', en: 'Manual validation (Admin Studio)' },
                          status: 'draft',
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="btn-primary text-xs px-3 py-2"
                    >
                      <Plus className="w-3.5 h-3.5" /> Nouvelle brève
                    </button>
                  </div>

                  {editingJournal && (
                    <div className="rounded-xl border border-gold/40 bg-ivory p-4 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <input
                          value={editingJournal.date}
                          onChange={(e) => setEditingJournal({ ...editingJournal, date: e.target.value })}
                          placeholder="YYYY-MM-DD"
                          className="px-3 py-2 rounded-lg border border-line bg-white text-xs text-ink"
                        />
                        <select
                          value={editingJournal.category}
                          onChange={(e) =>
                            setEditingJournal({ ...editingJournal, category: e.target.value as ManagedJournalEntry['category'] })
                          }
                          className="px-3 py-2 rounded-lg border border-line bg-white text-xs text-ink"
                        >
                          <option value="distinction">Distinction</option>
                          <option value="certification">Certification</option>
                          <option value="project">Projet</option>
                          <option value="academic">Parcours académique</option>
                        </select>
                        <select
                          value={editingJournal.status}
                          onChange={(e) =>
                            setEditingJournal({ ...editingJournal, status: e.target.value as ContentStatus })
                          }
                          className="px-3 py-2 rounded-lg border border-line bg-white text-xs text-ink"
                        >
                          <option value="draft">Brouillon (privé)</option>
                          <option value="published">Publié (visible)</option>
                          <option value="archived">Archivé</option>
                        </select>
                      </div>
                      <input
                        value={editingJournal.title.fr}
                        onChange={(e) =>
                          setEditingJournal({
                            ...editingJournal,
                            title: { ...editingJournal.title, fr: e.target.value, en: editingJournal.title.en || e.target.value },
                          })
                        }
                        placeholder="Titre factuel (FR)"
                        className="w-full px-3 py-2 rounded-lg border border-line bg-white text-xs text-ink"
                      />
                      <textarea
                        rows={3}
                        value={editingJournal.summary.fr}
                        onChange={(e) =>
                          setEditingJournal({
                            ...editingJournal,
                            summary: { ...editingJournal.summary, fr: e.target.value, en: editingJournal.summary.en || e.target.value },
                          })
                        }
                        placeholder="Brève factuelle (FR)"
                        className="w-full px-3 py-2 rounded-lg border border-line bg-white text-xs text-ink"
                      />
                      <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setEditingJournal(null)} className="btn-secondary text-xs px-3 py-1.5">
                          Annuler
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await store.upsertJournalEntry(editingJournal);
                            setFeedback(res.ok ? 'Brève enregistrée et synchronisée.' : res.error || 'Erreur');
                            if (res.ok) setEditingJournal(null);
                          }}
                          className="btn-primary text-xs px-3 py-1.5"
                        >
                          <Save className="w-3.5 h-3.5" /> Enregistrer
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {(store.data.journal || []).map((entry) => (
                      <div key={entry.id} className="rounded-xl border border-line bg-white p-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="font-mono text-muted">{entry.date}</span>
                            <span className={'px-2 py-0.5 rounded-full border text-[10px] ' + STATUS_BADGE[entry.status]}>
                              {entry.status}
                            </span>
                            <span className="text-muted">{entry.source.fr}</span>
                          </div>
                          <div className="text-sm font-medium text-ink truncate mt-0.5">{entry.title.fr}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextStatus: ContentStatus = entry.status === 'published' ? 'draft' : 'published';
                              await store.upsertJournalEntry({ ...entry, status: nextStatus });
                              setFeedback(nextStatus === 'published' ? 'Brève publiée dans DR Financial Times.' : 'Brève repassée en brouillon.');
                            }}
                            className="btn-secondary text-[11px] px-2.5 py-1"
                          >
                            {entry.status === 'published' ? 'Repasser en brouillon' : 'Publier'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingJournal(entry)}
                            className="p-1.5 rounded-lg border border-line text-muted hover:text-ink"
                            aria-label="Modifier"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await store.deleteJournalEntry(entry.id);
                              setFeedback('Brève supprimée.');
                            }}
                            className="p-1.5 rounded-lg border border-line text-rose-500 hover:bg-rose-50"
                            aria-label="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'backup' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Sauvegarde, Restauration & Paramètres</h3>
                      <p className="text-xs text-ballet/75">
                        Exportez toutes vos données au format JSON ou restaurez le socle CV authentique.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadBackup}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sigpink text-midnight-950 font-semibold text-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Exporter JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => void store.resetToSeed().then(() => showMsg('Socle CV restauré.'))}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Réinitialiser au socle CV
                      </button>
                    </div>
                  </div>

                  {/* Site Settings */}
                  <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-3">
                    <h4 className="text-xs font-mono uppercase text-ballet/75 flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5" />
                      Paramètres du portfolio
                    </h4>
                    <div className="flex flex-wrap gap-4 text-xs">
                      <label className="inline-flex items-center gap-2 text-pearl cursor-pointer">
                        <input
                          type="checkbox"
                          checked={store.data.siteSettings.showVirtualOffice}
                          onChange={(e) => void store.updateSiteSettings({ showVirtualOffice: e.target.checked })}
                        />
                        Afficher le Bureau Virtuel 3D
                      </label>
                      <label className="inline-flex items-center gap-2 text-pearl cursor-pointer">
                        <input
                          type="checkbox"
                          checked={store.data.siteSettings.showGame}
                          onChange={(e) => void store.updateSiteSettings({ showGame: e.target.checked })}
                        />
                        Afficher « A Day With Douae »
                      </label>
                    </div>
                  </div>

                  {/* JSON Import */}
                  <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-2.5">
                    <h4 className="text-xs font-mono uppercase text-ballet/75 flex items-center gap-1.5">
                      <FileJson className="w-3.5 h-3.5" />
                      Restaurer depuis un JSON
                    </h4>
                    <textarea
                      rows={3}
                      placeholder="Collez ici un export JSON DR Admin Studio..."
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      className="w-full rounded-xl border border-ballet/25 bg-midnight-950 px-3 py-2 text-xs font-mono text-pearl"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await store.importJsonBackup(importText);
                        if (res.ok) {
                          setImportText('');
                          showMsg('Sauvegarde restaurée avec succès.');
                        } else if (res.error) {
                          showMsg(res.error);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-ballet/25 hover:border-ballet/50 text-xs text-pearl"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Importer et appliquer
                    </button>
                  </div>

                  {/* Full History */}
                  <div className="rounded-xl border border-midnight-700 bg-midnight-900/60 p-4 space-y-2">
                    <h4 className="text-xs font-mono uppercase text-ballet/75 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5" />
                      Historique complet ({store.data.versions.length})
                    </h4>
                    <div className="max-h-52 overflow-y-auto divide-y divide-midnight-700/70">
                      {store.data.versions.map((v) => (
                        <div key={v.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                          <span className="text-pearl/90 min-w-0 truncate">
                            <strong className="text-sigpink font-mono uppercase mr-1.5">{v.action}</strong>
                            {v.summary}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            {v.snapshot && (
                              <button
                                type="button"
                                onClick={() => void store.restoreVersion(v.id).then((r) => showMsg(r.ok ? 'Version antérieure restaurée en direct.' : (r.error || 'Erreur')))}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-champagne/40 bg-champagne/10 text-champagne hover:bg-champagne/20 text-[10px] font-semibold transition"
                              >
                                <RotateCcw className="w-2.5 h-2.5" />
                                Restaurer
                              </button>
                            )}
                            <span className="text-[10px] font-mono text-ballet/60">
                              {new Date(v.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminStudio;
