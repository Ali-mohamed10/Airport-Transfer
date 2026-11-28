import { useState, useEffect, useRef } from "react";

export const useCountUp = (end, duration = 2000, startTrigger = true) => {
  const [count, setCount] = useState(0);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (startTrigger && !hasStarted.current) {
      hasStarted.current = true;
      let startTime = null;

      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        setCount(Math.floor(progress * end));

        if (progress < 1) {
          window.requestAnimationFrame(animate);
        }
      };

      window.requestAnimationFrame(animate);
    }
  }, [end, duration, startTrigger]);

  return count;
};
