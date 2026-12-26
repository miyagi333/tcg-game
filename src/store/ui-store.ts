import { create } from "zustand";

/**
 * Global UI state.
 *
 * Only cross-component UI state lives here (mobile navigation, command menu).
 * Server data stays on the server; future generator state will get its own
 * store so this one stays small and cheap to subscribe to.
 */

type UiState = {
  isMobileNavOpen: boolean;
  openMobileNav: () => void;
  closeMobileNav: () => void;
  toggleMobileNav: () => void;
  setMobileNavOpen: (open: boolean) => void;
};

export const useUiStore = create<UiState>()((set) => ({
  isMobileNavOpen: false,
  openMobileNav: () => set({ isMobileNavOpen: true }),
  closeMobileNav: () => set({ isMobileNavOpen: false }),
  toggleMobileNav: () => set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen })),
  setMobileNavOpen: (open) => set({ isMobileNavOpen: open }),
}));

/**
 * Preferences that persist across sessions.
 *
 * Persisted stores are intentionally kept separate from transient UI state so
 * a future generator store can reuse the same pattern.
 */
type PreferencesState = {
  /** Remember the last export format a visitor picked. */
  preferredExport: "svg" | "png" | "react" | "css";
  setPreferredExport: (format: PreferencesState["preferredExport"]) => void;
};

export const usePreferencesStore = create<PreferencesState>()((set) => ({
  preferredExport: "svg",
  setPreferredExport: (preferredExport) => set({ preferredExport }),
}));
