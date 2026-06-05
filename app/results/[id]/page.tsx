'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ResultsView, type CountryResult } from '@/components/ResultsView';

const CATEGORY_LABELS: Record<string, { icon: string; label: string }> = {
  tea:            { icon: '🍵', label: 'お茶・緑茶' },
  health_tea:     { icon: '🌿', label: '健康茶・ハーブティー' },
  powder_drink:   { icon: '🧉', label: '粉末飲料・ミックス' },
  beverage:       { icon: '🥤', label: '清涼飲料水・ジュース' },
  supplement:     { icon: '💊', label: 'サプリメント' },
  functional_food:{ icon: '🌟', label: '機能性食品' },
  confection:     { icon: '🍬', label: '菓子・スナック' },
  dairy:          { icon: '🥛', label: '乳製品' },
  processed_food: { icon: '🍱', label: '加工食品・その他' },
};

interface ResultsData {
  product_name: string;
  category: string;
  assessments: CountryResult[];
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/results/${id}`)
      .then(r => { if (!r.ok) throw new Error('診断結果が見つかりません'); return r.json() as Promise<ResultsData>; })
      .then(setData)
      .catch(e => setError(e instanceof Error ? e.message : 'エラーが発生しました'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 gap-3" style={{ color: 'var(--muted)' }}>
        <div className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--navy-600)', borderTopColor: 'transparent' }} />
        <span className="text-sm">診断結果を取得中...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-sm" style={{ color: 'var(--stop)' }}>{error || '結果が見つかりませんでした。'}</p>
        <Link href="/" className="text-sm hover:underline" style={{ color: 'var(--navy-600)' }}>
          ← トップに戻る
        </Link>
      </div>
    );
  }

  const cat = CATEGORY_LABELS[data.category];

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      <ResultsView
        productName={data.product_name}
        categoryLabel={cat ? `${cat.icon} ${cat.label}` : data.category}
        category={data.category}
        countryResults={data.assessments}
        showPrintButton
        headerAction={
          <Link href="/history" className="text-[12px] hover:underline" style={{ color: 'var(--faint)' }}>
            ← 履歴一覧に戻る
          </Link>
        }
      />
    </div>
  );
}
