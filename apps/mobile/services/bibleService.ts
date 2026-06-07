import type { BibleVerse } from "@/types";

// The local bundled Bible data.
// It contains an array of objects: { abbrev, name, chapters: [ ["v1", "v2"], ... ] }
const bibleData = require("@/assets/data/bible.json");

export async function getChapterVerses(bookId: number, chapter: number): Promise<BibleVerse[]> {
  // Since our bookId goes from 1 to 66 and the bible.json array has 66 elements in standard order:
  const bookIndex = bookId - 1;
  const book = bibleData[bookIndex];

  if (!book) {
    throw new Error(`Unknown book id: ${bookId}`);
  }

  // chapter is 1-indexed, so we subtract 1 for the array index
  const chapterIndex = chapter - 1;
  const versesArray: string[] = book.chapters[chapterIndex];

  if (!versesArray) {
    throw new Error(`Unknown chapter: ${chapter}`);
  }

  // Map the string array into our BibleVerse objects
  const verses: BibleVerse[] = versesArray.map((text: string, i: number) => {
    const verseNum = i + 1;
    return {
      id: bookId * 100000 + chapter * 1000 + verseNum,
      bookId,
      chapter,
      verse: verseNum,
      text,
    };
  });

  return verses;
}

export async function isChapterCached(bookId: number, chapter: number): Promise<boolean> {
  // It's local, so it's always cached
  return true;
}

export interface SearchResult extends BibleVerse {
  bookName: string;
}

export async function searchVerses(query: string, limit = 50): Promise<SearchResult[]> {
  const results: SearchResult[] = [];
  const normalizedQuery = query.toLowerCase().trim();

  if (!normalizedQuery) return results;

  // We loop through the in-memory array of books, chapters, and verses
  for (let bookIndex = 0; bookIndex < bibleData.length; bookIndex++) {
    const book = bibleData[bookIndex];
    for (let chapterIndex = 0; chapterIndex < book.chapters.length; chapterIndex++) {
      const chapter = book.chapters[chapterIndex];
      for (let verseIndex = 0; verseIndex < chapter.length; verseIndex++) {
        const verseText = chapter[verseIndex];
        
        if (verseText.toLowerCase().includes(normalizedQuery)) {
          results.push({
            id: (bookIndex + 1) * 100000 + (chapterIndex + 1) * 1000 + (verseIndex + 1),
            bookId: bookIndex + 1,
            chapter: chapterIndex + 1,
            verse: verseIndex + 1,
            text: verseText,
            bookName: book.name,
          });

          if (results.length >= limit) {
            return results;
          }
        }
      }
    }
  }

  return results;
}
