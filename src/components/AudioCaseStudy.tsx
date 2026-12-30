import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Lang } from '../data/types';

interface Props {
  projectId: string;
  title: string;
  lang: Lang;
}

interface AudioManifest {
  files?: Record<string, string>;
}

let manifestPromise: Promise<AudioManifest> | null = null;
function loadManifest(): Promise<AudioManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch(`${import.meta.env.BASE_URL}audio/manifest.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? (r.json() as Promise<AudioManifest>) : {}))
      .catch(() => ({}));
  }
  return manifestPromise;
}

const fmtTime = (s: number) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

/**
 * v14.0.0 — Audio case study player, ready for Douae's own recordings.
 * A recording is only used if it is listed in public/audio/manifest.json,
 * so missing files never trigger failed network requests.
 */
export const AudioCaseStudy: React.FC<Props> = ({ projectId, title, lang }) => {
  const fr = lang === 'fr';
  const [src, setSrc] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let alive = true;
    loadManifest().then((m) => {
      if (!alive) return;
      const f = m.files?.[projectId];
      setSrc(f ? `${import.meta.env.BASE_URL}audio/${f}` : null);
      setChecked(true);
    });
    return () => {
      alive = false;
    };
  }, [projectId]);

  if (!checked) {
    return <div className="dr-audio dr-audio-placeholder" aria-hidden="true" />;
  }

  if (!src) {
    return (
      <div className="dr-audio dr-audio-soon" data-testid={`audio-${projectId}`} data-audio-state="unavailable">
        <span className="dr-audio-soon-icon" aria-hidden="true">
          ♪
        </span>
        <span>{fr ? 'Audio bientôt disponible' : 'Audio coming soon'}</span>
      </div>
    );
  }

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      document.querySelectorAll('audio').forEach((o) => {
        if (o !== a) o.pause();
      });
      a.play().catch(() => setPlaying(false));
    } else {
      a.pause();
    }
  };

  return (
    <div className="dr-audio" data-testid={`audio-${projectId}`} data-audio-state="available">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <button
        type="button"
        onClick={toggle}
        className="dr-audio-btn"
        aria-label={
          playing
            ? fr
              ? `Mettre en pause l’audio : ${title}`
              : `Pause audio: ${title}`
            : fr
              ? `Écouter l’étude de cas : ${title}`
              : `Listen to the case study: ${title}`
        }
      >
        {playing ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
      </button>
      <label className="sr-only" htmlFor={`audio-seek-${projectId}`}>
        {fr ? `Position de lecture : ${title}` : `Playback position: ${title}`}
      </label>
      <input
        id={`audio-seek-${projectId}`}
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(time, duration || 0)}
        onChange={(e) => {
          const a = audioRef.current;
          if (a) a.currentTime = Number(e.target.value);
        }}
        className="dr-audio-seek"
      />
      <span className="dr-audio-time font-mono tabular-nums" aria-hidden="true">
        {fmtTime(time)} / {fmtTime(duration)}
      </span>
    </div>
  );
};
