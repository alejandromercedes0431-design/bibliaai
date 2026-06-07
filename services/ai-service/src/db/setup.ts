import { pool } from "./db";

async function setupDatabase() {
  try {
    console.log("Setting up database...");
    
    // Enable pgvector extension
    await pool.query("CREATE EXTENSION IF NOT EXISTS vector;");
    console.log("Vector extension enabled.");

    // Create table for Bible verses
    // The vector size depends on the model. all-MiniLM-L6-v2 produces 384 dimensions.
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
    console.log("Table verses_embeddings created.");

    // Create a vector index for faster search (HNSW index)
    await pool.query(`
      CREATE INDEX verses_embeddings_idx 
      ON verses_embeddings USING hnsw (embedding vector_cosine_ops);
    `);
    console.log("Vector index created.");

    console.log("Database setup complete!");
  } catch (error) {
    console.error("Database setup failed:", error);
  } finally {
    await pool.end();
  }
}

setupDatabase();
