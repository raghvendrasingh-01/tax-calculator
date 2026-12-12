import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  formatter: (n: number) => string;
  duration?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  formatter,
  duration = 320,
  className = "",
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState<number>(value);
  const currentRef = useRef<number>(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = currentRef.current;
    const targetValue = value;
    if (Math.abs(targetValue - startValue) < 0.001) {
      currentRef.current = targetValue;
      setDisplay(targetValue);
      return;
    }

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startValue + (targetValue - startValue) * eased;
      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = targetValue;
        setDisplay(targetValue);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [value, duration]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
}
