import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(__dirname, '..', 'data', 'regcheck.db');

function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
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

// Clear existing seed data
db.exec('DELETE FROM regulations; DELETE FROM ingredients;');

interface IngredientRow {
  canonical_id: string;
  name_ja: string;
  name_en: string;
  cas: string | null;
  e_number: string | null;
  fda_substance_id: string | null;
  synonyms: string[];
  function_tags: string[];
}

const ingredients: IngredientRow[] = [
  {
    canonical_id: 'caffeine',
    name_ja: 'カフェイン',
    name_en: 'Caffeine',
    cas: '58-08-2',
    e_number: 'E-1200',
    fda_substance_id: 'caffeine',
    synonyms: ['caffeine', 'カフェイン', '1,3,7-trimethylxanthine', 'trimethylxanthine'],
    function_tags: ['stimulant', 'functional'],
  },
  {
    canonical_id: 'egcg',
    name_ja: 'エピガロカテキンガレート',
    name_en: 'Epigallocatechin gallate (EGCG)',
    cas: '989-51-5',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['EGCG', 'epigallocatechin gallate', 'エピガロカテキンガレート', 'tea polyphenol'],
    function_tags: ['antioxidant', 'functional'],
  },
  {
    canonical_id: 'l-theanine',
    name_ja: 'L-テアニン',
    name_en: 'L-Theanine',
    cas: '3081-61-6',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['l-theanine', 'theanine', 'L-テアニン', 'テアニン'],
    function_tags: ['amino_acid', 'functional'],
  },
  {
    canonical_id: 'stevioside',
    name_ja: 'ステビオシド',
    name_en: 'Stevioside',
    cas: '57817-89-7',
    e_number: 'E-960',
    fda_substance_id: 'stevioside',
    synonyms: ['stevioside', 'ステビオシド', 'stevia glycoside'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'rebaudioside-a',
    name_ja: 'レバウジオシドA',
    name_en: 'Rebaudioside A',
    cas: '58543-16-1',
    e_number: 'E-960a',
    fda_substance_id: null,
    synonyms: ['rebaudioside a', 'reb a', 'レバウジオシドA', 'rebiana'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'sucralose',
    name_ja: 'スクラロース',
    name_en: 'Sucralose',
    cas: '56038-13-2',
    e_number: 'E-955',
    fda_substance_id: 'sucralose',
    synonyms: ['sucralose', 'スクラロース', 'trichlorogalactosucrose'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'aspartame',
    name_ja: 'アスパルテーム',
    name_en: 'Aspartame',
    cas: '22839-47-0',
    e_number: 'E-951',
    fda_substance_id: 'aspartame',
    synonyms: ['aspartame', 'アスパルテーム', 'nutrasweet', 'equal'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'acesulfame-k',
    name_ja: 'アセスルファムカリウム',
    name_en: 'Acesulfame K',
    cas: '55589-62-3',
    e_number: 'E-950',
    fda_substance_id: null,
    synonyms: ['acesulfame k', 'acesulfame potassium', 'ace-k', 'アセスルファムカリウム', 'アセスルファムK'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'sodium-benzoate',
    name_ja: '安息香酸ナトリウム',
    name_en: 'Sodium benzoate',
    cas: '532-32-1',
    e_number: 'E-211',
    fda_substance_id: 'sodium_benzoate',
    synonyms: ['sodium benzoate', '安息香酸ナトリウム', 'benzoate of soda'],
    function_tags: ['preservative'],
  },
  {
    canonical_id: 'potassium-sorbate',
    name_ja: 'ソルビン酸カリウム',
    name_en: 'Potassium sorbate',
    cas: '590-00-1',
    e_number: 'E-202',
    fda_substance_id: 'potassium_sorbate',
    synonyms: ['potassium sorbate', 'ソルビン酸カリウム'],
    function_tags: ['preservative'],
  },
  {
    canonical_id: 'citric-acid',
    name_ja: 'クエン酸',
    name_en: 'Citric acid',
    cas: '77-92-9',
    e_number: 'E-330',
    fda_substance_id: 'citric_acid',
    synonyms: ['citric acid', 'クエン酸', '2-hydroxypropane-1,2,3-tricarboxylic acid'],
    function_tags: ['acidulant', 'antioxidant'],
  },
  {
    canonical_id: 'ascorbic-acid',
    name_ja: 'アスコルビン酸（ビタミンC）',
    name_en: 'Ascorbic acid (Vitamin C)',
    cas: '50-81-7',
    e_number: 'E-300',
    fda_substance_id: 'ascorbic_acid',
    synonyms: ['ascorbic acid', 'vitamin c', 'ビタミンC', 'アスコルビン酸', 'l-ascorbic acid'],
    function_tags: ['antioxidant', 'nutrient'],
  },
  {
    canonical_id: 'tocopherol',
    name_ja: 'トコフェロール（ビタミンE）',
    name_en: 'Tocopherol (Vitamin E)',
    cas: '59-02-9',
    e_number: 'E-307',
    fda_substance_id: 'tocopherol',
    synonyms: ['tocopherol', 'vitamin e', 'ビタミンE', 'トコフェロール', 'alpha-tocopherol'],
    function_tags: ['antioxidant', 'nutrient'],
  },
  {
    canonical_id: 'beta-carotene',
    name_ja: 'ベータカロテン',
    name_en: 'Beta-carotene',
    cas: '7235-40-7',
    e_number: 'E-160a',
    fda_substance_id: 'beta_carotene',
    synonyms: ['beta-carotene', 'β-carotene', 'ベータカロテン', 'provitamin a'],
    function_tags: ['colorant', 'nutrient'],
  },
  {
    canonical_id: 'caramel-color-iv',
    name_ja: 'カラメル色素（クラスIV）',
    name_en: 'Caramel color Class IV',
    cas: null,
    e_number: 'E-150d',
    fda_substance_id: null,
    synonyms: ['caramel color', 'caramel colour', 'カラメル色素', 'class iv caramel', 'sulfite ammonia caramel'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'green-tea-extract',
    name_ja: '緑茶エキス',
    name_en: 'Green tea extract',
    cas: null,
    e_number: null,
    fda_substance_id: null,
    synonyms: ['green tea extract', '緑茶エキス', '緑茶抽出物', 'camellia sinensis extract'],
    function_tags: ['functional', 'antioxidant'],
  },
  {
    canonical_id: 'matcha-powder',
    name_ja: '抹茶パウダー',
    name_en: 'Matcha powder',
    cas: null,
    e_number: null,
    fda_substance_id: null,
    synonyms: ['matcha', 'matcha powder', '抹茶', '抹茶パウダー', 'powdered green tea'],
    function_tags: ['functional'],
  },
  {
    canonical_id: 'oolong-tea-extract',
    name_ja: 'ウーロン茶エキス',
    name_en: 'Oolong tea extract',
    cas: null,
    e_number: null,
    fda_substance_id: null,
    synonyms: ['oolong tea extract', 'ウーロン茶エキス', 'ウーロン茶抽出物', 'wu long tea extract'],
    function_tags: ['functional'],
  },
  {
    canonical_id: 'roasted-barley-extract',
    name_ja: '麦茶エキス（麦焦がし）',
    name_en: 'Roasted barley extract',
    cas: null,
    e_number: null,
    fda_substance_id: null,
    synonyms: ['roasted barley extract', '麦茶エキス', '麦焦がし', 'mugicha extract', 'barley tea extract'],
    function_tags: ['functional'],
  },
  {
    canonical_id: 'ginger-extract',
    name_ja: 'ショウガエキス',
    name_en: 'Ginger extract',
    cas: '84696-15-1',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['ginger extract', 'ショウガエキス', '生姜エキス', 'zingiber officinale extract'],
    function_tags: ['functional', 'flavoring'],
  },
  {
    canonical_id: 'chamomile-extract',
    name_ja: 'カモミールエキス',
    name_en: 'Chamomile extract',
    cas: '84082-60-0',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['chamomile extract', 'カモミールエキス', 'chamomile flower extract', 'matricaria extract'],
    function_tags: ['functional', 'flavoring'],
  },
  {
    canonical_id: 'peppermint-extract',
    name_ja: 'ペパーミントエキス',
    name_en: 'Peppermint extract',
    cas: '84082-70-2',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['peppermint extract', 'ペパーミントエキス', 'mentha piperita extract'],
    function_tags: ['functional', 'flavoring'],
  },
  {
    canonical_id: 'hibiscus-extract',
    name_ja: 'ハイビスカスエキス',
    name_en: 'Hibiscus extract',
    cas: '84775-96-2',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['hibiscus extract', 'ハイビスカスエキス', 'hibiscus sabdariffa extract', 'roselle extract'],
    function_tags: ['functional', 'colorant'],
  },
  {
    canonical_id: 'licorice-root-extract',
    name_ja: 'カンゾウ根エキス（グリチルリチン）',
    name_en: 'Licorice root extract (Glycyrrhizin)',
    cas: '68916-91-6',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['licorice root extract', 'glycyrrhizin', 'カンゾウ根エキス', 'グリチルリチン', 'liquorice extract'],
    function_tags: ['sweetener', 'functional'],
  },
  {
    canonical_id: 'senna-leaf-extract',
    name_ja: 'センナ葉エキス',
    name_en: 'Senna leaf extract',
    cas: '8013-11-4',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['senna extract', 'senna leaf extract', 'センナ葉エキス', 'セナ', 'cassia senna extract'],
    function_tags: ['functional', 'laxative'],
  },
  {
    canonical_id: 'ephedra',
    name_ja: 'マオウ（エフェドラ）',
    name_en: 'Ephedra (Ma Huang)',
    cas: '72926-52-4',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['ephedra', 'ma huang', 'マオウ', 'エフェドラ', 'ephedra sinica', 'ephedrine'],
    function_tags: ['stimulant'],
  },
  {
    canonical_id: 'aristolochic-acid',
    name_ja: 'アリストロキア酸',
    name_en: 'Aristolochic acid',
    cas: '313-67-7',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['aristolochic acid', 'アリストロキア酸', 'aristolochic acid i', 'birthwort'],
    function_tags: ['toxic'],
  },
  {
    canonical_id: 'comfrey-extract',
    name_ja: 'コンフリーエキス',
    name_en: 'Comfrey extract',
    cas: '84696-05-9',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['comfrey extract', 'コンフリーエキス', 'symphytum officinale extract', 'knitbone extract'],
    function_tags: ['functional'],
  },
  {
    canonical_id: 'kava-extract',
    name_ja: 'カバエキス',
    name_en: 'Kava extract',
    cas: '9000-38-8',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['kava extract', 'kava kava', 'カバエキス', 'piper methysticum extract'],
    function_tags: ['functional'],
  },
  {
    canonical_id: 'sodium-cyclamate',
    name_ja: '甘味料（チクロ）',
    name_en: 'Sodium cyclamate',
    cas: '139-05-9',
    e_number: 'E-952',
    fda_substance_id: null,
    synonyms: ['sodium cyclamate', 'cyclamate', 'チクロ', 'サイクラメート', 'cyclamic acid sodium salt'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'saccharin',
    name_ja: 'サッカリン',
    name_en: 'Saccharin',
    cas: '81-07-2',
    e_number: 'E-954',
    fda_substance_id: 'saccharin',
    synonyms: ['saccharin', 'サッカリン', 'benzoic sulfinide', 'sodium saccharin'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'erythritol',
    name_ja: 'エリスリトール',
    name_en: 'Erythritol',
    cas: '149-32-6',
    e_number: 'E-968',
    fda_substance_id: 'erythritol',
    synonyms: ['erythritol', 'エリスリトール', 'meso-erythritol'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'xylitol',
    name_ja: 'キシリトール',
    name_en: 'Xylitol',
    cas: '87-99-0',
    e_number: 'E-967',
    fda_substance_id: 'xylitol',
    synonyms: ['xylitol', 'キシリトール', 'd-xylitol'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'sorbitol',
    name_ja: 'ソルビトール',
    name_en: 'Sorbitol',
    cas: '50-70-4',
    e_number: 'E-420',
    fda_substance_id: 'sorbitol',
    synonyms: ['sorbitol', 'ソルビトール', 'd-sorbitol', 'glucitol'],
    function_tags: ['sweetener', 'humectant'],
  },
  {
    canonical_id: 'maltitol',
    name_ja: 'マルチトール',
    name_en: 'Maltitol',
    cas: '585-88-6',
    e_number: 'E-965',
    fda_substance_id: 'maltitol',
    synonyms: ['maltitol', 'マルチトール', 'maltitol syrup'],
    function_tags: ['sweetener'],
  },
  {
    canonical_id: 'inulin',
    name_ja: 'イヌリン',
    name_en: 'Inulin',
    cas: '9005-80-5',
    e_number: null,
    fda_substance_id: 'inulin',
    synonyms: ['inulin', 'イヌリン', 'chicory inulin', 'fructooligosaccharide'],
    function_tags: ['prebiotic', 'fiber'],
  },
  {
    canonical_id: 'polydextrose',
    name_ja: 'ポリデキストロース',
    name_en: 'Polydextrose',
    cas: '68424-04-4',
    e_number: 'E-1200',
    fda_substance_id: 'polydextrose',
    synonyms: ['polydextrose', 'ポリデキストロース'],
    function_tags: ['fiber', 'bulking_agent'],
  },
  {
    canonical_id: 'pectin',
    name_ja: 'ペクチン',
    name_en: 'Pectin',
    cas: '9000-69-5',
    e_number: 'E-440',
    fda_substance_id: 'pectin',
    synonyms: ['pectin', 'ペクチン', 'apple pectin', 'citrus pectin'],
    function_tags: ['thickener', 'gelling'],
  },
  {
    canonical_id: 'guar-gum',
    name_ja: 'グアーガム',
    name_en: 'Guar gum',
    cas: '9000-30-0',
    e_number: 'E-412',
    fda_substance_id: 'guar_gum',
    synonyms: ['guar gum', 'グアーガム', 'guaran'],
    function_tags: ['thickener', 'stabilizer'],
  },
  {
    canonical_id: 'xanthan-gum',
    name_ja: 'キサンタンガム',
    name_en: 'Xanthan gum',
    cas: '11138-66-2',
    e_number: 'E-415',
    fda_substance_id: 'xanthan_gum',
    synonyms: ['xanthan gum', 'キサンタンガム', 'xanthan'],
    function_tags: ['thickener', 'stabilizer'],
  },
  {
    canonical_id: 'carrageenan',
    name_ja: 'カラギーナン',
    name_en: 'Carrageenan',
    cas: '9000-07-1',
    e_number: 'E-407',
    fda_substance_id: 'carrageenan',
    synonyms: ['carrageenan', 'カラギーナン', 'carrageenan extract'],
    function_tags: ['thickener', 'gelling'],
  },
  {
    canonical_id: 'sodium-alginate',
    name_ja: 'アルギン酸ナトリウム',
    name_en: 'Sodium alginate',
    cas: '9005-38-3',
    e_number: 'E-401',
    fda_substance_id: 'sodium_alginate',
    synonyms: ['sodium alginate', 'アルギン酸ナトリウム', 'algin'],
    function_tags: ['thickener', 'gelling'],
  },
  {
    canonical_id: 'silicon-dioxide',
    name_ja: '二酸化ケイ素',
    name_en: 'Silicon dioxide',
    cas: '7631-86-9',
    e_number: 'E-551',
    fda_substance_id: 'silicon_dioxide',
    synonyms: ['silicon dioxide', '二酸化ケイ素', 'silica', 'amorphous silica'],
    function_tags: ['anti_caking'],
  },
  {
    canonical_id: 'magnesium-stearate',
    name_ja: 'ステアリン酸マグネシウム',
    name_en: 'Magnesium stearate',
    cas: '557-04-0',
    e_number: 'E-572',
    fda_substance_id: 'magnesium_stearate',
    synonyms: ['magnesium stearate', 'ステアリン酸マグネシウム'],
    function_tags: ['anti_caking', 'lubricant'],
  },
  {
    canonical_id: 'zinc-gluconate',
    name_ja: 'グルコン酸亜鉛',
    name_en: 'Zinc gluconate',
    cas: '4468-02-4',
    e_number: null,
    fda_substance_id: 'zinc_gluconate',
    synonyms: ['zinc gluconate', 'グルコン酸亜鉛'],
    function_tags: ['nutrient'],
  },
  {
    canonical_id: 'ferrous-sulfate',
    name_ja: '硫酸第一鉄',
    name_en: 'Ferrous sulfate (Iron)',
    cas: '7720-78-7',
    e_number: null,
    fda_substance_id: 'ferrous_sulfate',
    synonyms: ['ferrous sulfate', 'iron sulfate', '硫酸第一鉄', 'iron(ii) sulfate'],
    function_tags: ['nutrient'],
  },
  {
    canonical_id: 'niacinamide',
    name_ja: 'ニコチンアミド（ビタミンB3）',
    name_en: 'Niacinamide (Vitamin B3)',
    cas: '98-92-0',
    e_number: null,
    fda_substance_id: 'niacinamide',
    synonyms: ['niacinamide', 'nicotinamide', 'ニコチンアミド', 'ビタミンB3', 'vitamin b3'],
    function_tags: ['nutrient'],
  },
  {
    canonical_id: 'pyridoxine-hcl',
    name_ja: '塩酸ピリドキシン（ビタミンB6）',
    name_en: 'Pyridoxine HCl (Vitamin B6)',
    cas: '58-56-0',
    e_number: null,
    fda_substance_id: 'pyridoxine_hydrochloride',
    synonyms: ['pyridoxine hcl', 'pyridoxine hydrochloride', '塩酸ピリドキシン', 'ビタミンB6', 'vitamin b6'],
    function_tags: ['nutrient'],
  },
  {
    canonical_id: 'cyanocobalamin',
    name_ja: 'シアノコバラミン（ビタミンB12）',
    name_en: 'Cyanocobalamin (Vitamin B12)',
    cas: '68-19-9',
    e_number: null,
    fda_substance_id: 'cyanocobalamin',
    synonyms: ['cyanocobalamin', 'ビタミンB12', 'vitamin b12', 'cobalamin'],
    function_tags: ['nutrient'],
  },
  {
    canonical_id: 'folic-acid',
    name_ja: '葉酸',
    name_en: 'Folic acid',
    cas: '59-30-3',
    e_number: null,
    fda_substance_id: 'folic_acid',
    synonyms: ['folic acid', '葉酸', 'folate', 'pteroylglutamic acid'],
    function_tags: ['nutrient'],
  },
  {
    canonical_id: 'tartrazine',
    name_ja: 'タートラジン（黄色4号）',
    name_en: 'Tartrazine (FD&C Yellow 5)',
    cas: '1934-21-0',
    e_number: 'E-102',
    fda_substance_id: 'tartrazine',
    synonyms: ['tartrazine', 'fdc yellow 5', 'fd&c yellow no. 5', 'タートラジン', '黄色4号'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'sunset-yellow',
    name_ja: 'サンセットイエロー（黄色5号）',
    name_en: 'Sunset Yellow FCF (FD&C Yellow 6)',
    cas: '2783-94-0',
    e_number: 'E-110',
    fda_substance_id: 'sunset_yellow_fcf',
    synonyms: ['sunset yellow', 'fdc yellow 6', 'fd&c yellow no. 6', 'サンセットイエロー', '黄色5号'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'brilliant-blue',
    name_ja: 'ブリリアントブルー（青色1号）',
    name_en: 'Brilliant Blue FCF (FD&C Blue 1)',
    cas: '3844-45-9',
    e_number: 'E-133',
    fda_substance_id: 'brilliant_blue_fcf',
    synonyms: ['brilliant blue', 'fdc blue 1', 'fd&c blue no. 1', 'ブリリアントブルー', '青色1号'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'erythrosine',
    name_ja: 'エリスロシン（赤色3号）',
    name_en: 'Erythrosine (FD&C Red 3)',
    cas: '16423-68-0',
    e_number: 'E-127',
    fda_substance_id: 'erythrosine',
    synonyms: ['erythrosine', 'fdc red 3', 'fd&c red no. 3', 'エリスロシン', '赤色3号'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'allura-red',
    name_ja: 'アリュラレッド（赤色40号）',
    name_en: 'Allura Red AC (FD&C Red 40)',
    cas: '25956-17-6',
    e_number: 'E-129',
    fda_substance_id: 'allura_red_ac',
    synonyms: ['allura red', 'fdc red 40', 'fd&c red no. 40', 'アリュラレッド', '赤色40号'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'indigo-carmine',
    name_ja: 'インジゴカーミン（青色2号）',
    name_en: 'Indigo Carmine (FD&C Blue 2)',
    cas: '860-22-0',
    e_number: 'E-132',
    fda_substance_id: 'indigotine',
    synonyms: ['indigo carmine', 'fdc blue 2', 'fd&c blue no. 2', 'インジゴカーミン', 'indigotine', '青色2号'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'chlorophyll',
    name_ja: 'クロロフィル',
    name_en: 'Chlorophyll',
    cas: '479-61-8',
    e_number: 'E-140',
    fda_substance_id: 'chlorophyll',
    synonyms: ['chlorophyll', 'クロロフィル', 'chlorophyllin'],
    function_tags: ['colorant'],
  },
  {
    canonical_id: 'spirulina-extract',
    name_ja: 'スピルリナ抽出物',
    name_en: 'Spirulina extract',
    cas: '724424-92-4',
    e_number: null,
    fda_substance_id: null,
    synonyms: ['spirulina extract', 'スピルリナ抽出物', 'spirulina color', 'phycocyanin'],
    function_tags: ['colorant', 'functional'],
  },
  {
    canonical_id: 'curcumin',
    name_ja: 'クルクミン（ターメリック）',
    name_en: 'Curcumin (Turmeric)',
    cas: '458-37-7',
    e_number: 'E-100',
    fda_substance_id: 'curcumin',
    synonyms: ['curcumin', 'turmeric', 'クルクミン', 'ターメリック', 'diferuloylmethane'],
    function_tags: ['colorant', 'functional'],
  },
  {
    canonical_id: 'annatto-extract',
    name_ja: 'アナトー抽出物',
    name_en: 'Annatto extract',
    cas: '1393-63-1',
    e_number: 'E-160b',
    fda_substance_id: 'annatto_extract',
    synonyms: ['annatto', 'annatto extract', 'アナトー抽出物', 'bixin', 'norbixin'],
    function_tags: ['colorant'],
  },
];

// Insert ingredients
const insertIngredient = db.prepare(`
  INSERT OR REPLACE INTO ingredients (canonical_id, name_ja, name_en, cas, e_number, fda_substance_id, synonyms, function_tags)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const ing of ingredients) {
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

console.log(`Inserted ${ingredients.length} ingredients`);

// Regulation data
interface RegRow {
  country: string;
  category: string;
  ingredient_id: string;
  status: string;
  limit_value: number | null;
  limit_unit: string | null;
  condition_note: string | null;
  source_name: string;
  source_url: string;
  effective_date: string | null;
  last_verified_at: string;
}

const NOW = '2024-01-01';

const regulations: RegRow[] = [
  // ========== CAFFEINE ==========
  { country: 'US', category: 'all', ingredient_id: 'caffeine', status: 'limited', limit_value: 200, limit_unit: 'mg', condition_note: 'FDA considers caffeine GRAS up to 200mg per serving in beverages; individual products may have different limits', source_name: 'FDA GRAS - Caffeine 21 CFR 182.1180', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-B/section-182.1180', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'caffeine', status: 'limited', limit_value: 320, limit_unit: 'mg', condition_note: '飲料1日摂取量320mg以下。ラベル表示義務あり。台湾TFDA規定', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== EGCG ==========
  { country: 'US', category: 'tea', ingredient_id: 'egcg', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Naturally present in tea; GRAS as part of green tea extract', source_name: 'FDA - Generally Recognized as Safe (GRAS)', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'US', category: 'health_tea', ingredient_id: 'egcg', status: 'conditional', limit_value: null, limit_unit: null, condition_note: 'Concentrated EGCG supplements may require FDA new dietary ingredient notification if >300mg/day', source_name: 'FDA Dietary Supplement Notification', source_url: 'https://www.fda.gov/food/dietary-supplements/new-dietary-ingredients-ndi-notification-process', effective_date: null, last_verified_at: NOW },
  { country: 'US', category: 'powder_drink', ingredient_id: 'egcg', status: 'conditional', limit_value: null, limit_unit: null, condition_note: 'Safe at tea-equivalent concentrations; concentrated extracts should not exceed 800mg/day', source_name: 'FDA - Generally Recognized as Safe (GRAS)', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'egcg', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '茶由来ポリフェノールとして使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== L-THEANINE ==========
  { country: 'US', category: 'all', ingredient_id: 'l-theanine', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS affirmed; commonly used in functional beverages up to 200mg/serving', source_name: 'FDA GRAS Notice GRN 000209', source_url: 'https://www.fda.gov/food/generally-recognized-safe-gras/gras-notices', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'l-theanine', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'アミノ酸として食品への添加可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== STEVIOSIDE ==========
  { country: 'US', category: 'all', ingredient_id: 'stevioside', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS status for high-purity steviol glycosides (≥95% purity)', source_name: 'FDA GRAS Notice GRN 000252', source_url: 'https://www.fda.gov/food/generally-recognized-safe-gras/gras-notices', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'stevioside', status: 'limited', limit_value: 5.75, limit_unit: 'mg/kg bw/day', condition_note: 'ADI 5.75 mg/kg体重/日。製品カテゴリごとに使用量制限あり', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準 (ステビア配糖体)', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== REBAUDIOSIDE A ==========
  { country: 'US', category: 'all', ingredient_id: 'rebaudioside-a', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS - high purity Rebaudioside A (≥95%)', source_name: 'FDA GRAS Notice GRN 000253', source_url: 'https://www.fda.gov/food/generally-recognized-safe-gras/gras-notices', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'rebaudioside-a', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'ステビア配糖体として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SUCRALOSE ==========
  { country: 'US', category: 'all', ingredient_id: 'sucralose', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Approved food additive 21 CFR 172.831; GMP use', source_name: 'FDA 21 CFR Part 172.831', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-I/section-172.831', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'sucralose', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '台湾で認可された人工甘味料', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ASPARTAME ==========
  { country: 'US', category: 'all', ingredient_id: 'aspartame', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Approved food additive 21 CFR 172.804. PKU warning label required. ADI 50 mg/kg/day', source_name: 'FDA 21 CFR Part 172.804', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-I/section-172.804', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'aspartame', status: 'limited', limit_value: 600, limit_unit: 'mg/kg', condition_note: '飲料600mg/kg以下。フェニルケトン尿症患者への警告表示必要', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ACESULFAME K ==========
  { country: 'US', category: 'all', ingredient_id: 'acesulfame-k', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Approved food additive 21 CFR 172.800', source_name: 'FDA 21 CFR Part 172.800', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-I/section-172.800', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'acesulfame-k', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '台湾で認可された人工甘味料', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SODIUM BENZOATE ==========
  { country: 'US', category: 'all', ingredient_id: 'sodium-benzoate', status: 'limited', limit_value: 1000, limit_unit: 'ppm', condition_note: 'GRAS 21 CFR 184.1733; limit 0.1% in beverages. Note: forms benzene with ascorbic acid', source_name: 'FDA 21 CFR 184.1733', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1733', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'sodium-benzoate', status: 'limited', limit_value: 600, limit_unit: 'mg/kg', condition_note: '飲料600mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== POTASSIUM SORBATE ==========
  { country: 'US', category: 'all', ingredient_id: 'potassium-sorbate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.3640; GMP use in beverages', source_name: 'FDA 21 CFR 182.3640', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-D/section-182.3640', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'potassium-sorbate', status: 'limited', limit_value: 2000, limit_unit: 'mg/kg', condition_note: '飲料2000mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CITRIC ACID ==========
  { country: 'US', category: 'all', ingredient_id: 'citric-acid', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184.1033; GMP use', source_name: 'FDA 21 CFR 184.1033', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1033', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'citric-acid', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ASCORBIC ACID ==========
  { country: 'US', category: 'all', ingredient_id: 'ascorbic-acid', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.3013; GMP use as antioxidant and nutrient', source_name: 'FDA 21 CFR 182.3013', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-D/section-182.3013', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'ascorbic-acid', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== TOCOPHEROL ==========
  { country: 'US', category: 'all', ingredient_id: 'tocopherol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.3890; antioxidant and nutrient', source_name: 'FDA 21 CFR 182.3890', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-D/section-182.3890', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'tocopherol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== BETA-CAROTENE ==========
  { country: 'US', category: 'all', ingredient_id: 'beta-carotene', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.5245; approved color additive', source_name: 'FDA Color Additives - Beta-Carotene 21 CFR 73.95', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-73/subpart-A/section-73.95', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'beta-carotene', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CARAMEL COLOR IV ==========
  { country: 'US', category: 'all', ingredient_id: 'caramel-color-iv', status: 'conditional', limit_value: null, limit_unit: null, condition_note: 'GRAS but Class IV caramel (sulfite-ammonia process) contains 4-methylimidazole (4-MEI); California Prop 65 labeling may apply above 29 mcg/day 4-MEI', source_name: 'FDA GRAS - Caramel 21 CFR 182.1235; FDA 4-MEI Assessment', source_url: 'https://www.fda.gov/food/food-additives-petitions/fda-response-petition-prohibit-use-caramel-colorings-produced-ammonia-and-sulfite-ammonia-processes', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'caramel-color-iv', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== GREEN TEA EXTRACT ==========
  { country: 'US', category: 'all', ingredient_id: 'green-tea-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS as botanical ingredient; high-concentration extracts may require additional review', source_name: 'FDA GRAS - Green tea extract', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'green-tea-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '植物エキスとして使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== MATCHA ==========
  { country: 'US', category: 'all', ingredient_id: 'matcha-powder', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Food ingredient (tea leaf powder); GRAS as food', source_name: 'FDA - Tea as GRAS food ingredient', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'matcha-powder', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '食品として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== OOLONG TEA ==========
  { country: 'US', category: 'all', ingredient_id: 'oolong-tea-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS as tea botanical', source_name: 'FDA GRAS - Tea extracts', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'oolong-tea-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '食品として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ROASTED BARLEY EXTRACT ==========
  { country: 'US', category: 'all', ingredient_id: 'roasted-barley-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS as food ingredient', source_name: 'FDA - Barley as GRAS food ingredient', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'roasted-barley-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '食品として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== GINGER EXTRACT ==========
  { country: 'US', category: 'all', ingredient_id: 'ginger-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.20; natural flavoring', source_name: 'FDA 21 CFR 182.20 - Ginger', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-C/section-182.20', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'ginger-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '香辛料として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CHAMOMILE ==========
  { country: 'US', category: 'all', ingredient_id: 'chamomile-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.20; natural flavoring', source_name: 'FDA 21 CFR 182.20 - Chamomile', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-C/section-182.20', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'chamomile-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '植物エキスとして使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== PEPPERMINT ==========
  { country: 'US', category: 'all', ingredient_id: 'peppermint-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.20; natural flavoring', source_name: 'FDA 21 CFR 182.20 - Peppermint', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-C/section-182.20', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'peppermint-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '植物エキスとして使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== HIBISCUS ==========
  { country: 'US', category: 'all', ingredient_id: 'hibiscus-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS as food ingredient and coloring', source_name: 'FDA - Hibiscus as GRAS botanical', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'hibiscus-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '植物エキスとして使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== LICORICE ROOT ==========
  { country: 'US', category: 'all', ingredient_id: 'licorice-root-extract', status: 'conditional', limit_value: null, limit_unit: null, condition_note: 'GRAS as flavoring; FDA warns excessive consumption (>2oz/day for 2 weeks) may cause heart problems due to glycyrrhizin', source_name: 'FDA - Licorice Root Safety Communication', source_url: 'https://www.fda.gov/consumers/consumer-updates/black-licorice-trick-or-treat', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'licorice-root-extract', status: 'conditional', limit_value: null, limit_unit: null, condition_note: 'グリチルリチン含有量に注意。多量摂取で偽アルドステロン症のリスク', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SENNA - BANNED as food in US ==========
  { country: 'US', category: 'all', ingredient_id: 'senna-leaf-extract', status: 'banned', limit_value: null, limit_unit: null, condition_note: 'Not approved for use in conventional foods or beverages. Only permitted as an OTC drug laxative (21 CFR 334). Use in tea/functional drinks violates FDA regulations', source_name: 'FDA Warning - Senna in Food Products 21 CFR 334', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-D/part-334', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'senna-leaf-extract', status: 'conditional', limit_value: null, limit_unit: null, condition_note: '健康食品・薬用として限定的に認可。飲料への添加には届出・審査が必要', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== EPHEDRA - BANNED ==========
  { country: 'US', category: 'all', ingredient_id: 'ephedra', status: 'banned', limit_value: null, limit_unit: null, condition_note: 'FDA banned dietary supplements containing ephedrine alkaloids from Ephedra sinica (Ma Huang) effective April 12, 2004. Rule finalized 21 CFR 119.1', source_name: 'FDA Final Rule: Dietary Supplements Containing Ephedrine Alkaloids 21 CFR 119.1', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-119', effective_date: '2004-04-12', last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'ephedra', status: 'banned', limit_value: null, limit_unit: null, condition_note: '台湾においても食品・健康食品への使用は禁止', source_name: 'TFDA 禁止使用物質', source_url: 'https://www.fda.gov.tw/TC/site.aspx?sid=4', effective_date: null, last_verified_at: NOW },

  // ========== ARISTOLOCHIC ACID - BANNED ==========
  { country: 'US', category: 'all', ingredient_id: 'aristolochic-acid', status: 'banned', limit_value: null, limit_unit: null, condition_note: 'FDA advised consumers to immediately stop using dietary supplements or botanical products that contain aristolochic acid due to severe kidney disease and cancer risk (2001 advisory, 2014 guidance)', source_name: 'FDA Safety Alert - Aristolochic Acid', source_url: 'https://www.fda.gov/food/dietary-supplement-products-ingredients/aristolochic-acid', effective_date: '2001-05-01', last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'aristolochic-acid', status: 'banned', limit_value: null, limit_unit: null, condition_note: '台湾では食品・健康食品・漢方薬への使用禁止。腎毒性・発がん性あり', source_name: 'TFDA 馬兜鈴酸禁止', source_url: 'https://www.fda.gov.tw/TC/site.aspx?sid=4', effective_date: null, last_verified_at: NOW },

  // ========== COMFREY - BANNED ==========
  { country: 'US', category: 'all', ingredient_id: 'comfrey-extract', status: 'banned', limit_value: null, limit_unit: null, condition_note: 'FDA advised removal of comfrey dietary supplement products from the market (2001) due to serious liver damage (hepatotoxicity) from pyrrolizidine alkaloids', source_name: 'FDA Advisory - Comfrey Products', source_url: 'https://www.fda.gov/food/dietary-supplement-products-ingredients/comfrey', effective_date: '2001-07-06', last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'comfrey-extract', status: 'banned', limit_value: null, limit_unit: null, condition_note: '肝毒性のあるピロリジジンアルカロイドを含むため食品・健康食品への使用禁止', source_name: 'TFDA 禁止使用物質', source_url: 'https://www.fda.gov.tw/TC/site.aspx?sid=4', effective_date: null, last_verified_at: NOW },

  // ========== KAVA ==========
  { country: 'US', category: 'all', ingredient_id: 'kava-extract', status: 'conditional', limit_value: null, limit_unit: null, condition_note: 'FDA issued consumer advisory in 2002 warning of potential liver damage. Not approved for food use; sold as dietary supplement with warning. European countries have banned it', source_name: 'FDA Consumer Advisory - Kava-Containing Dietary Supplements', source_url: 'https://www.fda.gov/food/dietary-supplement-products-ingredients/kava-kava', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'kava-extract', status: 'conditional', limit_value: null, limit_unit: null, condition_note: '肝毒性のリスクのため使用には注意が必要。特定保健用食品としての届出が必要', source_name: 'TFDA 健康食品管理法', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SODIUM CYCLAMATE - BANNED in US ==========
  { country: 'US', category: 'all', ingredient_id: 'sodium-cyclamate', status: 'banned', limit_value: null, limit_unit: null, condition_note: 'Banned by FDA in 1969 after studies suggested a link to bladder cancer in rats. Petition to reinstate has been pending since 1973. 21 CFR 189.135', source_name: 'FDA - Cyclamate Ban 21 CFR 189.135', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-189/subpart-B/section-189.135', effective_date: '1969-10-21', last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'sodium-cyclamate', status: 'limited', limit_value: 500, limit_unit: 'mg/kg', condition_note: '飲料500mg/kg以下。台湾TFDAポジティブリスト収載', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準 (サイクラメート)', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SACCHARIN ==========
  { country: 'US', category: 'all', ingredient_id: 'saccharin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Delisted from Prop 65 in 2000; GRAS for use in beverages. Previously required warning label (removed 2000)', source_name: 'FDA GRAS - Saccharin; National Toxicology Program delisting 2000', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-180/section-180.37', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'saccharin', status: 'limited', limit_value: 200, limit_unit: 'mg/kg', condition_note: '飲料200mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ERYTHRITOL ==========
  { country: 'US', category: 'all', ingredient_id: 'erythritol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184 - Erythritol; GMP use', source_name: 'FDA GRAS Notice GRN 000076', source_url: 'https://www.fda.gov/food/generally-recognized-safe-gras/gras-notices', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'erythritol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== XYLITOL ==========
  { country: 'US', category: 'all', ingredient_id: 'xylitol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS for use in food; 21 CFR 172.395', source_name: 'FDA 21 CFR 172.395', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-D/section-172.395', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'xylitol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SORBITOL ==========
  { country: 'US', category: 'all', ingredient_id: 'sorbitol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184.1835; GMP use', source_name: 'FDA 21 CFR 184.1835', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1835', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'sorbitol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== MALTITOL ==========
  { country: 'US', category: 'all', ingredient_id: 'maltitol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS; 21 CFR 184', source_name: 'FDA GRAS - Maltitol', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'maltitol', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== INULIN ==========
  { country: 'US', category: 'all', ingredient_id: 'inulin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS Notice GRN 000118; dietary fiber', source_name: 'FDA GRAS Notice GRN 000118', source_url: 'https://www.fda.gov/food/generally-recognized-safe-gras/gras-notices', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'inulin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '食物繊維として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== POLYDEXTROSE ==========
  { country: 'US', category: 'all', ingredient_id: 'polydextrose', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Approved food additive 21 CFR 172.841', source_name: 'FDA 21 CFR 172.841', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-I/section-172.841', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'polydextrose', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== PECTIN ==========
  { country: 'US', category: 'all', ingredient_id: 'pectin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184.1588', source_name: 'FDA 21 CFR 184.1588', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1588', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'pectin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== GUAR GUM ==========
  { country: 'US', category: 'all', ingredient_id: 'guar-gum', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184.1339', source_name: 'FDA 21 CFR 184.1339', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1339', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'guar-gum', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== XANTHAN GUM ==========
  { country: 'US', category: 'all', ingredient_id: 'xanthan-gum', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 172.695', source_name: 'FDA 21 CFR 172.695', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-I/section-172.695', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'xanthan-gum', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CARRAGEENAN ==========
  { country: 'US', category: 'all', ingredient_id: 'carrageenan', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 172.620; refined carrageenan only (degraded/poligeenan not approved)', source_name: 'FDA 21 CFR 172.620', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-F/section-172.620', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'carrageenan', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SODIUM ALGINATE ==========
  { country: 'US', category: 'all', ingredient_id: 'sodium-alginate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184.1724', source_name: 'FDA 21 CFR 184.1724', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1724', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'sodium-alginate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SILICON DIOXIDE ==========
  { country: 'US', category: 'all', ingredient_id: 'silicon-dioxide', status: 'limited', limit_value: 2, limit_unit: '%', condition_note: 'GRAS 21 CFR 172.480; not to exceed 2% by weight of food', source_name: 'FDA 21 CFR 172.480', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-F/section-172.480', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'silicon-dioxide', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== MAGNESIUM STEARATE ==========
  { country: 'US', category: 'all', ingredient_id: 'magnesium-stearate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS; commonly used as lubricant in powder products', source_name: 'FDA GRAS - Magnesium stearate', source_url: 'https://www.fda.gov/food/food-ingredients-packaging/generally-recognized-safe-gras', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'magnesium-stearate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GMP使用', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ZINC GLUCONATE ==========
  { country: 'US', category: 'all', ingredient_id: 'zinc-gluconate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS as nutrient supplement; 21 CFR 182.8985', source_name: 'FDA 21 CFR 182.8985', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-I/section-182.8985', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'zinc-gluconate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '栄養強化剤として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== FERROUS SULFATE ==========
  { country: 'US', category: 'all', ingredient_id: 'ferrous-sulfate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 184.1315; nutrient supplement', source_name: 'FDA 21 CFR 184.1315', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1315', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'ferrous-sulfate', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '栄養強化剤として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== NIACINAMIDE ==========
  { country: 'US', category: 'all', ingredient_id: 'niacinamide', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.5535; nutrient supplement', source_name: 'FDA 21 CFR 182.5535', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-F/section-182.5535', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'niacinamide', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '栄養強化剤として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== PYRIDOXINE HCl ==========
  { country: 'US', category: 'all', ingredient_id: 'pyridoxine-hcl', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.5530; vitamin B6', source_name: 'FDA 21 CFR 182.5530', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-F/section-182.5530', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'pyridoxine-hcl', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '栄養強化剤として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CYANOCOBALAMIN ==========
  { country: 'US', category: 'all', ingredient_id: 'cyanocobalamin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 182.5160; vitamin B12', source_name: 'FDA 21 CFR 182.5160', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-182/subpart-F/section-182.5160', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'cyanocobalamin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '栄養強化剤として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== FOLIC ACID ==========
  { country: 'US', category: 'all', ingredient_id: 'folic-acid', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS 21 CFR 172.345; nutrient supplement', source_name: 'FDA 21 CFR 172.345', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-172/subpart-B/section-172.345', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'folic-acid', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '栄養強化剤として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== TARTRAZINE ==========
  { country: 'US', category: 'all', ingredient_id: 'tartrazine', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved color additive 21 CFR 74.705; must be declared on label as "Yellow 5"', source_name: 'FDA Color Additives - FD&C Yellow No. 5 (21 CFR 74.705)', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-74/subpart-A/section-74.705', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'tartrazine', status: 'limited', limit_value: 50, limit_unit: 'mg/kg', condition_note: '飲料50mg/kg以下。ラベル表示義務あり', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SUNSET YELLOW ==========
  { country: 'US', category: 'all', ingredient_id: 'sunset-yellow', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved color additive 21 CFR 74.706; must be declared as "Yellow 6"', source_name: 'FDA Color Additives - FD&C Yellow No. 6 (21 CFR 74.706)', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-74/subpart-A/section-74.706', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'sunset-yellow', status: 'limited', limit_value: 50, limit_unit: 'mg/kg', condition_note: '飲料50mg/kg以下。ラベル表示義務あり', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== BRILLIANT BLUE ==========
  { country: 'US', category: 'all', ingredient_id: 'brilliant-blue', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved color additive 21 CFR 74.101; declared as "Blue 1"', source_name: 'FDA Color Additives - FD&C Blue No. 1 (21 CFR 74.101)', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-74/subpart-A/section-74.101', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'brilliant-blue', status: 'limited', limit_value: 25, limit_unit: 'mg/kg', condition_note: '飲料25mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ERYTHROSINE ==========
  { country: 'US', category: 'all', ingredient_id: 'erythrosine', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved for food use 21 CFR 74.303 (Note: banned for cosmetics/externally applied drugs). Declared as "Red 3"', source_name: 'FDA Color Additives - FD&C Red No. 3 (21 CFR 74.303)', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-74/subpart-A/section-74.303', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'erythrosine', status: 'limited', limit_value: 50, limit_unit: 'mg/kg', condition_note: '飲料50mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ALLURA RED ==========
  { country: 'US', category: 'all', ingredient_id: 'allura-red', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved color additive 21 CFR 74.340; declared as "Red 40"', source_name: 'FDA Color Additives - FD&C Red No. 40 (21 CFR 74.340)', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-74/subpart-A/section-74.340', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'allura-red', status: 'limited', limit_value: 50, limit_unit: 'mg/kg', condition_note: '飲料50mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== INDIGO CARMINE ==========
  { country: 'US', category: 'all', ingredient_id: 'indigo-carmine', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved color additive 21 CFR 74.102; declared as "Blue 2"', source_name: 'FDA Color Additives - FD&C Blue No. 2 (21 CFR 74.102)', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-74/subpart-A/section-74.102', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'indigo-carmine', status: 'limited', limit_value: 25, limit_unit: 'mg/kg', condition_note: '飲料25mg/kg以下', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CHLOROPHYLL ==========
  { country: 'US', category: 'all', ingredient_id: 'chlorophyll', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Exempt from certification as color additive derived from plants; 21 CFR 73.125', source_name: 'FDA Color Additives Exempt From Certification - Chlorophyll 21 CFR 73.125', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-73/subpart-A/section-73.125', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'chlorophyll', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '天然着色料として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== SPIRULINA ==========
  { country: 'US', category: 'all', ingredient_id: 'spirulina-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'FDA approved color additive (spirulina extract) for foods; 21 CFR 73.530', source_name: 'FDA Color Additives - Spirulina Extract 21 CFR 73.530', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-73/subpart-A/section-73.530', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'spirulina-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '天然着色料として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== CURCUMIN ==========
  { country: 'US', category: 'all', ingredient_id: 'curcumin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'GRAS as spice 21 CFR 182.10; exempt from color additive certification as turmeric 21 CFR 73.600', source_name: 'FDA Color Additives - Turmeric 21 CFR 73.600', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-73/subpart-A/section-73.600', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'curcumin', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '天然着色料・スパイスとして使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },

  // ========== ANNATTO ==========
  { country: 'US', category: 'all', ingredient_id: 'annatto-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: 'Exempt from certification; 21 CFR 73.30', source_name: 'FDA Color Additives Exempt From Certification - Annatto Extract 21 CFR 73.30', source_url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-73/subpart-A/section-73.30', effective_date: null, last_verified_at: NOW },
  { country: 'TW', category: 'all', ingredient_id: 'annatto-extract', status: 'allowed', limit_value: null, limit_unit: null, condition_note: '天然着色料として使用可能', source_name: 'TFDA 食品添加物使用範囲及限量暨規格標準', source_url: 'https://consumer.fda.gov.tw/Law/FoodAdditivesList.aspx', effective_date: null, last_verified_at: NOW },
];

const insertReg = db.prepare(`
  INSERT INTO regulations (country, category, ingredient_id, status, limit_value, limit_unit, condition_note, source_name, source_url, effective_date, last_verified_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const reg of regulations) {
  insertReg.run(
    reg.country,
    reg.category,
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

console.log(`Inserted ${regulations.length} regulation records`);
console.log('Seed completed successfully!');
db.close();
