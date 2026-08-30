"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getSessionItem,
  setSessionItem,
} from "@/lib/utils/session-storage";

const SIDEBAR_KEY = "vedaai-sidebar-collapsed";

const sidebarListeners = new Set<() => void>();

function subscribeSidebar(onStoreChange: () => void) {
  sidebarListeners.add(onStoreChange);
  return () => {
    sidebarListeners.delete(onStoreChange);
  };
}

function getSidebarCollapsedSnapshot(): boolean {
  return getSessionItem(SIDEBAR_KEY) === "true";
}

function getSidebarCollapsedServerSnapshot(): boolean {
  return false;
}

function emitSidebarChange() {
  sidebarListeners.forEach((listener) => listener());
}

interface ShellContextValue {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarCollapsedSnapshot,
    getSidebarCollapsedServerSnapshot,
  );

  const [mobileNavOpen, setMobileNavOpenState] = useState(false);

  const toggleSidebar = useCallback(() => {
    const next = !getSidebarCollapsedSnapshot();
    setSessionItem(SIDEBAR_KEY, String(next));
    emitSidebarChange();
  }, []);

  const setMobileNavOpen = useCallback((open: boolean) => {
    setMobileNavOpenState(open);
  }, []);

  return (
    <ShellContext.Provider
      value={{
        sidebarCollapsed,
        toggleSidebar,
        mobileNavOpen,
        setMobileNavOpen,
      }}
    >
      {children}
    </ShellContext.Provider>
  );
}

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    throw new Error("useShell must be used within ShellProvider");
  }
  return ctx;
}
