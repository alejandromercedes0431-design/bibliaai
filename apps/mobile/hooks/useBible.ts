import { useCallback } from "react";
import { useBibleStore, useFavoritesStore } from "@/store";
import { BIBLE_BOOKS } from "@/constants/BibleBooks";
import type { BibleVerse, Favorite } from "@/types";

export function useBible() {
  const {
    currentBook,
    currentChapter,
    currentVersion,
    setCurrentBook,
    setCurrentChapter,
    setCurrentVersion,
  } = useBibleStore();

  const { addFavorite, removeFavorite, isFavorite, favorites } = useFavoritesStore();

  // Navegar a libro por ID
  const goToBook = useCallback(
    (bookId: number) => {
      const book = BIBLE_BOOKS.find((b) => b.id === bookId);
      if (book) setCurrentBook(book);
    },
    [setCurrentBook]
  );

  // Navegar entre capítulos
  const goNextChapter = useCallback(() => {
    if (!currentBook) return false;
    if (currentChapter >= currentBook.chapters) return false;
    setCurrentChapter(currentChapter + 1);
    return true;
  }, [currentBook, currentChapter, setCurrentChapter]);

  const goPrevChapter = useCallback(() => {
    if (currentChapter <= 1) return false;
    setCurrentChapter(currentChapter - 1);
    return true;
  }, [currentChapter, setCurrentChapter]);

  // Toggle favorito
  const toggleFavorite = useCallback(
    (verse: BibleVerse) => {
      if (!currentBook) return;
      if (isFavorite(verse.id)) {
        removeFavorite(String(verse.id));
      } else {
        const fav: Favorite = {
          id: String(verse.id),
          verseId: verse.id,
          bookId: verse.bookId,
          bookName: currentBook.name,
          chapter: verse.chapter,
          verse: verse.verse,
          text: verse.text,
          createdAt: new Date().toISOString(),
        };
        addFavorite(fav);
      }
    },
    [currentBook, isFavorite, addFavorite, removeFavorite]
  );

  // Info del capítulo actual
  const chapterInfo = currentBook
    ? {
        hasPrev: currentChapter > 1,
        hasNext: currentChapter < currentBook.chapters,
        label: `${currentBook.name} ${currentChapter}`,
        progress: Math.round((currentChapter / currentBook.chapters) * 100),
      }
    : null;

  return {
    // State
    currentBook,
    currentChapter,
    currentVersion,
    favorites,
    chapterInfo,
    // Actions
    goToBook,
    goNextChapter,
    goPrevChapter,
    setCurrentVersion,
    toggleFavorite,
    isFavorite,
    // Utils
    allBooks: BIBLE_BOOKS,
    oldTestament: BIBLE_BOOKS.filter((b) => b.testament === "old"),
    newTestament: BIBLE_BOOKS.filter((b) => b.testament === "new"),
  };
}
