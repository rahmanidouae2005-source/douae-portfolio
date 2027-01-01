import React, { useEffect, useRef, useState } from 'react';

export const DEFERRED_TARGETS = ['chapter-02', 'chapter-03', 'chapter-04', 'contact'];

export const DeferredSection: React.FC<{ id?: string; children: React.ReactNode; minHeight?: number; paused?: boolean }> = ({
  id,
  children,
  minHeight = 500,
  paused = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => DEFERRED_TARGETS.includes(window.location.hash.slice(1)));

  useEffect(() => {
    if (visible) return;
    const enable = () => setVisible(true);
    window.addEventListener('dr-load-deferred', enable);
    if (paused) {
      return () => window.removeEventListener('dr-load-deferred', enable);
    }
    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window && ref.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
        },
        { rootMargin: '300px 0px' }
      );
      observer.observe(ref.current);
    } else {
      setVisible(true);
    }
    return () => {
      window.removeEventListener('dr-load-deferred', enable);
      observer?.disconnect();
    };
  }, [visible, paused]);

  return (
    <div ref={ref} data-deferred-pending={visible ? undefined : 'true'} style={visible ? undefined : { minHeight }}>
      {visible ? children : <div id={id} data-deferred-placeholder="true" aria-hidden="true" />}
    </div>
  );
};
