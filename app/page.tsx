'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import IngredientTable, { IngredientEntry } from '@/components/IngredientTable';
import DisclaimerBanner from '@/components/DisclaimerBanner';

const CATEGORIES = [
  { value: 'tea', label: 'お茶（ティー）' },
  { value: 'health_tea', label: '健康茶' },
  { value: 'powder_drink', label: 'パウダードリンク' },
];

export default function HomePage() {
  const router = useRouter();
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('tea');
  const [ingredients, setIngredients] = useState<IngredientEntry[]>([
    { id: crypto.randomUUID(), name: '', amount: '', unit: '' },
  ]);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (!productName.trim()) {
      setError('製品名を入力してください。');
      return;
    }
    const filled = ingredients.filter(i => i.name.trim());
    if (filled.length === 0) {
      setError('少なくとも1つの成分を入力してください。');
      return;
    }
    setError('');

    const data = { productName, category, ingredients: filled };
    sessionStorage.setItem('regcheck_draft', JSON.stringify(data));
    router.push('/assess');
  };

  return (
    <div className="space-y-6">
      <DisclaimerBanner />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy">製品情報の入力</h1>
          <p className="text-gray-500 text-sm mt-1">輸出予定製品の名前・カテゴリ・成分リストを入力してください。</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              製品名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={productName}
              onChange={e => setProductName(e.target.value)}
              placeholder="例: 健康緑茶ブレンド"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              製品カテゴリ <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 bg-white"
            >
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            成分リスト
          </label>
          <IngredientTable ingredients={ingredients} onChange={setIngredients} />
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>
        )}

        <div className="flex justify-end">
          <button
            onClick={handleNext}
            className="bg-navy text-white px-6 py-2.5 rounded-lg font-medium hover:bg-navy/90 transition-colors"
          >
            次へ（国を選択） →
          </button>
        </div>
      </div>
    </div>
  );
}
