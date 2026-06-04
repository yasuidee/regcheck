'use client';

import { useState, useRef } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface IngredientInput {
  id: string;
  name: string;
  amount: string;
  unit: string;
}

interface SubstituteCandidate {
  canonical_id: string;
  name_ja: string;
  name_en: string;
  source_name: string | null;
  source_url: string | null;
  attribute_note: string;
}

interface Substitution {
  type: 'replace' | 'reduce' | 'change_form' | 'reformulate';
  message: string;
  alternatives?: SubstituteCandidate[];
  limit_value?: number | null;
  limit_unit?: string | null;
  suggested_form?: string;
}

interface Finding {
  ingredient_input: string;
  canonical_id: string | null;
  name_ja: string | null;
  name_en: string | null;
  status: 'green' | 'red' | 'yellow';
  reason: string;
  source_name: string | null;
  source_url: string | null;
  condition_note: string | null;
  amount: number | null;
  unit: string | null;
  substitution?: Substitution | null;
}

interface CountryResult {
  country: string;
  overall: 'green' | 'red' | 'yellow';
  findings: Finding[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_GROUPS = [
  {
    group: '飲料',
    items: [
      { value: 'tea',          icon: '🍵', label: 'お茶・緑茶',         product_form: 'beverage' },
      { value: 'health_tea',   icon: '🌿', label: '健康茶・ハーブティー', product_form: 'beverage' },
      { value: 'powder_drink', icon: '🧉', label: '粉末飲料・ミックス',   product_form: 'powder'   },
      { value: 'beverage',     icon: '🥤', label: '清涼飲料水・ジュース', product_form: 'beverage' },
    ],
  },
  {
    group: 'サプリ・機能性',
    items: [
      { value: 'supplement',      icon: '💊', label: 'サプリメント・健康補助食品',  product_form: 'supplement' },
      { value: 'functional_food', icon: '🌟', label: '機能性食品・栄養補助食品',   product_form: 'supplement' },
    ],
  },
  {
    group: '加工食品',
    items: [
      { value: 'confection',     icon: '🍬', label: '菓子・スナック・グミ',       product_form: 'any' },
      { value: 'dairy',          icon: '🥛', label: '乳製品・ヨーグルト・アイス', product_form: 'any' },
      { value: 'processed_food', icon: '🍱', label: '加工食品・レトルト・その他', product_form: 'any' },
    ],
  },
];

const ALL_CATEGORIES = CATEGORY_GROUPS.flatMap(g => g.items);

const COUNTRIES = [
  { code: 'US', flag: '🇺🇸', label: 'アメリカ(FDA)' },
  { code: 'TW', flag: '🇹🇼', label: '台湾(TFDA)'   },
  { code: 'EU', flag: '🇪🇺', label: 'EU(参考)'      },
];

const INGREDIENT_SUGGESTIONS = [
  '緑茶カテキン（EGCG）',
  'カフェイン',
  'L-テアニン',
  'ステビア',
  '食用赤色106号',
  '食用赤色3号',
  '食用赤色40号',
  '紅麹色素',
];

const PRESETS = [
  {
    label: '①宇治抹茶エキス 濃縮ヘルスティー',
    product_name: '宇治抹茶エキス 濃縮ヘルスティー',
    category: 'health_tea',
    ingredients: [
      { id: '1', name: '緑茶カテキン（EGCG）', amount: '900', unit: 'mg' },
      { id: '2', name: 'カフェイン',           amount: '80',  unit: 'mg' },
      { id: '3', name: 'L-テアニン',           amount: '200', unit: 'mg' },
      { id: '4', name: 'ステビア',             amount: '',    unit: ''   },
    ],
    countries: ['US', 'TW', 'EU'],
  },
  {
    label: '②桜風味 紅白和菓子',
    product_name: '桜風味 紅白和菓子',
    category: 'confection',
    ingredients: [
      { id: '1', name: '食用赤色106号', amount: '', unit: '' },
      { id: '2', name: '砂糖',         amount: '', unit: '' },
      { id: '3', name: '香料',         amount: '', unit: '' },
    ],
    countries: ['US', 'TW'],
  },
  {
    label: '③無添加 ほうじ茶',
    product_name: '無添加 ほうじ茶（RTD）',
    category: 'tea',
    ingredients: [
      { id: '1', name: '茶葉',   amount: '',  unit: ''   },
      { id: '2', name: 'カフェイン', amount: '20', unit: 'mg' },
    ],
    countries: ['US', 'TW'],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function statusIcon(s: 'green' | 'red' | 'yellow') { return s === 'green' ? '✓' : s === 'red' ? '✕' : '!'; }
function statusLabel(s: 'green' | 'red' | 'yellow') { return s === 'green' ? '適合' : s === 'red' ? 'NG' : '要確認'; }
function overallLabel(s: 'green' | 'red' | 'yellow') { return s === 'green' ? '問題なし' : s === 'red' ? '輸出不可リスク' : '要確認'; }

// ─── Step Bar ─────────────────────────────────────────────────────────────────

function StepBar({ step }: { step: 1 | 2 | 3 }) {
  const steps = ['製品情報', '成分・対象国', '診断結果'];
  return (
    <div className="flex items-center gap-0 px-6 py-4 border-b no-print" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
      {steps.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const done = step > n;
        const active = step === n;
        return (
          <div key={n} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2 flex-shrink-0">
              <span
                className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0"
                style={{
                  background: done ? 'var(--go)' : active ? 'var(--coral)' : 'var(--line)',
                  color: done || active ? '#fff' : 'var(--faint)',
                }}
              >
                {done ? '✓' : n}
              </span>
              <span className="text-[12px] font-semibold hidden sm:block" style={{ color: active ? 'var(--ink)' : 'var(--faint)' }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-px mx-3" style={{ background: step > n ? 'var(--navy)' : 'var(--line)' }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function HomePage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 state
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');

  // Step 2 state
  const [ingredients, setIngredients] = useState<IngredientInput[]>([
    { id: crypto.randomUUID(), name: '', amount: '', unit: 'mg' },
  ]);
  const [countries, setCountries] = useState<string[]>(['US', 'TW']);

  // Step 3 state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<{ productName: string; categoryLabel: string; countryResults: CountryResult[] } | null>(null);

  // ─── Actions ───────────────────────────────────────────────────────────────

  function addIngredient() {
    setIngredients(prev => [...prev, { id: crypto.randomUUID(), name: '', amount: '', unit: 'mg' }]);
  }

  function removeIngredient(id: string) {
    setIngredients(prev => prev.filter(i => i.id !== id));
  }

  function updateIngredient(id: string, field: keyof IngredientInput, value: string) {
    setIngredients(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  }

  function toggleCountry(code: string) {
    setCountries(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  }

  function loadPreset(preset: typeof PRESETS[number]) {
    setProductName(preset.product_name);
    setCategory(preset.category);
    setIngredients(preset.ingredients.map(i => ({ ...i })));
    setCountries(preset.countries);
    setError('');
    setResults(null);
    setStep(1);
  }

  function goStep2() {
    if (!productName.trim()) { setError('製品名を入力してください。'); return; }
    if (!category) { setError('製品カテゴリを選択してください。'); return; }
    setError('');
    setStep(2);
  }

  async function runAssessment() {
    const filled = ingredients.filter(i => i.name.trim());
    if (filled.length === 0) { setError('少なくとも1つの成分を入力してください。'); return; }
    if (countries.length === 0) { setError('少なくとも1カ国を選択してください。'); return; }
    setError('');
    setLoading(true);

    const catInfo = ALL_CATEGORIES.find(c => c.value === category);
    const product_form = catInfo?.product_form ?? 'any';

    try {
      const res = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: productName,
          category,
          product_form,
          countries,
          ingredients: filled.map(i => ({
            name: i.name,
            amount: i.amount ? parseFloat(i.amount) : null,
            unit: i.unit || null,
          })),
        }),
      });
      const data = await res.json() as { assessment_id?: string; error?: string };
      if (!res.ok || !data.assessment_id) throw new Error(data.error ?? 'Assessment failed');

      const r = await fetch(`/api/results/${data.assessment_id}`);
      const d = await r.json() as { assessments?: { country: string; overall: string; findings: Finding[] }[]; error?: string };
      if (!r.ok) throw new Error(d.error ?? 'Failed to fetch results');

      const countryResults: CountryResult[] = (d.assessments ?? []).map(a => ({
        country: a.country,
        overall: (a.overall ?? 'yellow') as 'green' | 'red' | 'yellow',
        findings: a.findings ?? [],
      }));

      setResults({ productName, categoryLabel: catInfo ? `${catInfo.icon} ${catInfo.label}` : category, countryResults });
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full flex flex-col">
      <StepBar step={step} />

      {/* ── STEP 1: 製品情報 ─────────────────────────────────────────────── */}
      {step === 1 && (
        <div className="flex-1 max-w-2xl mx-auto w-full px-5 py-8 space-y-6">
          {/* Product name */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--muted)' }}>
              製品名 <span className="normal-case font-normal" style={{ color: 'var(--coral)' }}>必須</span>
            </label>
            <input
              type="text"
              value={productName}
              onChange={e => setProductName(e.target.value)}
              placeholder="例: 健康緑茶ブレンド"
              className="w-full text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 transition-shadow"
              style={{ border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--muted)' }}>
              製品カテゴリ <span className="normal-case font-normal" style={{ color: 'var(--coral)' }}>必須</span>
            </label>
            <div className="space-y-4">
              {CATEGORY_GROUPS.map(grp => (
                <div key={grp.group}>
                  <p className="text-[11px] font-semibold mb-2" style={{ color: 'var(--faint)', letterSpacing: '0.05em' }}>{grp.group}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {grp.items.map(cat => (
                      <button
                        key={cat.value}
                        onClick={() => setCategory(cat.value)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                        style={{
                          border: `2px solid ${category === cat.value ? 'var(--navy-700)' : 'var(--line)'}`,
                          background: category === cat.value ? 'var(--navy-800)' : 'var(--card)',
                          color: category === cat.value ? '#fff' : 'var(--ink)',
                        }}
                      >
                        <span className="text-xl flex-shrink-0">{cat.icon}</span>
                        <span className="text-[13px] font-medium leading-snug">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="text-sm rounded-lg px-3 py-2.5 flex items-start gap-2" style={{ background: 'var(--stop-soft)', color: 'var(--stop)' }}>
              <span>⚠</span><span>{error}</span>
            </div>
          )}

          <button
            onClick={goStep2}
            className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all"
            style={{ background: 'var(--coral)', boxShadow: '0 2px 8px rgba(255,107,92,0.3)' }}
          >
            次へ：成分を入力する →
          </button>

          {/* Presets */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>
              サンプル投入
            </p>
            <div className="space-y-1">
              {PRESETS.map((preset, i) => (
                <button
                  key={i}
                  onClick={() => loadPreset(preset)}
                  className="w-full text-left px-3 py-2 text-[12px] rounded-lg transition-colors"
                  style={{ color: 'var(--muted)', border: '1px solid var(--line-soft)', background: 'var(--paper)' }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: 成分・対象国 ──────────────────────────────────────────── */}
      {step === 2 && (
        <div className="flex-1 max-w-2xl mx-auto w-full px-5 py-8 space-y-6">
          {/* Summary chip */}
          <div className="flex items-center gap-2 flex-wrap">
            {(() => {
              const cat = ALL_CATEGORIES.find(c => c.value === category);
              return cat ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
                  style={{ background: 'var(--navy-800)', color: '#fff' }}>
                  {cat.icon} {cat.label}
                </span>
              ) : null;
            })()}
            <span className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{productName}</span>
            <button onClick={() => { setError(''); setStep(1); }} className="ml-auto text-[11px] hover:underline" style={{ color: 'var(--navy-600)' }}>
              ← 修正
            </button>
          </div>

          {/* Ingredients */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                成分リスト
              </label>
              <span className="text-[11px]" style={{ color: 'var(--faint)' }}>配合量は任意</span>
            </div>
            <div className="space-y-2">
              {ingredients.map(ing => (
                <div key={ing.id} className="flex gap-1.5 items-center">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      list="ingredient-suggestions"
                      value={ing.name}
                      onChange={e => updateIngredient(ing.id, 'name', e.target.value)}
                      placeholder="成分名"
                      className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2"
                      style={{ border: '1px solid var(--line)', background: 'var(--paper)', color: 'var(--ink)' }}
                    />
                    <datalist id="ingredient-suggestions">
                      {INGREDIENT_SUGGESTIONS.map(s => <option key={s} value={s} />)}
                    </datalist>
                  </div>
                  <input
                    type="number"
                    value={ing.amount}
                    onChange={e => updateIngredient(ing.id, 'amount', e.target.value)}
                    placeholder="量"
                    className="w-16 text-sm rounded-lg px-2 py-2 text-center focus:outline-none focus:ring-2"
                    style={{ border: '1px solid var(--line)', background: 'var(--paper)', color: 'var(--ink)' }}
                  />
                  <select
                    value={ing.unit}
                    onChange={e => updateIngredient(ing.id, 'unit', e.target.value)}
                    className="text-sm rounded-lg px-2 py-2 focus:outline-none focus:ring-2"
                    style={{ border: '1px solid var(--line)', background: 'var(--paper)', color: 'var(--ink)' }}
                  >
                    <option value="mg">mg</option>
                    <option value="g">g</option>
                    <option value="%">%</option>
                    <option value="ppm">ppm</option>
                    <option value="">−</option>
                  </select>
                  <button
                    onClick={() => removeIngredient(ing.id)}
                    className="text-lg leading-none flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full transition-colors hover:bg-red-50"
                    style={{ color: 'var(--faint)' }}
                    aria-label="削除"
                  >×</button>
                </div>
              ))}
            </div>
            <button
              onClick={addIngredient}
              className="mt-2 w-full py-2 text-sm rounded-lg border border-dashed transition-colors"
              style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
            >
              + 成分を追加
            </button>
          </div>

          {/* Countries */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>
              対象国
            </label>
            <div className="flex gap-2 flex-wrap">
              {COUNTRIES.map(c => (
                <button
                  key={c.code}
                  onClick={() => toggleCountry(c.code)}
                  className={`country-toggle${countries.includes(c.code) ? ' active' : ''}`}
                >
                  <span>{c.flag}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Scope note */}
          <div className="rounded-lg p-3 text-[11px]" style={{ background: 'var(--line-soft)', color: 'var(--muted)' }}>
            <p className="font-semibold mb-0.5" style={{ color: 'var(--ink)' }}>診断対象外（MVP）</p>
            <p>健康強調表示・製造施設登録・HSコード/関税・栄養成分表示の形式チェックは含まれません。</p>
          </div>

          {error && (
            <div className="text-sm rounded-lg px-3 py-2.5 flex items-start gap-2" style={{ background: 'var(--stop-soft)', color: 'var(--stop)' }}>
              <span>⚠</span><span>{error}</span>
            </div>
          )}

          <button
            onClick={runAssessment}
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all disabled:opacity-60"
            style={{ background: loading ? 'var(--navy-600)' : 'var(--coral)', boxShadow: '0 2px 8px rgba(255,107,92,0.3)' }}
          >
            {loading ? '診断中...' : '規制を診断する →'}
          </button>
        </div>
      )}

      {/* ── STEP 3: 診断結果 ──────────────────────────────────────────────── */}
      {step === 3 && results && (
        <div className="flex-1 max-w-3xl mx-auto w-full px-5 py-8 space-y-5 rise">
          {/* Result header */}
          <div className="rounded-xl p-4" style={{ background: 'var(--navy-800)', color: '#fff' }}>
            <div className="flex items-start gap-3 flex-wrap">
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-base leading-snug">{results.productName}</h2>
                <p className="text-[12px] mt-0.5" style={{ color: 'var(--faint)' }}>{results.categoryLabel}</p>
              </div>
              <div className="flex gap-1.5 items-center flex-wrap flex-shrink-0">
                {results.countryResults.map(r => (
                  <span key={r.country} className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                    style={{
                      background: r.overall === 'green' ? 'var(--go-soft)' : r.overall === 'red' ? 'var(--stop-soft)' : 'var(--check-soft)',
                      color: r.overall === 'green' ? 'var(--go)' : r.overall === 'red' ? 'var(--stop)' : 'var(--check)',
                    }}>
                    {COUNTRIES.find(c => c.code === r.country)?.flag} {overallLabel(r.overall)}
                  </span>
                ))}
                <button
                  onClick={() => window.print()}
                  className="no-print ml-1 px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors"
                  style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                >
                  レポート出力 ↓
                </button>
              </div>
            </div>
            <div className="mt-3 no-print">
              <button
                onClick={() => { setError(''); setStep(2); }}
                className="text-[11px] hover:underline"
                style={{ color: 'var(--faint)' }}
              >
                ← 成分を修正して再診断
              </button>
            </div>
          </div>

          {/* Country blocks */}
          {results.countryResults.map(cr => {
            const countryInfo = COUNTRIES.find(c => c.code === cr.country);
            return (
              <div key={cr.country} className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--line)', background: 'var(--card)' }}>
                <div className="px-4 py-3 flex items-center gap-3"
                  style={{
                    background: cr.overall === 'green' ? 'var(--go-soft)' : cr.overall === 'red' ? 'var(--stop-soft)' : 'var(--check-soft)',
                    borderBottom: '1px solid var(--line)',
                  }}>
                  <span className="text-2xl">{countryInfo?.flag}</span>
                  <span className="font-bold text-sm" style={{ color: 'var(--ink)' }}>{countryInfo?.label}</span>
                  <span className="ml-auto px-3 py-0.5 rounded-full text-[12px] font-bold"
                    style={{
                      background: cr.overall === 'green' ? 'var(--go)' : cr.overall === 'red' ? 'var(--stop)' : 'var(--check)',
                      color: '#fff',
                    }}>
                    {statusIcon(cr.overall)} {overallLabel(cr.overall)}
                  </span>
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--line-soft)' }}>
                  {cr.findings.map((f, idx) => (
                    <FindingRow key={idx} finding={f} allCountryResults={results.countryResults} country={cr.country} category={category} />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Disclaimer */}
          <div className="rounded-xl p-4 text-[12px] space-y-1" style={{ background: 'var(--check-soft)', border: '1px solid var(--check-soft)', color: 'var(--check)' }}>
            <p className="font-bold">⚠ 免責事項</p>
            <p>本診断は事前スクリーニングであり、通関・適法性を保証しません。最終判断は当局の原文および規制専門家（RA）のレビューを必ず行ってください。</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Finding Row ─────────────────────────────────────────────────────────────

function FindingRow({ finding, allCountryResults, country, category }: {
  finding: Finding;
  allCountryResults: CountryResult[];
  country: string;
  category: string;
}) {
  const { status, ingredient_input, name_ja, name_en, reason, condition_note, source_name, source_url, amount, unit, canonical_id, substitution } = finding;
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiShown, setAiShown] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function loadAiExplanation() {
    if (aiShown) { setAiShown(false); return; }
    setAiShown(true);
    if (aiText) return; // already loaded
    setAiLoading(true);
    setAiText('');
    abortRef.current = new AbortController();
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          ingredient_name: name_ja ?? ingredient_input,
          name_en,
          country,
          category,
          status: 'conditional',
          condition_note,
          source_name,
          reason,
          amount,
          unit,
        }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error ?? 'explain failed'); }
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setAiText(prev => prev + decoder.decode(value, { stream: true }));
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setAiText('AI解説の取得に失敗しました。APIキーを確認してください。');
      }
    } finally {
      setAiLoading(false);
    }
  }

  const crossCountry = allCountryResults
    .map(cr => {
      const f = cr.findings.find(f2 => f2.canonical_id === canonical_id && canonical_id !== null);
      return f ? { country: cr.country, status: f.status } : null;
    })
    .filter(Boolean) as { country: string; status: 'green' | 'red' | 'yellow' }[];

  const hasDifference = crossCountry.length > 1 && new Set(crossCountry.map(c => c.status)).size > 1;

  return (
    <div className={`px-4 py-3 strip-${status} flex gap-3 items-start`}>
      <span className={`flex-shrink-0 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center mt-0.5 badge-${status}`}>
        {statusIcon(status)}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 flex-wrap">
          <span className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>
            {name_ja ?? ingredient_input}
          </span>
          {name_en && <span className="text-[11px]" style={{ color: 'var(--faint)' }}>{name_en}</span>}
          {amount != null && unit && (
            <span className="text-[11px] font-mono px-1.5 rounded" style={{ background: 'var(--line-soft)', color: 'var(--muted)' }}>
              {amount}{unit}
            </span>
          )}
          <span className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 badge-${status}`}>
            {statusLabel(status)}
          </span>
        </div>

        {hasDifference && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {crossCountry.map(cc => {
              const info = [{ code: 'US', flag: '🇺🇸' }, { code: 'TW', flag: '🇹🇼' }, { code: 'EU', flag: '🇪🇺' }]
                .find(c => c.code === cc.country);
              return (
                <span key={cc.country} className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium badge-${cc.status}`}>
                  {info?.flag} {statusLabel(cc.status)}
                </span>
              );
            })}
          </div>
        )}

        <p className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>{reason}</p>

        {condition_note && (
          <div className="mt-1.5 px-3 py-2 rounded-lg text-[11px]" style={{ background: 'var(--paper)', border: '1px solid var(--line-soft)', color: 'var(--muted)' }}>
            {condition_note}
          </div>
        )}

        {source_url && (
          <a href={source_url} target="_blank" rel="noopener noreferrer"
            className="inline-block mt-1.5 text-[11px] hover:underline" style={{ color: 'var(--navy-600)' }}>
            {source_name ?? '出典'} ↗
          </a>
        )}

        {status === 'red' && name_ja && (name_ja.includes('赤色106') || name_ja.includes('赤色3号')) && (
          <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium" style={{ background: 'var(--check-soft)', color: 'var(--check)' }}>
            ⚠ 日本では使用可・輸出先で不可
          </div>
        )}

        {/* AI explanation — yellow findings only */}
        {status === 'yellow' && (
          <div className="mt-2">
            <button
              onClick={loadAiExplanation}
              className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all"
              style={{
                background: aiShown ? 'var(--navy-700)' : 'var(--navy-800)',
                color: aiShown ? '#fff' : 'var(--faint)',
                border: '1px solid var(--navy-700)',
              }}
            >
              <span style={{ fontSize: '10px', opacity: 0.8 }}>✦</span>
              {aiShown ? 'AI解説を閉じる' : 'AI解説を見る'}
            </button>

            {aiShown && (
              <div className="mt-2 rounded-lg px-3 py-2.5 text-[12px] space-y-2 accordion-body"
                style={{ background: 'var(--navy-800)', border: '1px solid var(--navy-700)', color: '#e8edf5' }}>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{ background: 'var(--coral)', color: '#fff' }}>AI</span>
                  <span className="text-[10px]" style={{ color: 'var(--faint)' }}>
                    Claude による解説 — 判定はDBに基づきます
                  </span>
                </div>
                {aiLoading ? (
                  <div className="flex items-center gap-2" style={{ color: 'var(--faint)' }}>
                    <div className="w-3 h-3 rounded-full border border-t-transparent animate-spin"
                      style={{ borderColor: 'var(--faint)', borderTopColor: 'transparent' }} />
                    <span className="text-[11px]">解説を生成中...</span>
                  </div>
                ) : (
                  <p className="leading-relaxed whitespace-pre-wrap" style={{ color: '#d4dbe8' }}>{aiText}</p>
                )}
              </div>
            )}
          </div>
        )}

        {substitution && <SubstitutionBlock sub={substitution} />}
      </div>
    </div>
  );
}

// ─── Substitution Block ───────────────────────────────────────────────────────

function SubstitutionBlock({ sub }: { sub: Substitution }) {
  const isReformulate = sub.type === 'reformulate';
  const isReplace = sub.type === 'replace';

  return (
    <div className="mt-2 rounded-lg px-3 py-2.5 text-[11px] space-y-1.5"
      style={{
        background: isReformulate ? 'var(--stop-soft)' : isReplace ? 'var(--go-soft)' : 'var(--check-soft)',
        border: `1px solid ${isReformulate ? 'var(--stop-soft)' : isReplace ? 'var(--go-soft)' : 'var(--check-soft)'}`,
      }}>
      <p className="font-semibold" style={{ color: isReformulate ? 'var(--stop)' : isReplace ? 'var(--go)' : 'var(--check)' }}>
        {sub.type === 'replace'    && '↔ 代替候補（再判定:適合）'}
        {sub.type === 'reduce'     && '↓ 減量ガイド'}
        {sub.type === 'change_form'&& '⇄ 形態変更ガイド'}
        {sub.type === 'reformulate'&& '✕ 要処方変更'}
      </p>
      <p style={{ color: 'var(--ink)' }}>{sub.message}</p>

      {isReplace && sub.alternatives && sub.alternatives.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-0.5">
          {sub.alternatives.map(alt => (
            <div key={alt.canonical_id} className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'var(--go)', color: '#fff' }}>
                <span>✓</span><span>{alt.name_ja}</span>
              </span>
              {alt.attribute_note && (
                <span className="text-[10px]" style={{ color: 'var(--muted)' }}>{alt.attribute_note}</span>
              )}
              {alt.source_url && (
                <a href={alt.source_url} target="_blank" rel="noopener noreferrer"
                  className="text-[10px] hover:underline" style={{ color: 'var(--navy-600)' }}>
                  {alt.source_name ?? '出典'} ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {sub.type === 'reduce' && sub.limit_value != null && (
        <p className="font-mono text-[12px] font-bold" style={{ color: 'var(--check)' }}>
          上限: {sub.limit_value}{sub.limit_unit ?? ''}
        </p>
      )}

      {sub.type === 'change_form' && sub.suggested_form && (
        <p style={{ color: 'var(--check)' }}>
          推奨形態: <span className="font-semibold">{sub.suggested_form}</span>
        </p>
      )}
    </div>
  );
}
