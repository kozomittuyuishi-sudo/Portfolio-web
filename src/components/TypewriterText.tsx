import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  delayMs?: number;
  className?: string;
  as?: 'p' | 'span' | 'h1' | 'h2' | 'h3';
  showCursor?: boolean;
}

export function TypewriterText({
  text,
  speedMs = 24,
  delayMs = 80,
  className = '',
  as: Tag = 'p',
  showCursor = true,
}: TypewriterTextProps) {
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState(reducedMotion ? text.length : 0);
  const [done, setDone] = useState(Boolean(reducedMotion));

  useEffect(() => {
    if (reducedMotion) {
      setCount(text.length);
      setDone(true);
      return;
    }

    setCount(0);
    setDone(false);
    let intervalId: number | undefined;

    const startTimeout = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setCount((prev) => {
          if (prev + 1 >= text.length) {
            if (intervalId) window.clearInterval(intervalId);
            setDone(true);
            return text.length;
          }
          return prev + 1;
        });
      }, speedMs);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimeout);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [text, speedMs, delayMs, reducedMotion]);

  return (
    <Tag className={`tw-text ${done ? 'is-done' : 'is-typing'} ${className}`}>
      {text.slice(0, count)}
      {showCursor && !done && (
        <span className="tw-cursor" aria-hidden="true">
          |
        </span>
      )}
    </Tag>
  );
}
