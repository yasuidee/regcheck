'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import IngredientTable, { IngredientEntry } from '@/components/IngredientTable';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import StepBar from '@/components/StepBar';
import { CATEGORIES } from '@/lib/categories';

const CATEGORY_GROUPS = CATEGORIES.reduce<Record<string, typeof CATEGORIES>>((acc, c) => {
  (acc[c.group] ??= []).push(c);
  return acc;
}, {});

export default function HomePage() {
  const router = useRouter();
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('tea');
  const [ingredients, setIngredients] = useState<IngredientEntry[]>([
    { id: crypto.randomUUID(), name: '', amount: '', unit: '' },
  ]);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (!productName.trim()) { setError('製品名を入力してください。'); return; }
    const filled = ingredients.filter(i => i.name.trim());
    if (filled.length === 0) { setError('少なくとも1つの成分を入力してください。'); return; }
    setError('');
    sessionStorage.setItem('regcheck_draft', JSON.stringify({ productName, category, ingredients: filled }));
    router.push('/assess');
  };

  return (
    <div className="space-y-5">
      <StepBar current={1} />
      <DisclaimerBanner />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
        {/* card header */}
        <div className="bg-gradient-to-r from-navy to-[#234870] px-6 py-5">
          <h1 className="text-xl font-bold text-white">製品情報の入力</h1>
          <p className="text-blue-200 text-sm mt-0.5">輸出予定製品の成分リストを入力してください</p>
        </div>

        <div className="p-6 space-y-6">
          {/* 製品名 + カテゴリ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                製品名 <span className="text-coral normal-case font-normal">（必須）</span>
              </label>
              <input
                type="text"
                value={productName}
                onChange={e => setProductName(e.target.value)}
                placeholder="例: 健康緑茶ブレンド"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/25 focus:border-navy/40 transition-shadow bg-gray-50 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                製品カテゴリ
              </label>
              <div className="space-y-3">
                {Object.entries(CATEGORY_GROUPS).map(([group, items]) => (
                  <div key={group}>
                    <p className="text-xs text-gray-400 font-medium mb-1">{group}</p>
                    <div className="flex flex-col gap-1">
                      {items.map(c => (
                        <label key={c.value} className="flex items-center gap-2.5 cursor-pointer group">
                          <input
                            type="radio"
                            name="category"
                            value={c.value}
                            checked={category === c.value}
                            onChange={() => setCategory(c.value)}
                            className="w-4 h-4 accent-coral"
                          />
                          <span className={[
                            'text-sm transition-colors',
                            category === c.value ? 'text-navy font-medium' : 'text-gray-600 group-hover:text-navy',
                          ].join(' ')}>
                            {c.icon} {c.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 成分テーブル */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                成分リスト
              </label>
              <span className="text-xs text-gray-400">配合量は任意。入力すると上限値との比較が可能になります</span>
            </div>
            <IngredientTable ingredients={ingredients} onChange={setIngredients} />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
              <span className="text-red-400">⚠</span> {error}
            </div>
          )}

          {/* スコープ外案内 */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 space-y-0.5">
            <p className="font-semibold text-blue-800">今回の診断対象外（MVP）</p>
            <p>健康強調表示の文言審査・製造施設登録・HSコード/関税・栄養成分表示の形式チェックは含まれません。</p>
          </div>

          <div className="flex justify-end pt-1">
            <button
              onClick={handleNext}
              className="bg-navy hover:bg-[#234870] text-white px-7 py-2.5 rounded-xl font-medium text-sm transition-colors flex items-center gap-2 shadow-sm"
            >
              対象国を選択する
              <span className="text-blue-200">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
