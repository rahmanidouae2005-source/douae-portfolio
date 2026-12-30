import { useEffect } from 'react';

/**
 * v14.0.0 — Closing-night mode: animated counters on the Financial Lab charts
 * and the analytical dashboard. Numeric readouts count up when they enter view.
 * Disabled under prefers-reduced-motion. Text content is restored exactly.
 */
const NUM_RE = /^(\s*[+\-−]?)(\d+(?:[.,]\d+)?)(\s*(?:%|x|kMAD|MAD|M MAD|ans|years?)?\s*)$/;

export function useClosingCounters(active: boolean, viewMode: string): void {
  useEffect(() => {
    if (!active || viewMode !== 'immersive') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const animated = new WeakSet<Text>();
    const rafs = new Set<number>();

    const animateText = (node: Text) => {
      const original = node.nodeValue ?? '';
      const m = NUM_RE.exec(original);
      if (!m) return;
      const target = parseFloat(m[2].replace(',', '.'));
      if (!Number.isFinite(target)) return;
      const decimals = (m[2].split(/[.,]/)[1] || '').length;
      const comma = m[2].includes(',');
      const parent = node.parentElement;
      if (!parent) return;
      const isSvg = parent instanceof SVGElement;
      const width = parent.getBoundingClientRect().width;
      if (!isSvg) parent.style.minWidth = `${Math.ceil(width)}px`;
      // Keep the rendered width constant while counting (no layout shift):
      // tabular digits + invisible padding up to the final string length.
      parent.style.fontVariantNumeric = 'tabular-nums';
      const finalLen = original.length;
      parent.classList.add('dr-count-anim');
      const start = performance.now();
      const dur = 900;
      const fmt = (v: number) => {
        const s = v.toFixed(decimals);
        return comma ? s.replace('.', ',') : s;
      };
      const tick = (now: number) => {
        const k = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        if (k < 1) {
          const next = `${m[1]}${fmt(target * eased)}${m[3]}`;
          node.nodeValue = next.length < finalLen ? ' '.repeat(finalLen - next.length) + next : next;
          const id = requestAnimationFrame(tick);
          rafs.add(id);
        } else {
          node.nodeValue = original;
        }
      };
      const id = requestAnimationFrame(tick);
      rafs.add(id);
    };

    const collect = (root: Element): Text[] => {
      const out: Text[] = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n = walker.nextNode();
      while (n) {
        const t = n as Text;
        if (!animated.has(t) && NUM_RE.test(t.nodeValue ?? '') && !t.parentElement?.closest('input, select, textarea, option')) {
          out.push(t);
        }
        n = walker.nextNode();
      }
      return out;
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          collect(e.target).forEach((t) => {
            animated.add(t);
            animateText(t);
          });
        });
      },
      { threshold: 0.25 }
    );

    const observeAll = () => {
      ['lab', 'dashboard'].forEach((id) => {
        const sec = document.getElementById(id);
        if (!sec) return;
        sec.querySelectorAll<SVGElement | HTMLElement>('svg text, .font-display, .tabular-nums').forEach((el) => io.observe(el));
      });
    };
    observeAll();
    const mo = new MutationObserver(() => observeAll());
    const main = document.getElementById('main-content');
    if (main) mo.observe(main, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      rafs.forEach((id) => cancelAnimationFrame(id));
    };
  }, [active, viewMode]);
}
