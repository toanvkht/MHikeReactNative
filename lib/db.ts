import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';

export type DBHike = {
  id?: number;
  name: string;
  location: string;
  date: string; // store as ISO-like text
  parking: string; // 'Yes' | 'No'
  length: string; // numeric string
  lengthUnit: string; // 'km' | 'miles'
  difficulty: string; // 'Easy' | 'Moderate' | 'Hard'
  rating: number; // 0-5
  description?: string;
  trailType?: string;
};

const DB_NAME = 'mhike.db';
const MIGRATION_FLAG = '@mhike_migrated_to_sqlite_v1';
const HIKES_STORAGE_KEY = '@mhike_hikes';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbPromise;
}

// Ensure table exists
export async function initDb(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS hikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      parking TEXT NOT NULL,
      length TEXT NOT NULL,
      lengthUnit TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      rating INTEGER NOT NULL,
      description TEXT,
      trailType TEXT
    );
  `);
}

export async function getAllHikes(): Promise<DBHike[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<DBHike>('SELECT * FROM hikes ORDER BY date DESC, id DESC');
  return rows ?? [];
}

export async function getHikeById(id: number): Promise<DBHike | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<DBHike>('SELECT * FROM hikes WHERE id = ?', [id]);
  return row ?? null;
}

export async function insertHike(hike: DBHike): Promise<number> {
  const db = await getDb();
  const res = await db.runAsync(
    `INSERT INTO hikes (name, location, date, parking, length, lengthUnit, difficulty, rating, description, trailType)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      hike.name,
      hike.location,
      hike.date,
      hike.parking,
      hike.length,
      hike.lengthUnit,
      hike.difficulty,
      hike.rating ?? 0,
      hike.description ?? null,
      hike.trailType ?? null,
    ]
  );
  return res.lastInsertRowId as number;
}

export async function updateHike(hike: DBHike & { id: number }): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE hikes
     SET name = ?, location = ?, date = ?, parking = ?, length = ?, lengthUnit = ?, difficulty = ?, rating = ?, description = ?, trailType = ?
     WHERE id = ?`,
    [
      hike.name,
      hike.location,
      hike.date,
      hike.parking,
      hike.length,
      hike.lengthUnit,
      hike.difficulty,
      hike.rating ?? 0,
      hike.description ?? null,
      hike.trailType ?? null,
      hike.id,
    ]
  );
}

export async function deleteHike(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM hikes WHERE id = ?', [id]);
}

export async function deleteAllHikes(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM hikes');
}

// One-time migration from AsyncStorage to SQLite
export async function migrateFromAsyncStorageIfNeeded(): Promise<void> {
  try {
    const done = await AsyncStorage.getItem(MIGRATION_FLAG);
    if (done) return;

    const stored = await AsyncStorage.getItem(HIKES_STORAGE_KEY);
    if (stored) {
      const list = JSON.parse(stored) as any[];
      for (const item of list) {
        // item may have combined length like "5 km"; split if needed
        let length = '';
        let lengthUnit = 'km';
        if (typeof item.length === 'string') {
          const parts = item.length.split(/\s+/);
          if (parts.length >= 2) {
            length = parts[0];
            lengthUnit = parts[1];
          } else {
            length = item.length;
          }
        }
        const dbHike: DBHike = {
          name: item.name ?? '',
          location: item.location ?? '',
          date: item.date ?? '',
          parking: item.parking ?? 'No',
          length,
          lengthUnit,
          difficulty: item.difficulty ?? 'Easy',
          rating: typeof item.rating === 'number' ? item.rating : parseInt(item.rating ?? '0', 10) || 0,
          description: item.description ?? null,
          trailType: item.trailType ?? null,
        };
        await insertHike(dbHike);
      }
      // Clear old storage optionally
      // await AsyncStorage.removeItem(HIKES_STORAGE_KEY);
    }
    await AsyncStorage.setItem(MIGRATION_FLAG, '1');
  } catch (e) {
    console.warn('Migration from AsyncStorage failed:', e);
  }
}

// Initialize database on module load (safe; idempotent)
initDb().then(migrateFromAsyncStorageIfNeeded).catch((e) => console.error('DB init error', e));
