import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearSession, hasToken, setDairy } from "@/api";

const AuthContext = createContext(null);

/** Holds the signed-in user, the active dairy and the permission helper for the whole app. */
export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(hasToken());

  const reload = useCallback(async () => {
    try {
      let data = await api("me/");
      if (data.role === "choose" && data.dairies.length === 1) {
        setDairy(data.dairies[0].slug);
        data = await api("me/");
      }
      setMe(data);
    } catch {
      clearSession();
      setMe(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (hasToken()) reload(); }, [reload]);

  const value = useMemo(() => ({
    me,
    loading,
    reload,
    logout: () => { api("logout/", "POST").catch(() => {}); clearSession(); setMe(null); },
    switchDairy: (slug) => { setDairy(slug); reload(); },
    isPlatform: me?.role === "platform",
    isFarmer: me?.kind === "FARMER",
    can: (code) => !!me?.perms?.includes(code),
  }), [me, loading, reload]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
