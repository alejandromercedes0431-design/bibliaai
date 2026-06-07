import { readFileSync } from 'fs';
import { join } from 'path';
import { db, connectDB } from '../utils/db.utils';

const runMigrations = async () => {
  await connectDB();

  const migrations = [
    '001_init.sql',
    '002_bible_schema.sql'
  ];

  console.log('🔄 Corriendo migrations...\n');

  for (const file of migrations) {
    try {
      const sql = readFileSync(join(__dirname, file), 'utf8');
      await db.query(sql);
      console.log(`✅ ${file}`);
    } catch (err) {
      console.error(`❌ Error en ${file}:`, (err as Error).message);
      process.exit(1);
    }
  }

  console.log('\n🎉 Todas las migrations corrieron correctamente');
  process.exit(0);
};

runMigrations();
