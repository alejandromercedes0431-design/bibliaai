import { useState, useEffect, useRef } from "react";
import { getChapterVerses } from "@/services/bibleService";
import type { BibleVerse } from "@/types";

interface UseBibleChapterResult {
  verses: BibleVerse[];
  isLoading: boolean;
  isOffline: boolean;
  error: string | null;
  refetch: () => void;
}

export function useBibleChapter(bookId: number, chapter: number): UseBibleChapterResult {
  const [verses, setVerses]       = useState<BibleVerse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const fetchCount                = useRef(0);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    setIsOffline(false);
    const current = ++fetchCount.current;

    try {
      const result = await getChapterVerses(bookId, chapter);
      if (current !== fetchCount.current) return; // Stale response
      setVerses(result);
    } catch (err: any) {
      if (current !== fetchCount.current) return;
      const isNetworkError =
        err?.message?.includes("fetch") ||
        err?.message?.includes("network") ||
        err?.message?.includes("timeout") ||
        err?.name === "AbortError";

      if (isNetworkError) {
        setIsOffline(true);
        setError("Sin conexión a internet. Conectate para leer este capítulo por primera vez.");
      } else {
        setError("No se pudo cargar el capítulo. Intenta de nuevo.");
      }
    } finally {
      if (current === fetchCount.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [bookId, chapter]);

  return { verses, isLoading, isOffline, error, refetch: load };
}
