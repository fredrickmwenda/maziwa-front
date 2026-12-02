import { useEffect, useState } from "react";

const read = () => window.location.hash.replace(/^#\/?/, "") || "home";

/** The current screen key, from the URL hash (#/milk). */
export function useRoute() {
  const [key, setKey] = useState(read);
  useEffect(() => {
    const on = () => { if (!window.location.hash || window.location.hash.startsWith("#/")) setKey(read()); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return key;
}

export const href = (key) => `#/${key}`;
export const navigate = (key) => { window.location.hash = href(key); };
export const replaceRoute = (key) => window.history.replaceState(null, "", href(key));
