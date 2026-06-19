import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { pool } from "../db/db";
import { pipeline, env } from "@xenova/transformers";

dotenv.config();

// Evitar que transformers intente usar modelos locales si no están en su carpeta
env.allowLocalModels = false;

const BIBLE_JSON_PATH = path.join(__dirname, "../../../../apps/mobile/assets/data/bible.json");

// Helper: sleep to avoid rate-limiting or CPU overload
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

let extractor: any = null;

async function seedDatabase() {
  console.log("DATABASE_URL is", process.env.DATABASE_URL ? "SET" : "NOT SET");

  console.log("Loading Bible JSON...");
  const rawData = fs.readFileSync(BIBLE_JSON_PATH, "utf-8").replace(/^\uFEFF/, "");
  const bibleData = JSON.parse(rawData);

  console.log("Downloading/Loading embedding model...");
  extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
    quantized: true,
  });

  // Enable pgvector extension in Supabase
  await pool.query(`CREATE EXTENSION IF NOT EXISTS vector;`);

  // We need to first update the table to use 384 dims (MiniLM model)
  await pool.query(`
    DROP TABLE IF EXISTS verses_embeddings;
    CREATE TABLE verses_embeddings (
      id SERIAL PRIMARY KEY,
      book_id INTEGER NOT NULL,
      chapter INTEGER NOT NULL,
      verse INTEGER NOT NULL,
      text TEXT NOT NULL,
      embedding vector(384)
    );
  `);
  await pool.query(`
    CREATE INDEX verses_embeddings_idx 
    ON verses_embeddings USING hnsw (embedding vector_cosine_ops);
  `);
  console.log("Table re-created with 384 dimensions.");

  let totalVerses = 0;
  let batchTexts: string[] = [];
  let batchMeta: { bookId: number; chapterNum: number; verseNum: number; text: string }[] = [];

  const BATCH_SIZE = 50;

  for (let bookIndex = 0; bookIndex < bibleData.length; bookIndex++) {
    const book = bibleData[bookIndex];
    const bookId = bookIndex + 1;

    for (let chapterIndex = 0; chapterIndex < book.chapters.length; chapterIndex++) {
      const chapter = book.chapters[chapterIndex];
      const chapterNum = chapterIndex + 1;

      for (let verseIndex = 0; verseIndex < chapter.length; verseIndex++) {
        const text = chapter[verseIndex];
        const verseNum = verseIndex + 1;
        const contextText = `${book.name || book.abbrev} ${chapterNum}:${verseNum} - ${text}`;

        batchTexts.push(contextText);
        batchMeta.push({ bookId, chapterNum, verseNum, text });

        if (batchTexts.length >= BATCH_SIZE) {
          await flushBatch(batchTexts, batchMeta);
          totalVerses += batchTexts.length;
          console.log(`Inserted ${totalVerses} verses...`);
          batchTexts = [];
          batchMeta = [];
        }
      }
    }
    console.log(`Finished book ${bookId}/${bibleData.length}`);
  }

  // Flush remaining
  if (batchTexts.length > 0) {
    await flushBatch(batchTexts, batchMeta);
    totalVerses += batchTexts.length;
  }

  console.log(`✅ Successfully seeded ${totalVerses} verses into the database!`);
  await pool.end();
}

async function flushBatch(
  texts: string[],
  meta: { bookId: number; chapterNum: number; verseNum: number; text: string }[]
) {
  // Generar embeddings localmente
  const output = await extractor(texts, { pooling: 'mean', normalize: true });
  const embeddingsArray = output.tolist();

  for (let i = 0; i < meta.length; i++) {
    const { bookId, chapterNum, verseNum, text } = meta[i];
    const embedding = embeddingsArray[i];
    await pool.query(
      `INSERT INTO verses_embeddings (book_id, chapter, verse, text, embedding)
       VALUES ($1, $2, $3, $4, $5)`,
      [bookId, chapterNum, verseNum, text, JSON.stringify(embedding)]
    );
  }
}

seedDatabase().catch(err => {
  console.error("Seed failed:", err);
  pool.end();
  process.exit(1);
});
