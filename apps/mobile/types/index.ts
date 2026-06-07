// ─── Biblia ───────────────────────────────────────────────
export interface BibleBook {
  id: number;
  name: string;
  abbr: string;
  testament: "old" | "new";
  chapters: number;
}

export interface BibleChapter {
  bookId: number;
  chapter: number;
  verses: BibleVerse[];
}

export interface BibleVerse {
  id: number;
  bookId: number;
  chapter: number;
  verse: number;
  text: string;
}

export interface BibleVersion {
  id: string;
  name: string;
  abbr: string;
  language: string;
}

// ─── Favoritos ────────────────────────────────────────────
export interface Favorite {
  id: string;
  verseId: number;
  bookId: number;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  note?: string;
  createdAt: string;
}

// ─── Usuario ──────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: "free" | "premium";
  createdAt: string;
}

export interface UserSettings {
  fontSize: number;
  fontFamily: "serif" | "sans";
  theme: "dark" | "light" | "system";
  version: string;
  dailyReminderEnabled: boolean;
  dailyReminderTime?: string;
}

// ─── IA ───────────────────────────────────────────────────
export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AIConversation {
  id: string;
  messages: AIMessage[];
  context?: string;
  createdAt: string;
}

// ─── Nav ──────────────────────────────────────────────────
export type RootStackParamList = {
  "(tabs)": undefined;
  "bible/[bookId]": { bookId: number };
  "bible/[bookId]/[chapter]": { bookId: number; chapter: number };
};
