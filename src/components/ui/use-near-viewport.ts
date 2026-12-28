import { useEffect, useState, type RefObject } from "react";

// Keep the server-rendered layout, but initialise a canvas only as it approaches.
export function useNearViewport(ref: RefObject<Element | null>) {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setEntered(true);
    }, { rootMargin: "480px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return entered;
}
