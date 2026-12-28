import { motion, useReducedMotion } from 'framer-motion';

interface SignatureWordmarkProps {
  text?: string;
  className?: string;
}

export function SignatureWordmark({
  text = 'Garikina Bhuvan Kiran',
  className = '',
}: SignatureWordmarkProps) {
  const reducedMotion = useReducedMotion();
  const words = text.split(' ');
  let letterIdx = 0;

  return (
    <p className={`loki-signature ${className}`} aria-label={text}>
      {words.map((word, wIdx) => (
        <span
          key={`w-${wIdx}`}
          className="loki-word"
          style={{ display: 'inline-flex', whiteSpace: 'nowrap' }}
        >
          {Array.from(word).map((char, cIdx) => {
            const currentIdx = letterIdx++;
            const glyphClass = `loki-glyph glyph-${(currentIdx % 7) + 1}`;
            return (
              <motion.span
                key={`gl-${wIdx}-${cIdx}`}
                className={glyphClass}
                aria-hidden="true"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 10, filter: 'blur(6px)', scale: 0.92 }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.42,
                        delay: 0.25 + currentIdx * 0.045,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
              >
                {char}
              </motion.span>
            );
          })}
          {wIdx < words.length - 1 && (
            <span className="loki-space" aria-hidden="true" />
          )}
        </span>
      ))}
    </p>
  );
}
