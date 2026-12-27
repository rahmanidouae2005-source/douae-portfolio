// Cleanly separated Live Presentation Mode adapter.
// Supports optional Firebase Realtime Database via VITE_FIREBASE_DATABASE_URL (no secrets in code).
// When unconfigured, runs in transparent Local Demo Mode (localStorage + BroadcastChannel for multi-tab demos)
// and NEVER simulates fake participants or fake live votes.

export interface LiveQuestion {
  id: string;
  text: string;
  createdAt: number;
}

export interface LiveParticipant {
  name: string;
  score: number;
  votes: number;
}

export interface LiveSessionState {
  code: string;
  slideIndex: number;
  locked: boolean;
  revealed: boolean;
  qaEnabled: boolean;
  votes: Record<string, Record<string, number>>; // slideId -> optionId -> count
  participants?: Record<string, LiveParticipant>;
  timerEndsAt?: number | null;
  questions: LiveQuestion[];
  updatedAt: number;
}

const FIREBASE_DB_URL = (import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined)?.replace(/\/+$/, '') || '';

export function isLiveBackendConfigured(): boolean {
  return Boolean(FIREBASE_DB_URL && FIREBASE_DB_URL.startsWith('https://'));
}

export function generateSessionCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function buildLiveSessionUrl(code: string): string {
  if (typeof window === 'undefined') {
    return `https://rahmanidouae2005-source.github.io/douae-portfolio/?session=${code}#live`;
  }
  const base = window.location.origin + window.location.pathname;
  return `${base}?session=${encodeURIComponent(code)}#live`;
}

function storageKey(code: string): string {
  return `dr-live-session-${code}`;
}

export function createInitialSessionState(code: string): LiveSessionState {
  return {
    code,
    slideIndex: 0,
    locked: false,
    revealed: false,
    qaEnabled: true,
    votes: {},
    participants: {},
    timerEndsAt: null,
    questions: [],
    updatedAt: Date.now(),
  };
}

function readLocal(code: string): LiveSessionState {
  try {
    const raw = localStorage.getItem(storageKey(code));
    if (raw) return JSON.parse(raw) as LiveSessionState;
  } catch {
    // ignore storage parse error
  }
  return createInitialSessionState(code);
}

function writeLocal(state: LiveSessionState): void {
  try {
    localStorage.setItem(storageKey(state.code), JSON.stringify(state));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(`dr-live-${state.code}`);
      ch.postMessage(state);
      ch.close();
    }
  } catch {
    // ignore storage error
  }
}

export async function fetchSessionState(code: string): Promise<LiveSessionState> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await fetch(`${FIREBASE_DB_URL}/sessions/${encodeURIComponent(code)}.json`);
      if (res.ok) {
        const data = (await res.json()) as LiveSessionState | null;
        if (data) return { ...createInitialSessionState(code), ...data };
      }
    } catch {
      // fall back safely
    }
  }
  return readLocal(code);
}

export async function saveSessionState(state: LiveSessionState): Promise<LiveSessionState> {
  const next: LiveSessionState = { ...state, updatedAt: Date.now() };
  writeLocal(next);
  if (isLiveBackendConfigured()) {
    try {
      await fetch(`${FIREBASE_DB_URL}/sessions/${encodeURIComponent(state.code)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
    } catch {
      // keep local state if offline
    }
  }
  return next;
}

export async function recordVote(
  code: string,
  slideId: string,
  optionId: string,
  pseudonym?: string,
  pointsDelta = 0
): Promise<LiveSessionState> {
  const current = await fetchSessionState(code);
  if (current.locked) return current;
  const slideVotes = { ...(current.votes[slideId] || {}) };
  slideVotes[optionId] = (slideVotes[optionId] || 0) + 1;
  const participants = { ...(current.participants || {}) };
  const cleanName = (pseudonym || '').trim().slice(0, 28);
  if (cleanName) {
    const key = cleanName.toLowerCase();
    const prev = participants[key] || { name: cleanName, score: 0, votes: 0 };
    participants[key] = {
      name: cleanName,
      score: prev.score + pointsDelta,
      votes: prev.votes + 1,
    };
  }
  return saveSessionState({
    ...current,
    votes: { ...current.votes, [slideId]: slideVotes },
    participants,
  });
}

export async function recordAnonymousQuestion(
  code: string,
  text: string
): Promise<LiveSessionState> {
  const clean = text.trim().slice(0, 220);
  const current = await fetchSessionState(code);
  if (!clean || !current.qaEnabled) return current;
  const q: LiveQuestion = {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text: clean,
    createdAt: Date.now(),
  };
  return saveSessionState({
    ...current,
    questions: [q, ...current.questions].slice(0, 30),
  });
}

export function subscribeSession(
  code: string,
  onUpdate: (state: LiveSessionState) => void
): () => void {
  let active = true;
  let channel: BroadcastChannel | null = null;

  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(`dr-live-${code}`);
    channel.onmessage = (ev) => {
      if (active && ev.data) onUpdate(ev.data as LiveSessionState);
    };
  }

  const onStorage = (ev: StorageEvent) => {
    if (active && ev.key === storageKey(code) && ev.newValue) {
      try {
        onUpdate(JSON.parse(ev.newValue) as LiveSessionState);
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', onStorage);

  // Poll Firebase REST endpoint every 3s only if backend is configured
  const timer = isLiveBackendConfigured()
    ? window.setInterval(async () => {
        if (!active) return;
        const fresh = await fetchSessionState(code);
        if (active) onUpdate(fresh);
      }, 3000)
    : null;

  return () => {
    active = false;
    window.removeEventListener('storage', onStorage);
    if (channel) channel.close();
    if (timer !== null) window.clearInterval(timer);
  };
}
