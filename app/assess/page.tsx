'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DisclaimerBanner from '@/components/DisclaimerBanner';

interface DraftData {
  productName: string;
  category: string;
  ingredients: { id: string; name: string; amount: string; unit: string }[];
}

const COUNTRIES = [
  { code: 'US', label: '米国（FDA）', flag: '🇺🇸' },
  { code: 'TW', label: '台湾（TFDA）', flag: '🇹🇼' },
];

export default function AssessPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftData | null>(null);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['US', 'TW']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const raw = sessionStorage.getItem('regcheck_draft');
    if (!raw) {
      router.push('/');
      return;
    }
    setDraft(JSON.parse(raw) as DraftData);
  }, [router]);

  const toggleCountry = (code: string) => {
    setSelectedCountries(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code],
    );
  };

  const handleAssess = async () => {
    if (!draft) return;
    if (selectedCountries.length === 0) {
      setError('少なくとも1つの国を選択してください。');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const body = {
        product_name: draft.productName,
        category: draft.category,
        countries: selectedCountries,
        ingredients: draft.ingredients.map(i => ({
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

      if (!res.ok) {
        const json = await res.json() as { error?: string };
        throw new Error(json.error || 'サーバーエラーが発生しました');
      }

      const json = await res.json() as { assessment_id: string };
      sessionStorage.removeItem('regcheck_draft');
      router.push(`/results/${json.assessment_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '不明なエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  if (!draft) return null;

  const filledIngredients = draft.ingredients.filter(i => i.name.trim());

  return (
    <div className="space-y-6">
      <DisclaimerBanner />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy">診断対象の確認</h1>
          <p className="text-gray-500 text-sm mt-1">成分リストと対象国を確認して診断を実行してください。</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex gap-4 text-sm">
            <span className="font-medium text-gray-700">製品名：</span>
            <span className="text-gray-900">{draft.productName}</span>
          </div>
          <div className="flex gap-4 text-sm">
            <span className="font-medium text-gray-700">カテゴリ：</span>
            <span className="text-gray-900">{draft.category}</span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-2">成分リスト（{filledIngredients.length}件）</h2>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="py-2 px-3 text-left text-gray-500 font-medium">#</th>
                  <th className="py-2 px-3 text-left text-gray-700 font-medium">成分名</th>
                  <th className="py-2 px-3 text-left text-gray-700 font-medium">配合量</th>
                </tr>
              </thead>
              <tbody>
                {filledIngredients.map((ing, i) => (
                  <tr key={ing.id} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 px-3 text-gray-400">{i + 1}</td>
                    <td className="py-2 px-3 text-gray-900">{ing.name}</td>
                    <td className="py-2 px-3 text-gray-600">
                      {ing.amount ? `${ing.amount} ${ing.unit}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">対象国を選択</h2>
          <div className="flex gap-4">
            {COUNTRIES.map(c => (
              <label key={c.code} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedCountries.includes(c.code)}
                  onChange={() => toggleCountry(c.code)}
                  className="w-4 h-4 accent-navy cursor-pointer"
                />
                <span className="text-2xl">{c.flag}</span>
                <span className="text-sm font-medium text-gray-800 group-hover:text-navy">{c.label}</span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>
        )}

        <div className="flex justify-between">
          <button
            onClick={() => router.push('/')}
            className="text-gray-500 hover:text-gray-700 text-sm font-medium"
          >
            ← 戻る
          </button>
          <button
            onClick={handleAssess}
            disabled={loading}
            className="bg-coral text-white px-8 py-2.5 rounded-lg font-medium hover:bg-coral/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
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
              '診断を実行'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
