"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SETTINGS,
  DEFAULT_USER,
  type UserProfile,
  type UserSettings,
} from "@/lib/types/user";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "@/lib/utils/session-storage";
import { useAssessment } from "@/lib/context/assessment-context";

const USER_KEY = "vedaai-user";
const SETTINGS_KEY = "vedaai-settings";
const AUTH_KEY = "vedaai-authenticated";

const userListeners = new Set<() => void>();

function subscribeUser(onStoreChange: () => void) {
  userListeners.add(onStoreChange);
  return () => {
    userListeners.delete(onStoreChange);
  };
}

function emitUserChange() {
  userListeners.forEach((listener) => listener());
}

function readUser(): UserProfile {
  const raw = getSessionItem(USER_KEY);
  if (!raw) return DEFAULT_USER;
  try {
    return { ...DEFAULT_USER, ...JSON.parse(raw) } as UserProfile;
  } catch {
    return DEFAULT_USER;
  }
}

function readSettings(): UserSettings {
  const raw = getSessionItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as UserSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function readAuthenticated(): boolean {
  const stored = getSessionItem(AUTH_KEY);
  if (stored === null) return true;
  return stored === "true";
}

interface UserContextValue {
  user: UserProfile;
  settings: UserSettings;
  isAuthenticated: boolean;
  updateUser: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  signIn: (email: string, password: string) => boolean;
  signOut: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { reset: resetAssessment } = useAssessment();

  const user = useSyncExternalStore(subscribeUser, readUser, () => DEFAULT_USER);
  const settings = useSyncExternalStore(
    subscribeUser,
    readSettings,
    () => DEFAULT_SETTINGS,
  );
  const isAuthenticated = useSyncExternalStore(
    subscribeUser,
    readAuthenticated,
    () => true,
  );

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    const next = { ...readUser(), ...patch };
    setSessionItem(USER_KEY, JSON.stringify(next));
    emitUserChange();
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    const next = { ...readSettings(), ...patch };
    setSessionItem(SETTINGS_KEY, JSON.stringify(next));
    emitUserChange();
  }, []);

  const signIn = useCallback((email: string, password: string) => {
    if (!email.trim() || !password.trim()) return false;
    updateUser({ email: email.trim() });
    setSessionItem(AUTH_KEY, "true");
    emitUserChange();
    return true;
  }, [updateUser]);

  const signOut = useCallback(() => {
    setSessionItem(AUTH_KEY, "false");
    removeSessionItem("vedaai-assessment");
    removeSessionItem("vedaai-processing-stage");
    removeSessionItem("vedaai-processing-error");
    resetAssessment();
    emitUserChange();
    router.push("/sign-in");
  }, [resetAssessment, router]);

  const value = useMemo(
    () => ({
      user,
      settings,
      isAuthenticated,
      updateUser,
      updateSettings,
      signIn,
      signOut,
    }),
    [
      user,
      settings,
      isAuthenticated,
      updateUser,
      updateSettings,
      signIn,
      signOut,
    ],
  );

  return (
    <UserContext.Provider value={value}>{children}</UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used within UserProvider");
  }
  return ctx;
}
