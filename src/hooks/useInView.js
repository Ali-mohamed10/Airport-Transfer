import { useState, useEffect, useRef } from 'react';

/**
 * A hook that detects when an element is in the viewport.
 * @param {Object} options - IntersectionObserver options
 * @returns {[Object, boolean]} - [ref, isInView]
 */
const useInView = (options = { threshold: 0.1 }) => {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      // Once it's in view, we keep it in view or toggle?
      // Usually for animations, we might want to toggle or just set once.
      // The user said "عند الوصول للسكشن فقط", which might mean it only works when you are there.
      setIsInView(entry.isIntersecting);
    }, options);

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [options]);

  return [ref, isInView];
};

export default useInView;
