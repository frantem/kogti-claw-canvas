import { useState, useEffect, useRef, useSyncExternalStore, ReactNode } from 'react';
import { isDeferredRevealed, subscribeDeferredReveal } from '@/lib/deferredReveal';

interface DeferredSectionProps {
  children: ReactNode;
  delay?: number;
}

const DeferredSection = ({ children, delay = 100 }: DeferredSectionProps) => {
  const [shouldRender, setShouldRender] = useState(false);
  // Menu navigation asks every section to mount so its anchor exists.
  const revealed = useSyncExternalStore(subscribeDeferredReveal, isDeferredRevealed);
  const [isInView, setIsInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px',
        threshold: 0.01
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isInView && !shouldRender) {
      const timer = setTimeout(() => {
        setShouldRender(true);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [isInView, delay, shouldRender]);

  if (!shouldRender && !revealed) {
    return (
      <div ref={ref} className="min-h-[200px] bg-muted/20 deferred-section" />
    );
  }

  return <>{children}</>;
};

export default DeferredSection;