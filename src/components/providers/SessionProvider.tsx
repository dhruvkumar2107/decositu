"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { SESSION_HINT_COOKIE } from "@/lib/session-cookie";

type SessionContextValue = {
  user: SessionUser | null;
  /** True until we know whether the visitor is signed in. */
  isLoading: boolean;
  refresh: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function hasSessionHint() {
  return document.cookie.split("; ").some((part) => part.startsWith(`${SESSION_HINT_COOKIE}=`));
}

/** Loads the signed-in user in the browser so that public pages can be cached for everyone. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const lastHint = useRef<boolean | null>(null);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    const signedIn = hasSessionHint();
    lastHint.current = signedIn;

    let nextUser: SessionUser | null = null;
    if (signedIn) {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (!response.ok) throw new Error("Session check failed");
        nextUser = ((await response.json()) as { user: SessionUser | null }).user;
      } catch {
        // Try again on the next navigation.
        if (request === latestRequest.current) lastHint.current = null;
      }
    }

    if (request !== latestRequest.current) return;
    setUser(nextUser);
    setIsLoading(false);
  }, []);

  // Fetch on first load, and again only if the visitor has signed in or out since.
  useEffect(() => {
    if (hasSessionHint() !== lastHint.current) void refresh();
  }, [pathname, refresh]);

  const value = useMemo(() => ({ user, isLoading, refresh }), [user, isLoading, refresh]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside SessionProvider");
  return context;
}
