"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthChange } from "@/lib/supabase";

const GUEST_USER = {
  uid: "guest",
  email: "guest@riverbed.app",
  displayName: "Guest Writer",
  isGuest: true,
};

const AuthContext = createContext({
  user: null,
  loading: true,
  loginAsGuest: () => {},
  logoutGuest: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for guest session in localStorage
    try {
      const guestSession = localStorage.getItem("riverbed_guest");
      if (guestSession === "true") {
        setUser(GUEST_USER);
        setLoading(false);
        return;
      }
    } catch {}

    // Try Supabase auth — if it fails (no config), just stop loading
    try {
      const unsub = onAuthChange((u) => {
        setUser(u);
        setLoading(false);
      });
      // If onAuthChange returns immediately (no supabase), stop loading
      if (!unsub || typeof unsub !== "function") {
        setLoading(false);
        return;
      }
      return unsub;
    } catch {
      setLoading(false);
    }
  }, []);

  const loginAsGuest = useCallback(() => {
    localStorage.setItem("riverbed_guest", "true");
    setUser(GUEST_USER);
  }, []);

  const logoutGuest = useCallback(() => {
    localStorage.removeItem("riverbed_guest");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, loginAsGuest, logoutGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
