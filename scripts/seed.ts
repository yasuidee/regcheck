import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const seedData = require('./seed_v0.json') as {
  ingredients: {
    canonical_id: string;
    name_ja: string;
    name_en: string;
    cas: string | null;
    e_number: string | null;
    fda_substance_id: string | null;
    synonyms: string[];
    function_tags: string[];
  }[];
  regulations: {
    country: string;
    category: string;
    product_form?: string;
    ingredient_id: string;
    status: string;
    limit_value: number | null;
    limit_unit: string | null;
    condition_note: string | null;
    source_name: string;
    source_url: string;
    effective_date: string | null;
    last_verified_at: string;
  }[];
};

const DB_PATH = path.join(__dirname, '..', 'data', 'regcheck.db');

function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDataDir();
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS ingredients (
    canonical_id TEXT PRIMARY KEY,
    name_ja TEXT NOT NULL,
    name_en TEXT NOT NULL,
    cas TEXT,
    e_number TEXT,
    fda_substance_id TEXT,
    synonyms TEXT,
    function_tags TEXT
  );

  CREATE TABLE IF NOT EXISTS regulations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    country TEXT NOT NULL,
    category TEXT NOT NULL,
    product_form TEXT NOT NULL DEFAULT 'any',
    ingredient_id TEXT NOT NULL,
    status TEXT NOT NULL,
    limit_value REAL,
    limit_unit TEXT,
    condition_note TEXT,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    effective_date TEXT,
    last_verified_at TEXT NOT NULL,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(canonical_id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    items TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id TEXT PRIMARY KEY,
    product_id TEXT,
    country TEXT NOT NULL,
    overall TEXT NOT NULL,
    findings TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// Clear and re-seed
db.exec('DELETE FROM regulations; DELETE FROM ingredients;');

const insertIngredient = db.prepare(`
  INSERT OR REPLACE INTO ingredients
    (canonical_id, name_ja, name_en, cas, e_number, fda_substance_id, synonyms, function_tags)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertRegulation = db.prepare(`
  INSERT INTO regulations
    (country, category, product_form, ingredient_id, status, limit_value, limit_unit, condition_note, source_name, source_url, effective_date, last_verified_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const ing of seedData.ingredients) {
  insertIngredient.run(
    ing.canonical_id,
    ing.name_ja,
    ing.name_en,
    ing.cas,
    ing.e_number,
    ing.fda_substance_id,
    JSON.stringify(ing.synonyms),
    JSON.stringify(ing.function_tags),
  );
}

for (const reg of seedData.regulations) {
  insertRegulation.run(
    reg.country,
    reg.category,
    reg.product_form ?? 'any',
    reg.ingredient_id,
    reg.status,
    reg.limit_value,
    reg.limit_unit,
    reg.condition_note,
    reg.source_name,
    reg.source_url,
    reg.effective_date,
    reg.last_verified_at,
  );
}

console.log(`✓ ingredients: ${seedData.ingredients.length} 件`);
console.log(`✓ regulations: ${seedData.regulations.length} 件`);
console.log('Seed completed successfully!');
db.close();
