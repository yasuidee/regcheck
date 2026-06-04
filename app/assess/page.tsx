'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import StepBar from '@/components/StepBar';

interface DraftData {
  productName: string;
  category: string;
  ingredients: { id: string; name: string; amount: string; unit: string }[];
}

const COUNTRIES = [
  {
    code: 'US',
    flag: '🇺🇸',
    name: '米国',
    authority: 'FDA',
    desc: 'Food and Drug Administration',
  },
  {
    code: 'TW',
    flag: '🇹🇼',
    name: '台湾',
    authority: 'TFDA',
    desc: 'Taiwan Food and Drug Administration',
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  tea: 'お茶・緑茶',
  health_tea: '健康茶・ハーブティー',
  powder_drink: '粉末飲料・ミックス',
};

export default function AssessPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftData | null>(null);
  const [selected, setSelected] = useState<string[]>(['US', 'TW']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const raw = sessionStorage.getItem('regcheck_draft');
    if (!raw) { router.push('/'); return; }
    setDraft(JSON.parse(raw) as DraftData);
  }, [router]);

  const toggle = (code: string) =>
    setSelected(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);

  const handleAssess = async () => {
    if (!draft) return;
    if (selected.length === 0) { setError('少なくとも1つの国を選択してください。'); return; }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: draft.productName,
          category: draft.category,
          countries: selected,
          ingredients: draft.ingredients.map(i => ({
            name: i.name,
            amount: i.amount ? parseFloat(i.amount) : null,
            unit: i.unit || null,
          })),
        }),
      });
      if (!res.ok) {
        const j = await res.json() as { error?: string };
        throw new Error(j.error || 'サーバーエラー');
      }
      const { assessment_id } = await res.json() as { assessment_id: string };
      sessionStorage.removeItem('regcheck_draft');
      router.push(`/results/${assessment_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '不明なエラーが発生しました');
      setLoading(false);
    }
  };

  if (!draft) return null;

  const filled = draft.ingredients.filter(i => i.name.trim());

  return (
    <div className="space-y-5">
      <StepBar current={2} />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
        <div className="bg-gradient-to-r from-navy to-[#234870] px-6 py-5">
          <h1 className="text-xl font-bold text-white">診断対象の確認</h1>
          <p className="text-blue-200 text-sm mt-0.5">成分リストと輸出先を確認して診断を実行してください</p>
        </div>

        <div className="p-6 space-y-6">
          {/* 製品サマリ */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 px-5 py-4 flex gap-6 text-sm flex-wrap">
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">製品名</p>
              <p className="font-semibold text-navy">{draft.productName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">カテゴリ</p>
              <p className="font-medium text-gray-700">{CATEGORY_LABELS[draft.category] ?? draft.category}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">成分数</p>
              <p className="font-semibold text-navy">{filled.length} 件</p>
            </div>
          </div>

          {/* 成分一覧（読み取り専用） */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">成分リスト</p>
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="py-2 px-3 text-left text-xs font-semibold text-gray-400 w-8">#</th>
                    <th className="py-2 px-3 text-left text-xs font-semibold text-gray-600">成分名</th>
                    <th className="py-2 px-3 text-left text-xs font-semibold text-gray-600">配合量</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filled.map((ing, i) => (
                    <tr key={ing.id} className="hover:bg-gray-50/50">
                      <td className="py-2 px-3 text-xs text-gray-300">{i + 1}</td>
                      <td className="py-2.5 px-3 text-gray-900">{ing.name}</td>
                      <td className="py-2.5 px-3 text-gray-500 text-xs">
                        {ing.amount ? `${ing.amount} ${ing.unit}` : <span className="text-gray-300">未入力</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 国選択 */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">輸出先を選択</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COUNTRIES.map(c => {
                const active = selected.includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => toggle(c.code)}
                    className={[
                      'rounded-xl border-2 px-5 py-4 text-left transition-all',
                      active
                        ? 'border-navy bg-navy/5 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 bg-white',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl leading-none">{c.flag}</span>
                      <div className="flex-1">
                        <p className={['font-semibold text-sm', active ? 'text-navy' : 'text-gray-800'].join(' ')}>
                          {c.name}
                          <span className={['ml-1.5 text-xs font-medium px-1.5 py-0.5 rounded', active ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500'].join(' ')}>
                            {c.authority}
                          </span>
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{c.desc}</p>
                      </div>
                      <div className={[
                        'w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all',
                        active ? 'border-navy bg-navy' : 'border-gray-300',
                      ].join(' ')}>
                        {active && <span className="text-white text-xs leading-none">✓</span>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
              <span className="text-red-400">⚠</span> {error}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => router.push('/')}
              className="text-sm text-gray-500 hover:text-navy transition-colors flex items-center gap-1"
            >
              ← 成分入力に戻る
            </button>

            <button
              onClick={handleAssess}
              disabled={loading || selected.length === 0}
              className="bg-coral hover:bg-[#FF8577] disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2 shadow-sm"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  診断中...
                </>
              ) : (
                <>診断を実行 →</>
              )}
            </button>
          </div>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
}
