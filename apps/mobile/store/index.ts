import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import type { User, UserSettings, Favorite, BibleBook, BibleVerse } from "@/types";

export interface Highlight {
  id: string; // verseId
  verseId: number;
  bookId: number;
  chapter: number;
  verse: number;
  color: string;
}

// ─── Bible Store ───────────────────────────────────────────
interface BibleState {
  currentBook: BibleBook | null;
  currentChapter: number;
  currentVersion: string;
  recentVerses: BibleVerse[];
  setCurrentBook: (book: BibleBook) => void;
  setCurrentChapter: (chapter: number) => void;
  setCurrentVersion: (version: string) => void;
  addRecentVerse: (verse: BibleVerse) => void;
}

export const useBibleStore = create<BibleState>()(
  persist(
    (set) => ({
      currentBook: null,
      currentChapter: 1,
      currentVersion: "RVR1960",
      recentVerses: [],
      setCurrentBook: (book) => set({ currentBook: book, currentChapter: 1 }),
      setCurrentChapter: (chapter) => set({ currentChapter: chapter }),
      setCurrentVersion: (version) => set({ currentVersion: version }),
      addRecentVerse: (verse) =>
        set((state) => ({
          recentVerses: [verse, ...state.recentVerses.slice(0, 9)],
        })),
    }),
    {
      name: "bible-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─── Favorites Store ───────────────────────────────────────
interface FavoritesState {
  favorites: Favorite[];
  addFavorite: (fav: Favorite) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (verseId: number) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      addFavorite: (fav) =>
        set((state) => ({ favorites: [fav, ...state.favorites] })),
      removeFavorite: (id) =>
        set((state) => ({ favorites: state.favorites.filter((f) => f.id !== id) })),
      isFavorite: (verseId) => get().favorites.some((f) => f.verseId === verseId),
    }),
    {
      name: "favorites-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─── Highlights Store ──────────────────────────────────────
interface HighlightsState {
  highlights: Highlight[];
  addHighlight: (hl: Highlight) => void;
  removeHighlight: (id: string) => void;
  getHighlightColor: (verseId: number) => string | null;
}

export const useHighlightsStore = create<HighlightsState>()(
  persist(
    (set, get) => ({
      highlights: [],
      addHighlight: (hl) =>
        set((state) => {
          const filtered = state.highlights.filter((h) => h.id !== hl.id);
          return { highlights: [hl, ...filtered] };
        }),
      removeHighlight: (id) =>
        set((state) => ({ highlights: state.highlights.filter((h) => h.id !== id) })),
      getHighlightColor: (verseId) => {
        const hl = get().highlights.find((h) => h.verseId === verseId);
        return hl ? hl.color : null;
      },
    }),
    {
      name: "highlights-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─── User Store ────────────────────────────────────────────
interface UserState {
  user: User | null;
  settings: UserSettings;
  isAuthenticated: boolean;
  deviceId: string;
  
  
  // Freemium
  plan: "free" | "premium";
  aiTokens: number; // Tokens usados hoy (limite 3 para free)
  lastTokenReset: string | null;

  setUser: (user: User | null) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  logout: () => void;

  // Acciones Freemium
  setPlan: (plan: "free" | "premium") => void;
  useAIToken: () => boolean; // retorna false si ya no tiene tokens
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      deviceId: Crypto.randomUUID(),
      plan: "free",
      aiTokens: 0,
      lastTokenReset: null,
      settings: {
        fontSize: 16,
        fontFamily: "serif",
        theme: "dark",
        version: "RVR1960",
        dailyReminderEnabled: false,
      },
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      updateSettings: (settings) =>
        set((state) => ({ settings: { ...state.settings, ...settings } })),
      logout: () => set({ user: null, isAuthenticated: false }),

      setPlan: (plan) => set({ plan }),
      
      useAIToken: () => {
        const { plan, aiTokens, lastTokenReset } = get();
        const today = new Date().toISOString().split("T")[0];

        // Reset tokens if it's a new day
        if (lastTokenReset !== today) {
          set({ aiTokens: 1, lastTokenReset: today });
          return true;
        }

        // Premium has unlimited
        if (plan === "premium") {
          set({ aiTokens: aiTokens + 1 });
          return true;
        }

        // Free has 3
        if (aiTokens < 3) {
          set({ aiTokens: aiTokens + 1 });
          return true;
        }

        return false;
      }
    }),
    {
      name: "user-storage",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state && !state.deviceId) {
          state.deviceId = Crypto.randomUUID();
        }
      },
    }
  )
);

// ─── Reading Plan Store ────────────────────────────────────
export interface ActivePlan {
  planId: string;
  startDate: string;
  completedDays: number[];
}

interface ReadingPlanState {
  activePlans: ActivePlan[];
  startPlan: (planId: string) => void;
  removePlan: (planId: string) => void;
  markDayComplete: (planId: string, day: number) => void;
  markDayIncomplete: (planId: string, day: number) => void;
  isDayCompleted: (planId: string, day: number) => boolean;
  getPlanProgress: (planId: string, totalDays: number) => number;
}

export const useReadingPlanStore = create<ReadingPlanState>()(
  persist(
    (set, get) => ({
      activePlans: [],

      startPlan: (planId) => {
        set((state) => {
          if (state.activePlans.some((p) => p.planId === planId)) return state;
          return {
            activePlans: [
              ...state.activePlans,
              { planId, startDate: new Date().toISOString(), completedDays: [] },
            ],
          };
        });
      },

      removePlan: (planId) => {
        set((state) => ({
          activePlans: state.activePlans.filter((p) => p.planId !== planId),
        }));
      },

      markDayComplete: (planId, day) => {
        set((state) => ({
          activePlans: state.activePlans.map((p) => {
            if (p.planId === planId && !p.completedDays.includes(day)) {
              return { ...p, completedDays: [...p.completedDays, day] };
            }
            return p;
          }),
        }));
      },

      markDayIncomplete: (planId, day) => {
        set((state) => ({
          activePlans: state.activePlans.map((p) => {
            if (p.planId === planId) {
              return { ...p, completedDays: p.completedDays.filter((d) => d !== day) };
            }
            return p;
          }),
        }));
      },

      isDayCompleted: (planId, day) => {
        const plan = get().activePlans.find((p) => p.planId === planId);
        return plan ? plan.completedDays.includes(day) : false;
      },

      getPlanProgress: (planId, totalDays) => {
        const plan = get().activePlans.find((p) => p.planId === planId);
        if (!plan || totalDays === 0) return 0;
        return Math.round((plan.completedDays.length / totalDays) * 100);
      },
    }),
    {
      name: "reading-plan-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─── Progress / Streak Store ───────────────────────────────
interface ProgressState {
  streak: number;           // días consecutivos de lectura
  longestStreak: number;    // mejor racha
  lastReadDate: string | null; // "YYYY-MM-DD"
  chaptersRead: number;     // total capítulos leídos
  totalSessions: number;    // sesiones totales
  notificationHour: number;   // hora para la notificación diaria (default 8am)
  notificationMinute: number;
  notificationsEnabled: boolean;
  recordReadingSession: () => void;
  setNotificationTime: (hour: number, minute: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  resetProgress: () => void;
}

const toDateString = (d: Date) => d.toISOString().split("T")[0];

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      streak: 0,
      longestStreak: 0,
      lastReadDate: null,
      chaptersRead: 0,
      totalSessions: 0,
      notificationHour: 8,
      notificationMinute: 0,
      notificationsEnabled: false,

      recordReadingSession: () => {
        const today = toDateString(new Date());
        const { lastReadDate, streak, longestStreak } = get();

        if (lastReadDate === today) {
          // Ya leyó hoy, solo suma capítulos
          set(s => ({ chaptersRead: s.chaptersRead + 1, totalSessions: s.totalSessions + 1 }));
          return;
        }

        const yesterday = toDateString(new Date(Date.now() - 86400000));
        const newStreak = lastReadDate === yesterday ? streak + 1 : 1;

        set(s => ({
          streak: newStreak,
          longestStreak: Math.max(newStreak, longestStreak),
          lastReadDate: today,
          chaptersRead: s.chaptersRead + 1,
          totalSessions: s.totalSessions + 1,
        }));
      },

      setNotificationTime: (hour, minute) => set({ notificationHour: hour, notificationMinute: minute }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      resetProgress: () => set({ streak: 0, longestStreak: 0, lastReadDate: null, chaptersRead: 0, totalSessions: 0 }),
    }),
    {
      name: "progress-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
