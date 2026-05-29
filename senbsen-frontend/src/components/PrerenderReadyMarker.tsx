import { useEffect } from 'react';

/**
 * Signals build-time prerender (Playwright) that the SPA shell is mounted.
 * No effect on normal users.
 */
const PrerenderReadyMarker = () => {
  useEffect(() => {
    document.documentElement.setAttribute('data-prerender-ready', 'true');
    return () => {
      document.documentElement.removeAttribute('data-prerender-ready');
    };
  }, []);

  return null;
};

export default PrerenderReadyMarker;
