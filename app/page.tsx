'use client';

import { useState } from 'react';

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

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS = [
  {
    label: '①宇治抹茶エキス 濃縮ヘルスティー',
    product_name: '宇治抹茶エキス 濃縮ヘルスティー',
    product_form: 'supplement',
    ingredients: [
      { id: '1', name: '緑茶カテキン（EGCG）', amount: '900', unit: 'mg' },
      { id: '2', name: 'カフェイン', amount: '80', unit: 'mg' },
      { id: '3', name: 'L-テアニン', amount: '200', unit: 'mg' },
      { id: '4', name: 'ステビア', amount: '', unit: '' },
    ],
    countries: ['US', 'TW', 'EU'],
  },
  {
    label: '②桜風味 紅白和菓子',
    product_name: '桜風味 紅白和菓子',
    product_form: 'powder',
    ingredients: [
      { id: '1', name: '食用赤色106号', amount: '', unit: '' },
      { id: '2', name: '砂糖', amount: '', unit: '' },
      { id: '3', name: '香料', amount: '', unit: '' },
    ],
    countries: ['US', 'TW'],
  },
  {
    label: '③無添加 ほうじ茶',
    product_name: '無添加 ほうじ茶（RTD）',
    product_form: 'beverage',
    ingredients: [
      { id: '1', name: '茶葉', amount: '', unit: '' },
      { id: '2', name: 'カフェイン', amount: '20', unit: 'mg' },
    ],
    countries: ['US', 'TW'],
  },
];

const PRODUCT_FORMS = [
  { value: 'beverage', label: '茶飲料(RTD)' },
  { value: 'supplement', label: '健康茶エキス・サプリ' },
  { value: 'powder', label: '粉末飲料' },
];

const COUNTRIES = [
  { code: 'US', flag: '🇺🇸', label: 'アメリカ(FDA)' },
  { code: 'TW', flag: '🇹🇼', label: '台湾(TFDA)' },
  { code: 'EU', flag: '🇪🇺', label: 'EU(参考)' },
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

// ─── Helpers ─────────────────────────────────────────────────────────────────

function statusIcon(status: 'green' | 'red' | 'yellow') {
  if (status === 'green') return '✓';
  if (status === 'red') return '✕';
  return '!';
}

function statusLabel(status: 'green' | 'red' | 'yellow') {
  if (status === 'green') return '適合';
  if (status === 'red') return 'NG';
  return '要確認';
}

function overallLabel(overall: 'green' | 'red' | 'yellow') {
  if (overall === 'green') return '問題なし';
  if (overall === 'red') return '輸出不可リスク';
  return '要確認';
}

function categoryForForm(form: string): string {
  if (form === 'supplement') return 'health_tea';
  if (form === 'powder') return 'powdered_beverage';
  return 'tea';
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function HomePage() {
  const [productName, setProductName] = useState('');
  const [productForm, setProductForm] = useState('beverage');
  const [ingredients, setIngredients] = useState<IngredientInput[]>([
    { id: crypto.randomUUID(), name: '', amount: '', unit: 'mg' },
  ]);
  const [countries, setCountries] = useState<string[]>(['US', 'TW']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<{ productName: string; productForm: string; countryResults: CountryResult[] } | null>(null);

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
    setCountries(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  }

  function loadPreset(preset: typeof PRESETS[number]) {
    setProductName(preset.product_name);
    setProductForm(preset.product_form);
    setIngredients(preset.ingredients);
    setCountries(preset.countries);
    setError('');
    setResults(null);
  }

  async function runAssessment() {
    const filled = ingredients.filter(i => i.name.trim());
    if (!productName.trim()) { setError('製品名を入力してください。'); return; }
    if (filled.length === 0) { setError('少なくとも1つの成分を入力してください。'); return; }
    if (countries.length === 0) { setError('少なくとも1カ国を選択してください。'); return; }
    setError('');
    setLoading(true);
    setResults(null);

    try {
      const category = categoryForForm(productForm);
      const body = {
        product_name: productName,
        category,
        product_form: productForm,
        countries,
        ingredients: filled.map(i => ({
          name: i.name,
          amount: i.amount ? parseFloat(i.amount) : null,
          unit: i.unit || null,
        })),
      };

      const res = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json() as { assessment_id?: string; error?: string };
      if (!res.ok || !data.assessment_id) throw new Error(data.error ?? 'Assessment failed');

      const productId = data.assessment_id;
      // Fetch all assessments from results API
      const r = await fetch(`/api/results/${productId}`);
      const d = await r.json() as { assessments?: { country: string; overall: string; findings: Finding[] }[]; error?: string };
      if (!r.ok) throw new Error(d.error ?? 'Failed to fetch results');
      const countryResults: CountryResult[] = (d.assessments ?? []).map(a => ({
        country: a.country,
        overall: (a.overall ?? 'yellow') as 'green' | 'red' | 'yellow',
        findings: a.findings ?? [],
      }));

      setResults({ productName, productForm, countryResults });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex" style={{ height: 'calc(100vh - 53px - 46px)' }}>
      {/* LEFT PANEL */}
      <aside
        className="w-[400px] min-w-[340px] flex-shrink-0 border-r overflow-y-auto flex flex-col"
        style={{ borderColor: 'var(--line)', background: 'var(--card)' }}
      >
        {/* Panel header */}
        <div className="px-6 py-5 border-b" style={{ borderColor: 'var(--line)', background: 'var(--navy-900)' }}>
          <h2 className="text-white font-bold text-base">成分 規制診断</h2>
          <p className="text-[13px] mt-0.5" style={{ color: 'var(--faint)' }}>
            製品情報を入力して対象国の規制をチェック
          </p>
        </div>

        <div className="flex-1 px-5 py-4 space-y-5">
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
              className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 transition-shadow"
              style={{
                border: '1px solid var(--line)',
                background: 'var(--paper)',
                color: 'var(--ink)',
              }}
            />
          </div>

          {/* Product form segmented control */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>
              製品形態
            </label>
            <div className="flex gap-1.5 flex-wrap">
              {PRODUCT_FORMS.map(pf => (
                <button
                  key={pf.value}
                  onClick={() => setProductForm(pf.value)}
                  className={`seg-btn${productForm === pf.value ? ' active' : ''}`}
                >
                  {pf.label}
                </button>
              ))}
            </div>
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
              className="mt-2 w-full py-2 text-sm rounded-lg border border-dashed transition-colors hover:border-navy"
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

          {/* Error */}
          {error && (
            <div className="text-sm rounded-lg px-3 py-2.5 flex items-start gap-2" style={{ background: 'var(--stop-soft)', color: 'var(--stop)', border: '1px solid var(--stop-soft)' }}>
              <span>⚠</span><span>{error}</span>
            </div>
          )}

          {/* Primary action */}
          <button
            onClick={runAssessment}
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all disabled:opacity-60"
            style={{ background: loading ? 'var(--navy-600)' : 'var(--coral)', boxShadow: '0 2px 8px rgba(255,107,92,0.3)' }}
          >
            {loading ? '診断中...' : '規制を診断する →'}
          </button>

          {/* Sample presets */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--muted)' }}>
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

          {/* Scope note */}
          <div className="rounded-lg p-3 text-[11px]" style={{ background: 'var(--line-soft)', color: 'var(--muted)' }}>
            <p className="font-semibold mb-0.5" style={{ color: 'var(--ink)' }}>診断対象外（MVP）</p>
            <p>健康強調表示の文言審査・製造施設登録・HSコード/関税・栄養成分表示の形式チェックは含まれません。</p>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <main className="flex-1 overflow-y-auto" style={{ background: 'var(--paper)' }}>
        {!results && !loading && (
          <div className="flex flex-col items-center justify-center h-full gap-4" style={{ color: 'var(--faint)' }}>
            <div className="empty-ring flex-col gap-2">
              <span className="text-4xl">⚖</span>
              <span className="text-[13px] font-medium">診断結果がここに表示されます</span>
            </div>
            <p className="text-[12px] max-w-xs text-center">左パネルに製品情報を入力して「規制を診断する」を押してください</p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3" style={{ color: 'var(--muted)' }}>
            <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--navy-600)', borderTopColor: 'transparent' }}></div>
            <p className="text-sm">規制データベースを照合中...</p>
          </div>
        )}

        {results && (
          <div className="p-6 space-y-5 rise">
            {/* Header */}
            <div className="rounded-xl p-4" style={{ background: 'var(--navy-800)', color: '#fff' }}>
              <div className="flex items-start gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold text-base leading-snug truncate">{results.productName}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: 'var(--faint)' }}>
                    {PRODUCT_FORMS.find(pf => pf.value === results.productForm)?.label}
                  </p>
                </div>
                <div className="flex gap-1.5 flex-wrap flex-shrink-0 items-center">
                  {results.countryResults.map(r => (
                    <span
                      key={r.country}
                      className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                      style={{
                        background: r.overall === 'green' ? 'var(--go-soft)' : r.overall === 'red' ? 'var(--stop-soft)' : 'var(--check-soft)',
                        color: r.overall === 'green' ? 'var(--go)' : r.overall === 'red' ? 'var(--stop)' : 'var(--check)',
                      }}
                    >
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
            </div>

            {/* Country blocks */}
            {results.countryResults.map(cr => {
              const countryInfo = COUNTRIES.find(c => c.code === cr.country);
              return (
                <div key={cr.country} className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--line)', background: 'var(--card)' }}>
                  {/* Country header */}
                  <div
                    className="px-4 py-3 flex items-center gap-3"
                    style={{
                      background: cr.overall === 'green' ? 'var(--go-soft)' : cr.overall === 'red' ? 'var(--stop-soft)' : 'var(--check-soft)',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <span className="text-2xl">{countryInfo?.flag}</span>
                    <span className="font-bold text-sm" style={{ color: 'var(--ink)' }}>{countryInfo?.label}</span>
                    <span
                      className="ml-auto px-3 py-0.5 rounded-full text-[12px] font-bold"
                      style={{
                        background: cr.overall === 'green' ? 'var(--go)' : cr.overall === 'red' ? 'var(--stop)' : 'var(--check)',
                        color: '#fff',
                      }}
                    >
                      {statusIcon(cr.overall)} {overallLabel(cr.overall)}
                    </span>
                  </div>

                  {/* Findings */}
                  <div className="divide-y" style={{ borderColor: 'var(--line-soft)' }}>
                    {cr.findings.map((f, idx) => (
                      <FindingRow key={idx} finding={f} allCountryResults={results.countryResults} />
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Disclaimer */}
            <div className="rounded-xl p-4 text-[12px] space-y-1" style={{ background: 'var(--check-soft)', border: '1px solid var(--check-soft)', color: 'var(--check)' }}>
              <p className="font-bold">⚠ 免責事項</p>
              <p>本診断は事前スクリーニングであり、通関・適法性を保証しません。最終判断は当局の原文および規制専門家（RA）のレビューを必ず行ってください。各レコードのsource_urlとlast_verified_atを確認してください。</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Finding Row ─────────────────────────────────────────────────────────────

function FindingRow({ finding, allCountryResults }: { finding: Finding; allCountryResults: CountryResult[] }) {
  const { status, ingredient_input, name_ja, name_en, reason, condition_note, source_name, source_url, amount, unit, canonical_id, substitution } = finding;

  const crossCountry = allCountryResults
    .map(cr => {
      const f = cr.findings.find(f2 => f2.canonical_id === canonical_id && canonical_id !== null);
      return f ? { country: cr.country, status: f.status } : null;
    })
    .filter(Boolean) as { country: string; status: 'green' | 'red' | 'yellow' }[];

  const hasDifference = crossCountry.length > 1 && new Set(crossCountry.map(c => c.status)).size > 1;
  const stripClass = `strip-${status}`;
  const badgeClass = `badge-${status}`;

  return (
    <div className={`px-4 py-3 ${stripClass} flex gap-3 items-start`}>
      <span className={`flex-shrink-0 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center mt-0.5 ${badgeClass}`}>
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
          <span className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${badgeClass}`}>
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

        {/* Substitution section */}
        {substitution && <SubstitutionBlock sub={substitution} />}
      </div>
    </div>
  );
}

// ─── Substitution Block ───────────────────────────────────────────────────────

function SubstitutionBlock({ sub }: { sub: Substitution }) {
  const isReformulate = sub.type === 'reformulate';

  return (
    <div
      className="mt-2 rounded-lg px-3 py-2.5 text-[11px] space-y-1.5"
      style={{
        background: isReformulate ? 'var(--stop-soft)' : sub.type === 'replace' ? 'var(--go-soft)' : 'var(--check-soft)',
        border: `1px solid ${isReformulate ? 'var(--stop-soft)' : sub.type === 'replace' ? 'var(--go-soft)' : 'var(--check-soft)'}`,
      }}
    >
      <p className="font-semibold" style={{ color: isReformulate ? 'var(--stop)' : sub.type === 'replace' ? 'var(--go)' : 'var(--check)' }}>
        {sub.type === 'replace' && '↔ 代替候補（再判定:適合）'}
        {sub.type === 'reduce' && '↓ 減量ガイド'}
        {sub.type === 'change_form' && '⇄ 形態変更ガイド'}
        {sub.type === 'reformulate' && '✕ 要処方変更'}
      </p>
      <p style={{ color: 'var(--ink)' }}>{sub.message}</p>

      {sub.type === 'replace' && sub.alternatives && sub.alternatives.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {sub.alternatives.map(alt => (
            <div key={alt.canonical_id} className="flex flex-col gap-0.5">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'var(--go)', color: '#fff' }}
              >
                <span>✓</span>
                <span>{alt.name_ja}</span>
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
