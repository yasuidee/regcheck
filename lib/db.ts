import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { Ingredient, Regulation, Product, Assessment, ProductItem, Finding } from './types';

const IS_PROD = process.env.NODE_ENV === 'production';
// Vercel: filesystem is read-only except /tmp; copy bundled DB there on first use
const BUNDLED_PATH = path.join(process.cwd(), 'data', 'regcheck.db');
const DB_PATH = IS_PROD ? '/tmp/regcheck.db' : BUNDLED_PATH;

function ensureDb() {
  if (IS_PROD) {
    if (!fs.existsSync(DB_PATH)) {
      if (fs.existsSync(BUNDLED_PATH)) {
        fs.copyFileSync(BUNDLED_PATH, DB_PATH);
      }
    }
  } else {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  ensureDb();
  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  initSchema(_db);
  return _db;
}

function initSchema(db: Database.Database) {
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
}

export function getIngredient(canonical_id: string): Ingredient | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM ingredients WHERE canonical_id = ?').get(canonical_id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return parseIngredient(row);
}

export function getIngredientByName(name: string): Ingredient | null {
  const db = getDb();
  const lower = name.toLowerCase().trim();
  const row = db.prepare(
    'SELECT * FROM ingredients WHERE LOWER(name_ja) = ? OR LOWER(name_en) = ?'
  ).get(lower, lower) as Record<string, unknown> | undefined;
  if (row) return parseIngredient(row);

  // Search synonyms (exact)
  const all = db.prepare('SELECT * FROM ingredients').all() as Record<string, unknown>[];
  for (const r of all) {
    const synonyms: string[] = JSON.parse((r.synonyms as string) || '[]');
    if (synonyms.some(s => s.toLowerCase() === lower)) {
      return parseIngredient(r);
    }
  }
  // Partial synonym match (contains)
  for (const r of all) {
    const synonyms: string[] = JSON.parse((r.synonyms as string) || '[]');
    if (synonyms.some(s => lower.includes(s.toLowerCase()) || s.toLowerCase().includes(lower))) {
      return parseIngredient(r);
    }
  }
  return null;
}

export function getIngredientsByFunctionTag(tag: string): Ingredient[] {
  const db = getDb();
  const all = db.prepare('SELECT * FROM ingredients').all() as Record<string, unknown>[];
  return all
    .filter(r => {
      const tags: string[] = JSON.parse((r.function_tags as string) || '[]');
      return tags.includes(tag);
    })
    .map(parseIngredient);
}

export function searchIngredients(query: string): Ingredient[] {
  const db = getDb();
  const lower = `%${query.toLowerCase()}%`;
  const rows = db.prepare(
    'SELECT * FROM ingredients WHERE LOWER(name_ja) LIKE ? OR LOWER(name_en) LIKE ? OR LOWER(cas) LIKE ?'
  ).all(lower, lower, lower) as Record<string, unknown>[];
  return rows.map(parseIngredient);
}

function parseIngredient(row: Record<string, unknown>): Ingredient {
  return {
    canonical_id: row.canonical_id as string,
    name_ja: row.name_ja as string,
    name_en: row.name_en as string,
    cas: (row.cas as string) || null,
    e_number: (row.e_number as string) || null,
    fda_substance_id: (row.fda_substance_id as string) || null,
    synonyms: JSON.parse((row.synonyms as string) || '[]'),
    function_tags: JSON.parse((row.function_tags as string) || '[]'),
  };
}

export function getRegulations(ingredient_id: string, country: string, category: string, product_form: string = 'any'): Regulation[] {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM regulations WHERE ingredient_id = ? AND country = ? AND (category = ? OR category = 'all') AND (product_form = ? OR product_form = 'any')"
  ).all(ingredient_id, country, category, product_form) as Record<string, unknown>[];
  return rows.map(r => ({
    ...r,
    product_form: (r.product_form as string) || 'any',
  })) as Regulation[];
}

export function saveProduct(product: Product): void {
  const db = getDb();
  db.prepare(
    'INSERT OR REPLACE INTO products (id, name, category, items) VALUES (?, ?, ?, ?)'
  ).run(product.id, product.name, product.category, JSON.stringify(product.items));
}

export function getProduct(id: string): Product | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as string,
    items: JSON.parse(row.items as string) as ProductItem[],
  };
}

export function saveAssessment(assessment: Assessment): void {
  const db = getDb();
  db.prepare(
    'INSERT OR REPLACE INTO assessments (id, product_id, country, overall, findings, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    assessment.id,
    assessment.product_id,
    assessment.country,
    assessment.overall,
    JSON.stringify(assessment.findings),
    assessment.created_at,
  );
}

export function getAssessment(id: string): Assessment | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM assessments WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: row.id as string,
    product_id: (row.product_id as string) || null,
    country: row.country as string,
    overall: row.overall as 'green' | 'red' | 'yellow',
    findings: JSON.parse(row.findings as string) as Finding[],
    created_at: row.created_at as string,
  };
}

export interface ProductSummary {
  id: string;
  name: string;
  category: string;
  created_at: string;
  assessments: { country: string; overall: 'green' | 'red' | 'yellow' }[];
}

export function getProductSummaries(): ProductSummary[] {
  const db = getDb();
  const products = db.prepare(
    'SELECT p.id, p.name, p.category, MIN(a.created_at) as created_at FROM products p LEFT JOIN assessments a ON p.id = a.product_id GROUP BY p.id ORDER BY created_at DESC'
  ).all() as { id: string; name: string; category: string; created_at: string }[];

  return products.map(p => {
    const assessments = db.prepare(
      'SELECT country, overall FROM assessments WHERE product_id = ?'
    ).all(p.id) as { country: string; overall: 'green' | 'red' | 'yellow' }[];
    return { id: p.id, name: p.name, category: p.category, created_at: p.created_at, assessments };
  });
}

export function getAllAssessmentsByProductId(product_id: string): Assessment[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM assessments WHERE product_id = ?').all(product_id) as Record<string, unknown>[];
  return rows.map(row => ({
    id: row.id as string,
    product_id: (row.product_id as string) || null,
    country: row.country as string,
    overall: row.overall as 'green' | 'red' | 'yellow',
    findings: JSON.parse(row.findings as string) as Finding[],
    created_at: row.created_at as string,
  }));
}
