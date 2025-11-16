import { createContext, useContext, useMemo, useState } from "react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // "login" | "signup"

  const value = useMemo(() => ({
    authOpen,
    authMode,
    openAuth: (mode = "login") => { setAuthMode(mode); setAuthOpen(true); },
    closeAuth: () => setAuthOpen(false),
  }), [authOpen, authMode]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
