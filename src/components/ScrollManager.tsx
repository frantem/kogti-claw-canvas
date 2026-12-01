import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { scrollToSection } from "@/lib/scrollToSection";

/** Scrolls to the section named in the URL hash, or to the top of a newly opened page. */
const ScrollManager = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    const samePage = previousPath.current === location.pathname;
    const firstRender = previousPath.current === null;
    previousPath.current = location.pathname;

    const id = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (id) {
      scrollToSection(id);
      return;
    }
    // Back/forward keeps the browser's own scroll position.
    if (firstRender || navigationType === "POP") return;
    window.scrollTo({ top: 0, behavior: samePage ? "smooth" : ("instant" as ScrollBehavior) });
  }, [location.key, location.pathname, location.hash, navigationType]);

  return null;
};

export default ScrollManager;
