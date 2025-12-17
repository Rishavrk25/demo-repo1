import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top immediately (instant)
    window.scrollTo(0, 0);
    
    // Also ensure scroll after a brief delay for any animations
    const timer = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 0);
    
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
