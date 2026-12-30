import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * v13.1.0 — Editorial transitions controller.
 *
 * 1. Intro curtain lifecycle (markup lives in index.html, shown once per session).
 * 2. Staggered section reveals on scroll (GSAP ScrollTrigger, lazy-loaded).
 * 3. Section curtain wipe on in-page navigation, synchronised with Lenis.
 * 4. Circular reveal on theme change (View Transitions API, graceful fallback).
 *
 * Everything is skipped under prefers-reduced-motion, and nothing is hidden
 * unless this module runs, so the page stays fully readable without JS.
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const INTRO_TOTAL_MS = 1120;
const CURTAIN_COVER_S = 0.42;
const CURTAIN_REVEAL_S = 0.52;

type LenisRef = { current: Lenis | null };

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function animationsDisabled(): boolean {
  return document.documentElement.dataset.animations === 'off';
}

function motionAllowed(): boolean {
  return !prefersReducedMotion() && !animationsDisabled();
}

/* ------------------------------------------------------------------ */
/* 1. Intro curtain                                                    */
/* ------------------------------------------------------------------ */

function setupIntro(): () => void {
  const root = document.documentElement;
  const intro = document.getElementById('dr-intro');
  if (!intro || !root.classList.contains('dr-intro-pending')) {
    intro?.remove();
    return () => {};
  }
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    root.classList.remove('dr-intro-pending', 'dr-intro-skip');
    intro.remove();
    cleanup();
  };
  const skip = () => {
    if (done) return;
    root.classList.add('dr-intro-skip');
    window.setTimeout(finish, 340);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab') return; // keep keyboard navigation natural
    skip();
  };
  const timer = window.setTimeout(finish, INTRO_TOTAL_MS + 80);
  intro.addEventListener('click', skip);
  window.addEventListener('keydown', onKey);
  window.addEventListener('wheel', skip, { passive: true });
  window.addEventListener('touchmove', skip, { passive: true });
  const cleanup = () => {
    window.clearTimeout(timer);
    intro.removeEventListener('click', skip);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('wheel', skip);
    window.removeEventListener('touchmove', skip);
  };
  return () => {
    cleanup();
  };
}

/* ------------------------------------------------------------------ */
/* 2. Staggered section reveals                                        */
/* ------------------------------------------------------------------ */

const REVEAL_SELECTOR = [
  'main section h2',
  'main section h2 + p',
  'main .bento-card',
  'main section#creative-space > div',
  'main footer h2',
].join(', ');

function setupReveals(getMain: () => HTMLElement | null): () => void {
  if (!motionAllowed() || !('IntersectionObserver' in window)) return () => {};
  let disposed = false;
  let cleanupInner: () => void = () => {};

  Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    .then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const main = getMain();
      if (!main) return;

      const seen = new WeakSet<Element>();
      const triggers: ScrollTrigger[] = [];

      const register = () => {
        const candidates = Array.from(main.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)).filter((el) => {
          if (seen.has(el)) return false;
          if (el.closest('[role="dialog"], [aria-modal="true"], [data-dr-no-reveal]')) return false;
          // Skip nested candidates (a card inside an already animated wrapper)
          const parentAnimated = el.parentElement?.closest('[data-dr-reveal]');
          if (parentAnimated && parentAnimated !== el) return false;
          return true;
        });
        if (candidates.length === 0) return;
        const vh = window.innerHeight;
        const pending: HTMLElement[] = [];
        candidates.forEach((el) => {
          seen.add(el);
          const rect = el.getBoundingClientRect();
          // Already on screen (or deep-linked past): leave it as is, no flash.
          if (rect.top < vh * 0.9) return;
          el.dataset.drReveal = 'pending';
          pending.push(el);
        });
        if (pending.length === 0) return;
        const batch = ScrollTrigger.batch(pending, {
          start: 'top 90%',
          once: true,
          onEnter: (entries) => {
            entries.forEach((el, i) => {
              (el as HTMLElement).style.setProperty('--dr-stagger', `${Math.min(i, 5) * 80}ms`);
              (el as HTMLElement).dataset.drReveal = 'in';
            });
          },
        });
        triggers.push(...batch);
      };

      register();

      // Lazy sections (Financial Lab, Arcade…) mount later.
      let moTimer = 0;
      const mo = new MutationObserver(() => {
        window.clearTimeout(moTimer);
        moTimer = window.setTimeout(() => {
          register();
          ScrollTrigger.refresh();
        }, 120);
      });
      mo.observe(main, { childList: true, subtree: true });

      // Keyboard / anchor safety: never leave a focused element invisible.
      const onFocus = (e: FocusEvent) => {
        const t = e.target as HTMLElement | null;
        const hidden = t?.closest<HTMLElement>('[data-dr-reveal="pending"]');
        if (hidden) hidden.dataset.drReveal = 'in';
      };
      document.addEventListener('focusin', onFocus);

      const onReduced = (e: MediaQueryListEvent) => {
        if (!e.matches) return;
        main.querySelectorAll<HTMLElement>('[data-dr-reveal]').forEach((el) => {
          el.dataset.drReveal = 'in';
        });
      };
      const mq = window.matchMedia(REDUCED_MOTION_QUERY);
      mq.addEventListener('change', onReduced);

      cleanupInner = () => {
        mo.disconnect();
        window.clearTimeout(moTimer);
        document.removeEventListener('focusin', onFocus);
        mq.removeEventListener('change', onReduced);
        triggers.forEach((t) => t.kill());
        main.querySelectorAll<HTMLElement>('[data-dr-reveal]').forEach((el) => {
          delete el.dataset.drReveal;
          el.style.removeProperty('--dr-stagger');
        });
      };
    })
    .catch(() => {
      // Chunk failed to load: content simply stays visible.
    });

  return () => {
    disposed = true;
    cleanupInner();
  };
}

/* ------------------------------------------------------------------ */
/* 3. Section curtain on in-page navigation                            */
/* ------------------------------------------------------------------ */

function headerOffset(): number {
  const header = document.querySelector('header');
  return header ? Math.round(header.getBoundingClientRect().height) : 0;
}

function scrollToTarget(target: HTMLElement | null, lenis: Lenis | null, immediate: boolean) {
  const top = target ? Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset()) : 0;
  if (lenis && !immediate) {
    lenis.scrollTo(top, { duration: 1.1 });
  } else if (lenis) {
    lenis.scrollTo(top, { immediate: true });
  } else {
    window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
  }
}

function setupNavCurtain(lenisRef: LenisRef): () => void {
  let curtain: HTMLDivElement | null = null;
  let label: HTMLSpanElement | null = null;
  let busy = false;
  let tl: { kill: () => void } | null = null;

  const ensureCurtain = () => {
    if (curtain) return curtain;
    curtain = document.createElement('div');
    curtain.className = 'dr-nav-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    label = document.createElement('span');
    label.className = 'dr-nav-curtain-label';
    curtain.appendChild(label);
    document.body.appendChild(curtain);
    return curtain;
  };

  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href') || '';
    if (hash.length < 2 || hash === '#main-content' || hash === '#admin') return;
    const main = document.getElementById('main-content');
    if (!main) return; // recruiter view or other mode: native behaviour
    const target = hash === '#top' ? null : document.getElementById(hash.slice(1));
    if (hash !== '#top' && (!target || !main.contains(target))) return;
    if (!motionAllowed()) return; // native smooth/instant anchor behaviour
    if (busy) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    busy = true;

    const el = ensureCurtain();
    const text = (a.dataset.drCurtainLabel || a.textContent || '').trim().replace(/\s+/g, ' ');
    if (label) label.textContent = text.length > 32 ? '' : text;

    const jump = () => {
      scrollToTarget(target, lenisRef.current, true);
      window.history.pushState(null, '', hash);
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    };

    import('gsap')
      .then(({ gsap }) => {
        const tlLocal = gsap.timeline({
          onComplete: () => {
            busy = false;
            gsap.set(el, { visibility: 'hidden' });
          },
        });
        tl = tlLocal;
        tlLocal
          .set(el, { visibility: 'visible', clipPath: 'inset(0% 0% 100% 0%)' })
          .to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: CURTAIN_COVER_S, ease: 'power3.inOut' })
          .add(jump)
          .fromTo(
            el.querySelector('.dr-nav-curtain-label'),
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.26, ease: 'power2.out' },
            '-=0.12'
          )
          .to(el.querySelector('.dr-nav-curtain-label'), { opacity: 0, duration: 0.18, ease: 'power1.in' }, '+=0.08')
          .to(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: CURTAIN_REVEAL_S, ease: 'power3.inOut' }, '<');
      })
      .catch(() => {
        jump();
        busy = false;
      });
  };

  document.addEventListener('click', onClick);
  return () => {
    document.removeEventListener('click', onClick);
    tl?.kill();
    curtain?.remove();
  };
}

/* ------------------------------------------------------------------ */
/* 4. Circular reveal on theme change                                  */
/* ------------------------------------------------------------------ */

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void>; ready: Promise<void> };
};

export function runThemeTransition(apply: () => void, origin?: { x: number; y: number }): void {
  const doc = document as DocWithVT;
  if (!motionAllowed() || typeof doc.startViewTransition !== 'function') {
    apply();
    return;
  }
  const x = origin?.x ?? window.innerWidth - 48;
  const y = origin?.y ?? 32;
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const root = document.documentElement;
  root.classList.add('dr-theme-vt');
  const vt = doc.startViewTransition(apply);
  vt.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove('dr-theme-vt')).catch(() => {});
}

/* ------------------------------------------------------------------ */
/* React hook                                                          */
/* ------------------------------------------------------------------ */

export function useEditorialTransitions(lenisRef: LenisRef, viewMode: string): void {
  useEffect(() => {
    const cleanups = [setupIntro(), setupNavCurtain(lenisRef)];
    return () => cleanups.forEach((c) => c());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (viewMode !== 'immersive') return;
    return setupReveals(() => document.getElementById('main-content'));
  }, [viewMode]);
}
