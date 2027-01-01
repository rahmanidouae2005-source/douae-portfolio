import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CASE_STUDIES,
  CERTIFICATIONS,
  PROFILE,
  SKILL_DOMAINS,
  SKILL_NODES,
  TIMELINE_STEPS,
} from '../data/portfolioData';
import {
  BiList,
  BiText,
  CaseStudy,
  Certification,
  DomainId,
  Lang,
  SkillDomain,
  SkillNode,
  Theme,
  TimelineStep,
} from '../data/types';
import { getSupabaseClientAsync, isSupabaseConfigured } from '../services/supabaseClient';
import { createDefaultJournalEntries, JournalEntry, XRayOverrides } from '../engines/v23Engines';

export const isAdminFeatureEnabled = import.meta.env.DEV || isSupabaseConfigured;

export type ContentStatus = 'published' | 'draft' | 'archived';

export interface ManagedProfile {
  name: string;
  role: BiText;
  tagline: BiText;
  rotatingExpertise: BiList;
  availability: BiText;
  availabilityShort: BiText;
  school: BiText;
  summary: BiText;
  email: string;
  linkedin: string;
  github: string;
  location: BiText;
  photoUrl: string;
  cvStaticUrl: string;
  distinction: {
    badge: BiText;
    date: BiText;
    detail: BiText;
  };
  toolsOrdered: { name: string; detail: string }[];
  languages: { name: BiText; level: BiText }[];
  softSkills: BiList;
  updatedAt: string;
}

export type ManagedJournalEntry = JournalEntry;

export interface ManagedProject extends CaseStudy {
  status: ContentStatus;
  displayOrder: number;
  githubUrl?: string;
  demoUrl?: string;
  mediaUrl?: string;
  xrayOverrides?: XRayOverrides;
  updatedAt: string;
}

export interface ManagedCertification extends Certification {
  date?: string;
  year?: number;
  credentialUrl?: string;
  status: ContentStatus;
  displayOrder: number;
  updatedAt: string;
}

export interface ManagedSkill extends SkillNode {
  status: ContentStatus;
  displayOrder: number;
  updatedAt: string;
}

export interface ManagedTimelineStep extends TimelineStep {
  status: ContentStatus;
  displayOrder: number;
  updatedAt: string;
}

export interface ManagedAchievement {
  id: string;
  category: 'distinction' | 'engagement' | 'news';
  title: BiText;
  organization: BiText;
  date: string;
  year: number;
  summary: BiText;
  highlight?: boolean;
  status: ContentStatus;
  displayOrder: number;
  updatedAt: string;
}

export interface ManagedPublication {
  id: string;
  title: BiText;
  venue: string;
  date: string;
  url?: string;
  summary: BiText;
  status: ContentStatus;
  displayOrder: number;
  updatedAt: string;
}

export interface MissionProjectLink {
  missionId: string;
  missionTitle: BiText;
  projectIds: string[];
}

export type TowerAmbiance = 'morning' | 'golden' | 'midnight';

export type TowerSpaceId =
  | 'lobby'
  | 'penthouse'
  | 'command'
  | 'datalab'
  | 'gallery'
  | 'boardroom'
  | 'vault'
  | 'rooftop';

export interface SiteSettings {
  defaultLang: Lang;
  defaultTheme: Theme;
  customAccentHex: string;
  enableAnimations: boolean;
  heroTitle: BiText;
  heroSlogan: BiText;
  heroSignaturePhrase: BiText;
  showVirtualOffice: boolean;
  showGame: boolean;
  contactEnabled: boolean;
  officeGreeting: BiText;
  towerAmbiance: TowerAmbiance;
  towerDefaultSpace: TowerSpaceId;
  towerTicker: BiText;
  letterToFuture?: {
    fr: string;
    en: string;
    validatedByOwner: boolean;
  };
  updatedAt: string;
}

export type PortfolioSnapshot = Omit<PortfolioDataState, 'versions'>;

export interface ContentVersionEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: 'create' | 'update' | 'delete' | 'publish' | 'archive' | 'restore';
  summary: string;
  timestamp: string;
  author: string;
  snapshot?: PortfolioSnapshot;
}

export interface PortfolioDataState {
  schemaVersion: number;
  profile: ManagedProfile;
  domains: SkillDomain[];
  projects: ManagedProject[];
  certifications: ManagedCertification[];
  skills: ManagedSkill[];
  timeline: ManagedTimelineStep[];
  achievements: ManagedAchievement[];
  publications: ManagedPublication[];
  journal: ManagedJournalEntry[];
  missionProjects: MissionProjectLink[];
  siteSettings: SiteSettings;
  versions: ContentVersionEntry[];
  lastSyncedAt: string;
}

export interface MutationResult {
  ok: boolean;
  error?: string;
}

const STORAGE_KEY = 'dr-portfolio-store-v5';
const CHANNEL_NAME = 'dr-financial-galaxy-sync';
const ADMIN_SESSION_KEY = 'dr-admin-local-session-v5';

export function createSeedData(): PortfolioDataState {
  const now = new Date().toISOString();
  return {
    schemaVersion: 5,
    profile: {
      ...PROFILE,
      photoUrl: 'portrait-douae.webp',
      cvStaticUrl: 'CV_Douae_RAHMANI.pdf',
      updatedAt: now,
    },
    domains: SKILL_DOMAINS,
    projects: CASE_STUDIES.map((p, idx) => ({
      ...p,
      status: 'published',
      displayOrder: idx + 1,
      updatedAt: now,
    })),
    certifications: CERTIFICATIONS.map((c, idx) => ({
      ...c,
      year: 2025,
      date: '2025',
      status: 'published',
      displayOrder: idx + 1,
      updatedAt: now,
    })),
    skills: SKILL_NODES.map((s, idx) => ({
      ...s,
      status: 'published',
      displayOrder: idx + 1,
      updatedAt: now,
    })),
    timeline: [
      ...TIMELINE_STEPS.map((t, idx) => ({
        ...t,
        status: 'published' as ContentStatus,
        displayOrder: idx + 1,
        updatedAt: now,
      })),
      {
        id: 'medays-2026-draft',
        period: { fr: '25–28 novembre 2026', en: 'Nov 25–28, 2026' },
        year: 2026,
        category: 'engagement' as const,
        title: { fr: '18e édition du Forum International MEDays (Brouillon)', en: '18th MEDays International Forum (Draft)' },
        organization: { fr: 'Institut Amadeus · Tanger', en: 'Amadeus Institute · Tangier' },
        description: { fr: 'Participation au Forum International MEDays à Tanger (entrée brouillon à valider dans Admin Studio avant publication).', en: 'Participation in the MEDays International Forum in Tangier (draft entry to validate in Admin Studio before publishing).' },
        status: 'draft' as ContentStatus,
        displayOrder: 99,
        updatedAt: now,
      },
    ],
    achievements: [
      {
        id: 'ach-fma-2026',
        category: 'distinction',
        title: {
          fr: '3e place — Olympiades Forum Assur’Carrière 2026',
          en: '3rd Place — Forum Assur’Carrière 2026 Olympiads',
        },
        organization: {
          fr: 'Fédération Marocaine de l’Assurance (FMA)',
          en: 'Moroccan Insurance Federation (FMA)',
        },
        date: 'Novembre 2026',
        year: 2026,
        summary: {
          fr: 'Distinction obtenue lors des Olympiades du Forum Assur’Carrière à Casablanca (Pathé Californie).',
          en: 'Awarded 3rd place at the Forum Assur’Carrière Olympiads in Casablanca.',
        },
        highlight: true,
        status: 'published',
        displayOrder: 1,
        updatedAt: now,
      },
      {
        id: 'ach-medays-2026',
        category: 'engagement',
        title: {
          fr: 'Participation — 18e édition du Forum International MEDays',
          en: 'Participation — 18th MEDays International Forum',
        },
        organization: {
          fr: 'Institut Amadeus — Tanger',
          en: 'Amadeus Institute — Tangier',
        },
        date: 'Novembre 2026',
        year: 2026,
        summary: {
          fr: 'Participation aux échanges internationaux sur la finance, la souveraineté économique et la gestion des risques.',
          en: 'Participated in international panels on finance, economic strategy, and risk governance.',
        },
        status: 'published',
        displayOrder: 2,
        updatedAt: now,
      },
    ],
    publications: [],
    journal: createDefaultJournalEntries(now),
    missionProjects: [
      {
        missionId: 'mission-1',
        missionTitle: { fr: 'Mission 1 — The Financial Analyst', en: 'Mission 1 — The Financial Analyst' },
        projectIds: ['tmsa', 'ocp-diagnostic'],
      },
      {
        missionId: 'mission-2',
        missionTitle: { fr: 'Mission 2 — The Risk Investigator', en: 'Mission 2 — The Risk Investigator' },
        projectIds: ['dri-tanger', 'stm-accounting'],
      },
      {
        missionId: 'mission-3',
        missionTitle: { fr: 'Mission 3 — The Data Scientist', en: 'Mission 3 — The Data Scientist' },
        projectIds: ['cash-plus-ipo', 'tmsa'],
      },
      {
        missionId: 'mission-4',
        missionTitle: { fr: 'Mission 4 — The Strategic Decision', en: 'Mission 4 — The Strategic Decision' },
        projectIds: ['montage-financier', 'akdital-ratios'],
      },
      {
        missionId: 'mission-5',
        missionTitle: { fr: 'Mission 5 — Beyond the Desk', en: 'Mission 5 — Beyond the Desk' },
        projectIds: ['tmsa', 'cash-plus-ipo', 'montage-financier', 'ocp-diagnostic'],
      },
    ],
    siteSettings: {
      defaultLang: 'fr',
      defaultTheme: 'ballet',
      customAccentHex: '',
      enableAnimations: true,
      heroTitle: {
        fr: 'DOUAE RAHMANI — THE FINANCE EDITION.',
        en: 'DOUAE RAHMANI — THE FINANCE EDITION.',
      },
      heroSlogan: {
        fr: 'Intelligence, elegantly engineered.',
        en: 'Intelligence, elegantly engineered.',
      },
      heroSignaturePhrase: {
        fr: 'Intelligence, elegantly engineered.',
        en: 'Intelligence, elegantly engineered.',
      },
      letterToFuture: {
        fr: "Je suis Douae Rahmani, élève-ingénieure en 5e année de Génie Financier, option Actuariat et Finance, à l'EMSI Tanger. Formée aux mathématiques actuarielles, à l'assurance vie et non-vie, à la gestion des risques et à l'analyse financière, je transforme les données en modèles rigoureux et en recommandations opérationnelles. La finance est mon socle. La donnée est mon langage. La technologie est mon terrain d’expression.",
        en: "I am Douae Rahmani, a 5th-year Financial Engineering student (Actuarial Science & Finance track) at EMSI Tangier. Trained in actuarial mathematics, life and non-life insurance, risk management, and financial analysis, I turn financial data into rigorous models and actionable recommendations. Finance is my foundation. Data is my language. Technology is my playground.",
        validatedByOwner: true,
      },
      showVirtualOffice: true,
      showGame: true,
      contactEnabled: true,
      officeGreeting: {
        fr: 'Bienvenue dans DR HEADQUARTERS — THE PINK FINANCIAL TOWER. Explorez 8 espaces architecturaux synchronisés en temps réel avec mon parcours authentique.',
        en: 'Welcome to DR HEADQUARTERS — THE PINK FINANCIAL TOWER. Explore 8 architectural spaces synchronized in real time with my authentic profile.',
      },
      towerAmbiance: 'morning',
      towerDefaultSpace: 'lobby',
      towerTicker: {
        fr: 'DR HEADQUARTERS · ACTUARIAT & FINANCE QUANTITATIVE · STAGE PFE FÉV. 2027 · 3E PLACE FORUM ASSUR’CARRIÈRE 2026',
        en: 'DR HEADQUARTERS · ACTUARIAL SCIENCE & QUANT FINANCE · PFE INTERNSHIP FEB 2027 · 3RD PLACE ASSUR’CARRIÈRE 2026',
      },
      updatedAt: now,
    },
    versions: [
      {
        id: 'ver-seed',
        entityType: 'system',
        entityId: 'seed',
        action: 'create',
        summary: 'Initialisation de la base centrale à partir du CV vérifié de Douae Rahmani',
        timestamp: now,
        author: 'system',
      },
    ],
    lastSyncedAt: now,
  };
}

function loadLocalData(): PortfolioDataState {
  if (!isAdminFeatureEnabled) return createSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw) as Partial<PortfolioDataState>;
    const seed = createSeedData();
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return seed;
    return {
      ...seed,
      ...parsed,
      profile: { ...seed.profile, ...parsed.profile },
      domains: Array.isArray(parsed.domains) && parsed.domains.length > 0 ? parsed.domains : seed.domains,
      projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
      certifications: Array.isArray(parsed.certifications) ? parsed.certifications : seed.certifications,
      skills: Array.isArray(parsed.skills) ? parsed.skills : seed.skills,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : seed.timeline,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : seed.achievements,
      publications: Array.isArray(parsed.publications) ? parsed.publications : seed.publications,
      journal: Array.isArray(parsed.journal) && parsed.journal.length > 0 ? parsed.journal : seed.journal,
      missionProjects: Array.isArray(parsed.missionProjects) ? parsed.missionProjects : seed.missionProjects,
      siteSettings: { ...seed.siteSettings, ...(parsed.siteSettings || {}) },
      versions: Array.isArray(parsed.versions) ? parsed.versions : seed.versions,
    };
  } catch {
    return createSeedData();
  }
}

export interface PortfolioStoreContextValue {
  data: PortfolioDataState;
  publishedProjects: ManagedProject[];
  publishedCertifications: ManagedCertification[];
  publishedSkills: ManagedSkill[];
  publishedTimeline: ManagedTimelineStep[];
  publishedAchievements: ManagedAchievement[];
  publishedPublications: ManagedPublication[];
  publishedJournal: ManagedJournalEntry[];
  syncMode: 'supabase' | 'local';
  connectionStatus: 'connected' | 'reconnecting' | 'offline';
  lastSyncNotice: string | null;
  resyncNow: () => Promise<void>;
  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  authError: string | null;
  loginAdmin: (email: string, password: string) => Promise<MutationResult>;
  loginLocalSandbox: () => MutationResult;
  logoutAdmin: () => Promise<void>;
  updateProfile: (patch: Partial<ManagedProfile>) => Promise<MutationResult>;
  upsertProject: (project: ManagedProject) => Promise<MutationResult>;
  deleteProject: (id: string) => Promise<MutationResult>;
  upsertCertification: (cert: ManagedCertification) => Promise<MutationResult>;
  deleteCertification: (id: string) => Promise<MutationResult>;
  upsertSkill: (skill: ManagedSkill) => Promise<MutationResult>;
  deleteSkill: (id: string) => Promise<MutationResult>;
  upsertTimelineStep: (step: ManagedTimelineStep) => Promise<MutationResult>;
  deleteTimelineStep: (id: string) => Promise<MutationResult>;
  upsertAchievement: (ach: ManagedAchievement) => Promise<MutationResult>;
  deleteAchievement: (id: string) => Promise<MutationResult>;
  upsertJournalEntry: (entry: ManagedJournalEntry) => Promise<MutationResult>;
  deleteJournalEntry: (id: string) => Promise<MutationResult>;
  updateMissionProjects: (missionId: string, projectIds: string[]) => Promise<MutationResult>;
  updateSiteSettings: (patch: Partial<SiteSettings>) => Promise<MutationResult>;
  reorderProjects: (id: string, direction: 'up' | 'down') => Promise<MutationResult>;
  toggleArchiveProject: (id: string) => Promise<MutationResult>;
  reorderCertifications: (id: string, direction: 'up' | 'down') => Promise<MutationResult>;
  toggleArchiveCertification: (id: string) => Promise<MutationResult>;
  reorderSkills: (id: string, direction: 'up' | 'down') => Promise<MutationResult>;
  toggleArchiveSkill: (id: string) => Promise<MutationResult>;
  reorderTimeline: (id: string, direction: 'up' | 'down') => Promise<MutationResult>;
  toggleArchiveTimeline: (id: string) => Promise<MutationResult>;
  restoreVersion: (versionId: string) => Promise<MutationResult>;
  exportJsonBackup: () => string;
  importJsonBackup: (json: string) => Promise<MutationResult>;
  resetToSeed: () => Promise<MutationResult>;
}

const PortfolioStoreContext = createContext<PortfolioStoreContextValue | null>(null);

export const PortfolioStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioDataState>(() => loadLocalData());
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'reconnecting' | 'offline'>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'connected'
  );
  const [lastSyncNotice, setLastSyncNotice] = useState<string | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    if (isSupabaseConfigured) return null;
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1' ? 'rahmanidouae2005@gmail.com (Local Sandbox)' : null;
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const syncMode: 'supabase' | 'local' = isSupabaseConfigured ? 'supabase' : 'local';

  const notifySync = useCallback((msg: string) => {
    setLastSyncNotice(msg);
    window.setTimeout(() => setLastSyncNotice((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const persistAndBroadcast = useCallback((next: PortfolioDataState, notice?: string) => {
    const stamped: PortfolioDataState = {
      ...next,
      lastSyncedAt: new Date().toISOString(),
    };
    setData(stamped);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // ignore storage quota errors
    }
    try {
      channelRef.current?.postMessage({ type: 'store-sync', payload: stamped, notice });
    } catch {
      // ignore BroadcastChannel errors
    }
    if (notice) notifySync(notice);
  }, [notifySync]);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (ev.data?.type === 'store-sync' && ev.data.payload) {
          setData(ev.data.payload as PortfolioDataState);
          if (ev.data.notice) notifySync(String(ev.data.notice));
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PortfolioDataState;
          setData(parsed);
          notifySync('Synchronisé en temps réel');
        } catch {
          // ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const onOffline = () => setConnectionStatus('offline');
    const onOnline = () => {
      setConnectionStatus('reconnecting');
      const latest = loadLocalData();
      setData(latest);
      window.setTimeout(() => {
        setConnectionStatus('connected');
        notifySync('Reconnecté & resynchronisé');
      }, 300);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);

    return () => {
      channelRef.current?.close();
      channelRef.current = null;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [notifySync]);

  const fetchFromSupabase = useCallback(async () => {
    const sb = await getSupabaseClientAsync();
    if (!sb) return;
    try {
      const [certsRes, projsRes, skillsRes] = await Promise.all([
        sb.from('certifications').select('*').order('display_order', { ascending: true }),
        sb.from('projects').select('*').order('display_order', { ascending: true }),
        sb.from('skills').select('*').order('display_order', { ascending: true }),
      ]);

      setData((prev) => {
        const next = { ...prev, lastSyncedAt: new Date().toISOString() };
        if (certsRes.data && certsRes.data.length > 0) {
          next.certifications = certsRes.data.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            title: { fr: String(r.title_fr || ''), en: String(r.title_en || r.title_fr || '') },
            issuer: String(r.issuer || ''),
            platform: r.platform ? String(r.platform) : undefined,
            date: r.date_label ? String(r.date_label) : undefined,
            year: typeof r.year === 'number' ? r.year : undefined,
            credentialUrl: r.credential_url ? String(r.credential_url) : undefined,
            domains: Array.isArray(r.domains) ? (r.domains as DomainId[]) : ['actuariat-risques'],
            summary: { fr: String(r.summary_fr || ''), en: String(r.summary_en || r.summary_fr || '') },
            status: (r.status as ContentStatus) || 'published',
            displayOrder: Number(r.display_order || 0),
            updatedAt: String(r.updated_at || new Date().toISOString()),
          }));
        }
        if (projsRes.data && projsRes.data.length > 0) {
          next.projects = projsRes.data.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            kind: (r.kind === 'internship' ? 'internship' : 'project') as 'internship' | 'project',
            featured: Boolean(r.featured),
            title: { fr: String(r.title_fr || ''), en: String(r.title_en || r.title_fr || '') },
            organization: { fr: String(r.organization_fr || ''), en: String(r.organization_en || r.organization_fr || '') },
            period: { fr: String(r.period_fr || ''), en: String(r.period_en || r.period_fr || '') },
            year: Number(r.year || 2026),
            domains: Array.isArray(r.domains) ? (r.domains as DomainId[]) : ['actuariat-risques'],
            tools: Array.isArray(r.tools) ? (r.tools as string[]) : [],
            tagline: { fr: String(r.tagline_fr || ''), en: String(r.tagline_en || r.tagline_fr || '') },
            context: { fr: String(r.context_fr || ''), en: String(r.context_en || r.context_fr || '') },
            objectives: (r.objectives as BiList) || { fr: [], en: [] },
            methodology: (r.methodology as BiList) || { fr: [], en: [] },
            dataUsed: { fr: String(r.data_used_fr || ''), en: String(r.data_used_en || '') },
            modelsAndAnalyses: (r.models_and_analyses as BiList) || { fr: [], en: [] },
            results: { fr: String(r.results_fr || ''), en: String(r.results_en || '') },
            resultsNote: { fr: String(r.results_note_fr || ''), en: String(r.results_note_en || '') },
            vizType: (r.viz_type as CaseStudy['vizType']) || 'tmsa-pipeline',
            skillsDemonstrated: (r.skills_demonstrated as BiList) || { fr: [], en: [] },
            limitsAndPerspectives: { fr: String(r.limits_fr || ''), en: String(r.limits_en || '') },
            githubUrl: r.github_url ? String(r.github_url) : undefined,
            demoUrl: r.demo_url ? String(r.demo_url) : undefined,
            mediaUrl: r.media_url ? String(r.media_url) : undefined,
            status: (r.status as ContentStatus) || 'published',
            displayOrder: Number(r.display_order || 0),
            updatedAt: String(r.updated_at || new Date().toISOString()),
          }));
        }
        if (skillsRes.data && skillsRes.data.length > 0) {
          next.skills = skillsRes.data.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            domainId: (r.domain_id as DomainId) || 'actuariat-risques',
            name: { fr: String(r.name_fr || ''), en: String(r.name_en || r.name_fr || '') },
            description: { fr: String(r.description_fr || ''), en: String(r.description_en || '') },
            proof: { fr: String(r.proof_fr || ''), en: String(r.proof_en || '') },
            tools: Array.isArray(r.tools) ? (r.tools as string[]) : [],
            projectIds: [],
            certificationIds: Array.isArray(r.certification_ids) ? (r.certification_ids as string[]) : [],
            status: (r.status as ContentStatus) || 'published',
            displayOrder: Number(r.display_order || 0),
            updatedAt: String(r.updated_at || new Date().toISOString()),
          }));
        }
        return next;
      });
    } catch {
      // fallback silently to local cache
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    let cleanup: (() => void) | undefined;

    void (async () => {
      const sb = await getSupabaseClientAsync();
      if (!sb || !active) return;

    void fetchFromSupabase();

    const checkSession = async () => {
      const { data: sessionData } = await sb.auth.getSession();
      const user = sessionData.session?.user;
      if (user) {
        const { data: adminRow } = await sb
          .from('admin_users')
          .select('user_id, email')
          .eq('user_id', user.id)
          .maybeSingle();
        if (adminRow) {
          setIsAdminAuthenticated(true);
          setAdminEmail(user.email || 'admin');
        } else {
          setIsAdminAuthenticated(false);
          setAdminEmail(null);
        }
      } else {
        setIsAdminAuthenticated(false);
        setAdminEmail(null);
      }
    };
    void checkSession();

    const { data: authListener } = sb.auth.onAuthStateChange(() => {
      void checkSession();
    });

    const rtChannel = sb
      .channel('douae-portfolio-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'certifications' }, () => {
        void fetchFromSupabase();
        notifySync('Certifications synchronisées via Supabase Realtime');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        void fetchFromSupabase();
        notifySync('Projets synchronisés via Supabase Realtime');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'skills' }, () => {
        void fetchFromSupabase();
        notifySync('Compétences synchronisées via Supabase Realtime');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'journal_entries' }, () => {
        void fetchFromSupabase();
        notifySync('DR Financial Times synchronisé via Supabase Realtime');
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setConnectionStatus('connected');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setConnectionStatus('reconnecting');
      });

      cleanup = () => {
        authListener.subscription.unsubscribe();
        void sb.removeChannel(rtChannel);
      };
    })();

    return () => {
      active = false;
      cleanup?.();
    };
  }, [fetchFromSupabase, notifySync]);

  const resyncNow = useCallback(async () => {
    setConnectionStatus('reconnecting');
    if (isSupabaseConfigured) {
      await fetchFromSupabase();
    } else {
      setData(loadLocalData());
    }
    setConnectionStatus('connected');
    notifySync('Données resynchronisées');
  }, [fetchFromSupabase, notifySync]);

  const loginAdmin = useCallback(async (email: string, password: string): Promise<MutationResult> => {
    setAuthError(null);
    const sb = await getSupabaseClientAsync();
    if (!sb) {
      return { ok: false, error: 'Supabase non configuré. Utilisez le mode démo local ou configurez .env.local.' };
    }
    const { data: signRes, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !signRes.user) {
      const msg = error?.message || 'Identifiants invalides';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
    const { data: adminRow } = await sb
      .from('admin_users')
      .select('user_id')
      .eq('user_id', signRes.user.id)
      .maybeSingle();
    if (!adminRow) {
      await sb.auth.signOut();
      const msg = 'Accès refusé : ce compte ne figure pas dans public.admin_users.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
    setIsAdminAuthenticated(true);
    setAdminEmail(signRes.user.email || email);
    return { ok: true };
  }, []);

  const loginLocalSandbox = useCallback((): MutationResult => {
    if (isSupabaseConfigured) {
      return { ok: false, error: 'Mode local désactivé lorsque Supabase est actif.' };
    }
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setIsAdminAuthenticated(true);
    setAdminEmail('rahmanidouae2005@gmail.com (Local Sandbox)');
    setAuthError(null);
    return { ok: true };
  }, []);

  const logoutAdmin = useCallback(async () => {
    const sb = await getSupabaseClientAsync();
    if (sb) {
      await sb.auth.signOut();
    }
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setIsAdminAuthenticated(false);
    setAdminEmail(null);
  }, []);

  const requireAdmin = useCallback((): MutationResult | null => {
    if (!isAdminAuthenticated) {
      return { ok: false, error: 'Non autorisé : authentification administrateur requise.' };
    }
    return null;
  }, [isAdminAuthenticated]);

  const appendVersion = useCallback(
    (
      prev: PortfolioDataState,
      entityType: string,
      entityId: string,
      action: ContentVersionEntry['action'],
      summary: string
    ): ContentVersionEntry[] => {
      const { versions: _omit, ...snap } = prev;
      const nextList: ContentVersionEntry[] = [
        {
          id: 'ver-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          entityType,
          entityId,
          action,
          summary,
          timestamp: new Date().toISOString(),
          author: adminEmail || 'admin',
          snapshot: snap,
        },
        ...prev.versions.slice(0, 79),
      ];
      return nextList.map((entry, idx) => (idx < 10 ? entry : { ...entry, snapshot: undefined }));
    },
    [adminEmail]
  );

  const updateProfile = useCallback(
    async (patch: Partial<ManagedProfile>): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const now = new Date().toISOString();
      const next: PortfolioDataState = {
        ...data,
        profile: { ...data.profile, ...patch, updatedAt: now },
        versions: appendVersion(data, 'profile', 'douae-rahmani', 'update', 'Mise à jour du profil public'),
      };
      persistAndBroadcast(next, 'Profil mis à jour en temps réel');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const upsertProject = useCallback(
    async (project: ManagedProject): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const exists = data.projects.some((p) => p.id === project.id);
      const stamped = { ...project, updatedAt: new Date().toISOString() };
      const projects = exists
        ? data.projects.map((p) => (p.id === project.id ? stamped : p))
        : [...data.projects, stamped];
      projects.sort((a, b) => a.displayOrder - b.displayOrder);

      const sb = await getSupabaseClientAsync();
      if (sb) {
        const { error } = await sb.from('projects').upsert({
          id: stamped.id,
          kind: stamped.kind,
          featured: stamped.featured,
          title_fr: stamped.title.fr,
          title_en: stamped.title.en,
          organization_fr: stamped.organization.fr,
          organization_en: stamped.organization.en,
          period_fr: stamped.period.fr,
          period_en: stamped.period.en,
          year: stamped.year,
          domains: stamped.domains,
          tools: stamped.tools,
          tagline_fr: stamped.tagline.fr,
          tagline_en: stamped.tagline.en,
          context_fr: stamped.context.fr,
          context_en: stamped.context.en,
          objectives: stamped.objectives,
          methodology: stamped.methodology,
          data_used_fr: stamped.dataUsed.fr,
          data_used_en: stamped.dataUsed.en,
          models_and_analyses: stamped.modelsAndAnalyses,
          results_fr: stamped.results.fr,
          results_en: stamped.results.en,
          results_note_fr: stamped.resultsNote.fr,
          results_note_en: stamped.resultsNote.en,
          viz_type: stamped.vizType,
          skills_demonstrated: stamped.skillsDemonstrated,
          limits_fr: stamped.limitsAndPerspectives.fr,
          limits_en: stamped.limitsAndPerspectives.en,
          github_url: stamped.githubUrl || null,
          demo_url: stamped.demoUrl || null,
          media_url: stamped.mediaUrl || null,
          status: stamped.status,
          display_order: stamped.displayOrder,
        });
        if (error) return { ok: false, error: error.message };
      }

      const next: PortfolioDataState = {
        ...data,
        projects,
        versions: appendVersion(
          data,
          'project',
          stamped.id,
          exists ? 'update' : 'create',
          (exists ? 'Modification' : 'Ajout') + ' projet : ' + stamped.title.fr
        ),
      };
      persistAndBroadcast(next, 'Projet « ' + stamped.title.fr + ' » synchronisé');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const deleteProject = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.projects.find((p) => p.id === id);
      const sb = await getSupabaseClientAsync();
      if (sb) {
        const { error } = await sb.from('projects').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      const next: PortfolioDataState = {
        ...data,
        projects: data.projects.filter((p) => p.id !== id),
        missionProjects: data.missionProjects.map((mp) => ({
          ...mp,
          projectIds: mp.projectIds.filter((pid) => pid !== id),
        })),
        versions: appendVersion(data, 'project', id, 'delete', 'Suppression projet : ' + (target?.title.fr || id)),
      };
      persistAndBroadcast(next, 'Projet supprimé & références nettoyées');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const upsertCertification = useCallback(
    async (cert: ManagedCertification): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const exists = data.certifications.some((c) => c.id === cert.id);
      const stamped = { ...cert, updatedAt: new Date().toISOString() };
      const certifications = exists
        ? data.certifications.map((c) => (c.id === cert.id ? stamped : c))
        : [...data.certifications, stamped];
      certifications.sort((a, b) => a.displayOrder - b.displayOrder);

      const sb = await getSupabaseClientAsync();
      if (sb) {
        const { error } = await sb.from('certifications').upsert({
          id: stamped.id,
          title_fr: stamped.title.fr,
          title_en: stamped.title.en,
          issuer: stamped.issuer,
          platform: stamped.platform || null,
          date_label: stamped.date || null,
          year: stamped.year || null,
          credential_url: stamped.credentialUrl || null,
          domains: stamped.domains,
          summary_fr: stamped.summary.fr,
          summary_en: stamped.summary.en,
          status: stamped.status,
          display_order: stamped.displayOrder,
        });
        if (error) return { ok: false, error: error.message };
      }

      const next: PortfolioDataState = {
        ...data,
        certifications,
        versions: appendVersion(
          data,
          'certification',
          stamped.id,
          exists ? 'update' : 'create',
          (exists ? 'Modification' : 'Ajout') + ' certification : ' + stamped.title.fr
        ),
      };
      persistAndBroadcast(next, 'Certification « ' + stamped.title.fr + ' » synchronisée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const deleteCertification = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.certifications.find((c) => c.id === id);
      const sb = await getSupabaseClientAsync();
      if (sb) {
        const { error } = await sb.from('certifications').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      const next: PortfolioDataState = {
        ...data,
        certifications: data.certifications.filter((c) => c.id !== id),
        versions: appendVersion(
          data,
          'certification',
          id,
          'delete',
          'Suppression certification : ' + (target?.title.fr || id)
        ),
      };
      persistAndBroadcast(next, 'Certification supprimée partout');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const upsertSkill = useCallback(
    async (skill: ManagedSkill): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const exists = data.skills.some((s) => s.id === skill.id);
      const stamped = { ...skill, updatedAt: new Date().toISOString() };
      const skills = exists
        ? data.skills.map((s) => (s.id === skill.id ? stamped : s))
        : [...data.skills, stamped];
      skills.sort((a, b) => a.displayOrder - b.displayOrder);
      const next: PortfolioDataState = {
        ...data,
        skills,
        versions: appendVersion(
          data,
          'skill',
          stamped.id,
          exists ? 'update' : 'create',
          (exists ? 'Modification' : 'Ajout') + ' compétence : ' + stamped.name.fr
        ),
      };
      persistAndBroadcast(next, 'Compétence « ' + stamped.name.fr + ' » synchronisée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const deleteSkill = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.skills.find((s) => s.id === id);
      const next: PortfolioDataState = {
        ...data,
        skills: data.skills.filter((s) => s.id !== id),
        versions: appendVersion(data, 'skill', id, 'delete', 'Suppression compétence : ' + (target?.name.fr || id)),
      };
      persistAndBroadcast(next, 'Compétence supprimée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const upsertTimelineStep = useCallback(
    async (step: ManagedTimelineStep): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const exists = data.timeline.some((t) => t.id === step.id);
      const stamped = { ...step, updatedAt: new Date().toISOString() };
      const timeline = exists
        ? data.timeline.map((t) => (t.id === step.id ? stamped : t))
        : [...data.timeline, stamped];
      timeline.sort((a, b) => b.year - a.year || a.displayOrder - b.displayOrder);
      const next: PortfolioDataState = {
        ...data,
        timeline,
        versions: appendVersion(
          data,
          'timeline',
          stamped.id,
          exists ? 'update' : 'create',
          (exists ? 'Modification' : 'Ajout') + ' parcours : ' + stamped.title.fr
        ),
      };
      persistAndBroadcast(next, 'Parcours mis à jour en temps réel');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const deleteTimelineStep = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.timeline.find((t) => t.id === id);
      const next: PortfolioDataState = {
        ...data,
        timeline: data.timeline.filter((t) => t.id !== id),
        versions: appendVersion(data, 'timeline', id, 'delete', 'Suppression parcours : ' + (target?.title.fr || id)),
      };
      persistAndBroadcast(next, 'Étape supprimée du parcours');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const upsertAchievement = useCallback(
    async (ach: ManagedAchievement): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const exists = data.achievements.some((a) => a.id === ach.id);
      const stamped = { ...ach, updatedAt: new Date().toISOString() };
      const achievements = exists
        ? data.achievements.map((a) => (a.id === ach.id ? stamped : a))
        : [...data.achievements, stamped];
      const next: PortfolioDataState = {
        ...data,
        achievements,
        versions: appendVersion(data, 'achievement', stamped.id, exists ? 'update' : 'create', 'Distinction : ' + stamped.title.fr),
      };
      persistAndBroadcast(next, 'Actualité / distinction synchronisée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const deleteAchievement = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const next: PortfolioDataState = {
        ...data,
        achievements: data.achievements.filter((a) => a.id !== id),
        versions: appendVersion(data, 'achievement', id, 'delete', 'Suppression distinction ' + id),
      };
      persistAndBroadcast(next, 'Distinction supprimée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const updateMissionProjects = useCallback(
    async (missionId: string, projectIds: string[]): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const next: PortfolioDataState = {
        ...data,
        missionProjects: data.missionProjects.map((mp) =>
          mp.missionId === missionId ? { ...mp, projectIds } : mp
        ),
        versions: appendVersion(data, 'mission_projects', missionId, 'update', 'Mise à jour des projets liés à ' + missionId),
      };
      persistAndBroadcast(next, 'Liens mission ↔ projets synchronisés');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const updateSiteSettings = useCallback(
    async (patch: Partial<SiteSettings>): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const next: PortfolioDataState = {
        ...data,
        siteSettings: { ...data.siteSettings, ...patch, updatedAt: new Date().toISOString() },
        versions: appendVersion(data, 'site_settings', 'global', 'update', 'Mise à jour des paramètres du site'),
      };
      persistAndBroadcast(next, 'Paramètres mis à jour');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const reorderItems = <T extends { id: string; displayOrder: number; updatedAt: string }>(
    list: T[],
    id: string,
    direction: 'up' | 'down'
  ): T[] | null => {
    const sorted = [...list].sort((a, b) => a.displayOrder - b.displayOrder);
    const idx = sorted.findIndex((item) => item.id === id);
    if (idx < 0) return null;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return null;
    const copy = [...sorted];
    [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
    const now = new Date().toISOString();
    return copy.map((item, i) => ({ ...item, displayOrder: i + 1, updatedAt: now }));
  };

  const reorderProjects = useCallback(
    async (id: string, direction: 'up' | 'down'): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const reordered = reorderItems(data.projects, id, direction);
      if (!reordered) return { ok: true };
      const next: PortfolioDataState = {
        ...data,
        projects: reordered,
        versions: appendVersion(data, 'project', id, 'update', 'Réorganisation des projets'),
      };
      persistAndBroadcast(next, 'Ordre des projets synchronisé');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const toggleArchiveProject = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.projects.find((p) => p.id === id);
      if (!target) return { ok: false, error: 'Projet introuvable.' };
      const nextStatus: ContentStatus = target.status === 'archived' ? 'published' : 'archived';
      const now = new Date().toISOString();
      const projects = data.projects.map((p) => (p.id === id ? { ...p, status: nextStatus, updatedAt: now } : p));
      const next: PortfolioDataState = {
        ...data,
        projects,
        versions: appendVersion(
          data,
          'project',
          id,
          nextStatus === 'archived' ? 'archive' : 'publish',
          (nextStatus === 'archived' ? 'Archivage' : 'Restauration') + ' projet : ' + target.title.fr
        ),
      };
      persistAndBroadcast(next, nextStatus === 'archived' ? 'Projet archivé' : 'Projet republié');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const reorderCertifications = useCallback(
    async (id: string, direction: 'up' | 'down'): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const reordered = reorderItems(data.certifications, id, direction);
      if (!reordered) return { ok: true };
      const next: PortfolioDataState = {
        ...data,
        certifications: reordered,
        versions: appendVersion(data, 'certification', id, 'update', 'Réorganisation des certifications'),
      };
      persistAndBroadcast(next, 'Ordre des certifications synchronisé');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const toggleArchiveCertification = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.certifications.find((c) => c.id === id);
      if (!target) return { ok: false, error: 'Certification introuvable.' };
      const nextStatus: ContentStatus = target.status === 'archived' ? 'published' : 'archived';
      const now = new Date().toISOString();
      const certifications = data.certifications.map((c) => (c.id === id ? { ...c, status: nextStatus, updatedAt: now } : c));
      const next: PortfolioDataState = {
        ...data,
        certifications,
        versions: appendVersion(
          data,
          'certification',
          id,
          nextStatus === 'archived' ? 'archive' : 'publish',
          (nextStatus === 'archived' ? 'Archivage' : 'Restauration') + ' certification : ' + target.title.fr
        ),
      };
      persistAndBroadcast(next, nextStatus === 'archived' ? 'Certification archivée' : 'Certification republiée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const reorderSkills = useCallback(
    async (id: string, direction: 'up' | 'down'): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const reordered = reorderItems(data.skills, id, direction);
      if (!reordered) return { ok: true };
      const next: PortfolioDataState = {
        ...data,
        skills: reordered,
        versions: appendVersion(data, 'skill', id, 'update', 'Réorganisation des compétences'),
      };
      persistAndBroadcast(next, 'Ordre des compétences synchronisé');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const toggleArchiveSkill = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.skills.find((s) => s.id === id);
      if (!target) return { ok: false, error: 'Compétence introuvable.' };
      const nextStatus: ContentStatus = target.status === 'archived' ? 'published' : 'archived';
      const now = new Date().toISOString();
      const skills = data.skills.map((s) => (s.id === id ? { ...s, status: nextStatus, updatedAt: now } : s));
      const next: PortfolioDataState = {
        ...data,
        skills,
        versions: appendVersion(
          data,
          'skill',
          id,
          nextStatus === 'archived' ? 'archive' : 'publish',
          (nextStatus === 'archived' ? 'Archivage' : 'Restauration') + ' compétence : ' + target.name.fr
        ),
      };
      persistAndBroadcast(next, nextStatus === 'archived' ? 'Compétence archivée' : 'Compétence republiée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const reorderTimeline = useCallback(
    async (id: string, direction: 'up' | 'down'): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const reordered = reorderItems(data.timeline, id, direction);
      if (!reordered) return { ok: true };
      const next: PortfolioDataState = {
        ...data,
        timeline: reordered,
        versions: appendVersion(data, 'timeline', id, 'update', 'Réorganisation du parcours'),
      };
      persistAndBroadcast(next, 'Ordre du parcours synchronisé');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const toggleArchiveTimeline = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.timeline.find((t) => t.id === id);
      if (!target) return { ok: false, error: 'Étape introuvable.' };
      const nextStatus: ContentStatus = target.status === 'archived' ? 'published' : 'archived';
      const now = new Date().toISOString();
      const timeline = data.timeline.map((t) => (t.id === id ? { ...t, status: nextStatus, updatedAt: now } : t));
      const next: PortfolioDataState = {
        ...data,
        timeline,
        versions: appendVersion(
          data,
          'timeline',
          id,
          nextStatus === 'archived' ? 'archive' : 'publish',
          (nextStatus === 'archived' ? 'Archivage' : 'Restauration') + ' parcours : ' + target.title.fr
        ),
      };
      persistAndBroadcast(next, nextStatus === 'archived' ? 'Étape archivée' : 'Étape republiée');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const restoreVersion = useCallback(
    async (versionId: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const entry = data.versions.find((v) => v.id === versionId);
      if (!entry || !entry.snapshot) {
        return { ok: false, error: 'Aucun instantané disponible pour cette entrée.' };
      }
      const restored: PortfolioDataState = {
        ...entry.snapshot,
        versions: appendVersion(data, 'system', versionId, 'restore', 'Restauration avant : ' + entry.summary),
      };
      persistAndBroadcast(restored, 'Version antérieure restaurée en direct');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const exportJsonBackup = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const importJsonBackup = useCallback(
    async (json: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      try {
        const parsed = JSON.parse(json) as PortfolioDataState;
        if (!parsed || !parsed.profile || !Array.isArray(parsed.projects) || !Array.isArray(parsed.certifications)) {
          return { ok: false, error: 'Format JSON invalide.' };
        }
        const next: PortfolioDataState = {
          ...parsed,
          versions: appendVersion(parsed, 'system', 'backup', 'restore', 'Restauration depuis sauvegarde JSON'),
        };
        persistAndBroadcast(next, 'Sauvegarde restaurée');
        return { ok: true };
      } catch {
        return { ok: false, error: 'JSON illisible.' };
      }
    },
    [appendVersion, persistAndBroadcast, requireAdmin]
  );

  const resetToSeed = useCallback(async (): Promise<MutationResult> => {
    const guard = requireAdmin();
    if (guard) return guard;
    const seed = createSeedData();
    persistAndBroadcast(seed, 'Données réinitialisées au socle CV vérifié');
    return { ok: true };
  }, [persistAndBroadcast, requireAdmin]);

  const publishedProjects = useMemo(
    () => data.projects.filter((p) => p.status === 'published').sort((a, b) => a.displayOrder - b.displayOrder),
    [data.projects]
  );
  const publishedCertifications = useMemo(
    () => data.certifications.filter((c) => c.status === 'published').sort((a, b) => a.displayOrder - b.displayOrder),
    [data.certifications]
  );
  const publishedSkills = useMemo(
    () => data.skills.filter((s) => s.status === 'published').sort((a, b) => a.displayOrder - b.displayOrder),
    [data.skills]
  );
  const publishedTimeline = useMemo(() => {
    const base = data.timeline.filter((t) => t.status === 'published');
    const seedCertIds = new Set(['cert-ibm', 'cert-uiuc', 'cert-educba', 'cert-uva', 'cert-ofppt']);
    const certSteps: ManagedTimelineStep[] = publishedCertifications
      .filter((c) => Boolean(c.date || c.year) && !seedCertIds.has(c.id))
      .map((c) => ({
        id: 'tl-' + c.id,
        period: { fr: c.date || String(c.year), en: c.date || String(c.year) },
        year: c.year || new Date().getFullYear(),
        category: 'distinction' as const,
        title: c.title,
        organization: { fr: c.issuer, en: c.issuer },
        description: c.summary,
        highlight: true,
        status: 'published' as const,
        displayOrder: 0,
        updatedAt: c.updatedAt,
      }));
    return [...certSteps, ...base].sort((a, b) => b.year - a.year || a.displayOrder - b.displayOrder);
  }, [data.timeline, publishedCertifications]);

  const publishedAchievements = useMemo(
    () => data.achievements.filter((a) => a.status === 'published').sort((a, b) => a.displayOrder - b.displayOrder),
    [data.achievements]
  );
  const upsertJournalEntry = useCallback(
    async (entry: ManagedJournalEntry): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const exists = data.journal.some((j) => j.id === entry.id);
      const stamped: ManagedJournalEntry = { ...entry, updatedAt: new Date().toISOString() };
      const journal = exists
        ? data.journal.map((j) => (j.id === entry.id ? stamped : j))
        : [stamped, ...data.journal];
      const sb = await getSupabaseClientAsync();
      if (sb) {
        const { error } = await sb.from('journal_entries').upsert({
          id: stamped.id,
          category: stamped.category,
          date_label: stamped.date,
          title_fr: stamped.title.fr,
          title_en: stamped.title.en,
          summary_fr: stamped.summary.fr,
          summary_en: stamped.summary.en,
          source_fr: stamped.source.fr,
          source_en: stamped.source.en,
          status: stamped.status,
          updated_at: stamped.updatedAt,
        });
        if (error) return { ok: false, error: error.message };
      }
      const next: PortfolioDataState = {
        ...data,
        journal,
        versions: appendVersion(
          data,
          'journal',
          stamped.id,
          exists ? 'update' : 'create',
          (exists ? 'Modification' : 'Ajout') + ' brève DR Financial Times : ' + stamped.title.fr
        ),
      };
      persistAndBroadcast(next, 'DR Financial Times mis à jour');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const deleteJournalEntry = useCallback(
    async (id: string): Promise<MutationResult> => {
      const guard = requireAdmin();
      if (guard) return guard;
      const target = data.journal.find((j) => j.id === id);
      const sb = await getSupabaseClientAsync();
      if (sb) {
        const { error } = await sb.from('journal_entries').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      const next: PortfolioDataState = {
        ...data,
        journal: data.journal.filter((j) => j.id !== id),
        versions: appendVersion(
          data,
          'journal',
          id,
          'delete',
          'Suppression brève DR Financial Times : ' + (target?.title.fr || id)
        ),
      };
      persistAndBroadcast(next, 'Brève supprimée du DR Financial Times');
      return { ok: true };
    },
    [appendVersion, data, persistAndBroadcast, requireAdmin]
  );

  const publishedPublications = useMemo(
    () => data.publications.filter((p) => p.status === 'published').sort((a, b) => a.displayOrder - b.displayOrder),
    [data.publications]
  );
  const publishedJournal = useMemo(
    () =>
      (data.journal || [])
        .filter((j) => j.status === 'published')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.journal]
  );

  const value: PortfolioStoreContextValue = {
    data,
    publishedProjects,
    publishedCertifications,
    publishedSkills,
    publishedTimeline,
    publishedAchievements,
    publishedPublications,
    publishedJournal,
    syncMode,
    connectionStatus,
    lastSyncNotice,
    resyncNow,
    isAdminAuthenticated,
    adminEmail,
    authError,
    loginAdmin,
    loginLocalSandbox,
    logoutAdmin,
    updateProfile,
    upsertProject,
    deleteProject,
    upsertCertification,
    deleteCertification,
    upsertSkill,
    deleteSkill,
    upsertTimelineStep,
    deleteTimelineStep,
    upsertAchievement,
    deleteAchievement,
    upsertJournalEntry,
    deleteJournalEntry,
    updateMissionProjects,
    updateSiteSettings,
    reorderProjects,
    toggleArchiveProject,
    reorderCertifications,
    toggleArchiveCertification,
    reorderSkills,
    toggleArchiveSkill,
    reorderTimeline,
    toggleArchiveTimeline,
    restoreVersion,
    exportJsonBackup,
    importJsonBackup,
    resetToSeed,
  };

  return <PortfolioStoreContext.Provider value={value}>{children}</PortfolioStoreContext.Provider>;
};

export function usePortfolioStore(): PortfolioStoreContextValue {
  const ctx = useContext(PortfolioStoreContext);
  if (!ctx) throw new Error('usePortfolioStore must be used within PortfolioStoreProvider');
  return ctx;
}
