import { getSupabaseClientAsync } from './supabaseClient';

export type AnalyticsEventType =
  | 'visit'
  | 'project_view'
  | 'office_interaction'
  | 'game_launch'
  | 'mission_complete'
  | 'cv_download'
  | 'message_sent'
  | 'reaction';

export interface AnalyticsSnapshot {
  visits: number;
  projectViews: Record<string, number>;
  officeInteractions: Record<string, number>;
  gameLaunches: number;
  missionsCompleted: number;
  cvDownloads: number;
  messagesSent: number;
  reactions: Record<string, number>;
  feedbackMessages: { id: string; message: string; role?: string; createdAt: string }[];
  engagementSeconds: number;
  lastUpdated: string;
}

const ANALYTICS_KEY = 'dr-portfolio-analytics-v5';
const ANALYTICS_CHANNEL = 'dr-financial-galaxy-analytics';

const EMPTY_ANALYTICS: AnalyticsSnapshot = {
  visits: 0,
  projectViews: {},
  officeInteractions: {},
  gameLaunches: 0,
  missionsCompleted: 0,
  cvDownloads: 0,
  messagesSent: 0,
  reactions: {},
  feedbackMessages: [],
  engagementSeconds: 0,
  lastUpdated: new Date().toISOString(),
};

export function loadAnalytics(): AnalyticsSnapshot {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return { ...EMPTY_ANALYTICS };
    const parsed = JSON.parse(raw) as Partial<AnalyticsSnapshot>;
    return {
      ...EMPTY_ANALYTICS,
      ...parsed,
      projectViews: { ...(parsed.projectViews || {}) },
      officeInteractions: { ...(parsed.officeInteractions || {}) },
      reactions: { ...(parsed.reactions || {}) },
      feedbackMessages: Array.isArray(parsed.feedbackMessages) ? parsed.feedbackMessages : [],
    };
  } catch {
    return { ...EMPTY_ANALYTICS };
  }
}

function saveAndBroadcast(snapshot: AnalyticsSnapshot) {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(snapshot));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(ANALYTICS_CHANNEL);
      ch.postMessage({ type: 'analytics-update', snapshot });
      ch.close();
    }
  } catch {
    // ignore quota errors
  }
}

export async function trackEvent(type: AnalyticsEventType, targetId?: string, meta?: Record<string, unknown>) {
  const current = loadAnalytics();
  switch (type) {
    case 'visit':
      current.visits += 1;
      break;
    case 'project_view':
      if (targetId) current.projectViews[targetId] = (current.projectViews[targetId] || 0) + 1;
      break;
    case 'office_interaction':
      if (targetId) current.officeInteractions[targetId] = (current.officeInteractions[targetId] || 0) + 1;
      break;
    case 'game_launch':
      current.gameLaunches += 1;
      break;
    case 'mission_complete':
      current.missionsCompleted += 1;
      break;
    case 'cv_download':
      current.cvDownloads += 1;
      break;
    case 'message_sent':
      current.messagesSent += 1;
      break;
    case 'reaction':
      if (targetId) current.reactions[targetId] = (current.reactions[targetId] || 0) + 1;
      break;
  }
  current.lastUpdated = new Date().toISOString();
  saveAndBroadcast(current);

  const sb = await getSupabaseClientAsync();
  if (sb) {
    void sb.from('analytics_events').insert({
      event_type: type,
      target_id: targetId || null,
      meta: meta || {},
    });
  }
}

export async function recordFeedbackMessage(message: string, role?: string) {
  const current = loadAnalytics();
  current.feedbackMessages = [
    { id: 'fb-' + Date.now(), message, role, createdAt: new Date().toISOString() },
    ...current.feedbackMessages.slice(0, 49),
  ];
  current.messagesSent += 1;
  current.lastUpdated = new Date().toISOString();
  saveAndBroadcast(current);

  const sb = await getSupabaseClientAsync();
  if (sb) {
    void sb.from('visitor_feedback').insert({ message, visitor_role: role || null });
  }
}

export function addEngagementSeconds(seconds: number) {
  if (seconds <= 0) return;
  const current = loadAnalytics();
  current.engagementSeconds += seconds;
  current.lastUpdated = new Date().toISOString();
  saveAndBroadcast(current);
}

export function resetLocalAnalytics() {
  const fresh = { ...EMPTY_ANALYTICS, lastUpdated: new Date().toISOString() };
  saveAndBroadcast(fresh);
}

export function subscribeAnalytics(onUpdate: (snapshot: AnalyticsSnapshot) => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === ANALYTICS_KEY) onUpdate(loadAnalytics());
  };
  window.addEventListener('storage', onStorage);

  let ch: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    ch = new BroadcastChannel(ANALYTICS_CHANNEL);
    ch.onmessage = (ev) => {
      if (ev.data?.type === 'analytics-update' && ev.data.snapshot) {
        onUpdate(ev.data.snapshot as AnalyticsSnapshot);
      }
    };
  }
  return () => {
    window.removeEventListener('storage', onStorage);
    ch?.close();
  };
}
