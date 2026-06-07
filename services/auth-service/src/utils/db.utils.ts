import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 3000,
});

db.on('error', (err) => {
  console.error('❌ DB connection error:', err.message);
});

export const connectDB = async (): Promise<void> => {
  const maxRetries = 5;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const client = await db.connect();
      await client.query('SELECT 1');
      client.release();
      console.log('✅ PostgreSQL conectado correctamente');
      return;
    } catch (err) {
      attempt++;
      console.error(`❌ Intento ${attempt}/${maxRetries} fallido:`, (err as Error).message);
      if (attempt === maxRetries) {
        console.error('💀 No se pudo conectar a PostgreSQL. ¿Está Docker corriendo?');
        process.exit(1);
      }
      await new Promise((res) => setTimeout(res, 2000 * attempt));
    }
  }
};
