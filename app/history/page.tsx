'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface AssessmentSummary {
  country: string;
  overall: 'green' | 'red' | 'yellow';
}

interface ProductSummary {
  id: string;
  name: string;
  category: string;
  created_at: string;
  assessments: AssessmentSummary[];
}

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

const COUNTRIES: Record<string, string> = { US: '🇺🇸', TW: '🇹🇼', EU: '🇪🇺' };

function overallColor(s: 'green' | 'red' | 'yellow') {
  return { green: 'var(--go)', red: 'var(--stop)', yellow: 'var(--check)' }[s];
}
function overallBg(s: 'green' | 'red' | 'yellow') {
  return { green: 'var(--go-soft)', red: 'var(--stop-soft)', yellow: 'var(--check-soft)' }[s];
}
function overallLabel(s: 'green' | 'red' | 'yellow') {
  return { green: '問題なし', red: 'NG', yellow: '要確認' }[s];
}

function formatDate(iso: string) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function HistoryPage() {
  const [summaries, setSummaries] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/history')
      .then(r => r.json())
      .then(d => {
        setSummaries(d.summaries ?? []);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = summaries.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (CATEGORY_LABELS[s.category]?.label ?? s.category).includes(search)
  );

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--ink)' }}>診断履歴</h1>
          <p className="text-[12px] mt-0.5" style={{ color: 'var(--muted)' }}>
            過去の規制診断結果を確認できます
          </p>
        </div>
        <Link href="/" className="px-4 py-2 rounded-lg text-[13px] font-semibold text-white"
          style={{ background: 'var(--coral)' }}>
          + 新規診断
        </Link>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="製品名・カテゴリで検索..."
          className="w-full text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2"
          style={{ border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
        />
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--muted)' }}>
          <div className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--navy-600)', borderTopColor: 'transparent' }} />
          <span className="text-sm">読み込み中...</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg px-4 py-3 text-sm" style={{ background: 'var(--stop-soft)', color: 'var(--stop)' }}>
          エラー: {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-16" style={{ color: 'var(--faint)' }}>
          <p className="text-4xl mb-3">📋</p>
          <p className="text-sm">{search ? '該当する履歴がありません' : '診断履歴がありません'}</p>
          {!search && (
            <Link href="/" className="inline-block mt-4 text-[13px] font-semibold hover:underline" style={{ color: 'var(--navy-600)' }}>
              最初の診断を始める →
            </Link>
          )}
        </div>
      )}

      {/* List */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-2">
          {filtered.map(s => {
            const cat = CATEGORY_LABELS[s.category];
            const worstOverall = s.assessments.some(a => a.overall === 'red') ? 'red'
              : s.assessments.some(a => a.overall === 'yellow') ? 'yellow' : 'green';

            return (
              <Link key={s.id} href={`/results/${s.id}`}
                className="flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all hover:shadow-md"
                style={{ background: 'var(--card)', border: '1px solid var(--line)', display: 'flex' }}>

                {/* Overall status strip */}
                <div className="w-1 self-stretch rounded-full flex-shrink-0"
                  style={{ background: overallColor(worstOverall) }} />

                {/* Category icon */}
                <span className="text-2xl flex-shrink-0">{cat?.icon ?? '📦'}</span>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--ink)' }}>{s.name}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--muted)' }}>{cat?.label ?? s.category}</p>
                </div>

                {/* Country badges */}
                <div className="flex gap-1 flex-wrap flex-shrink-0">
                  {s.assessments.map(a => (
                    <span key={a.country}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ background: overallBg(a.overall), color: overallColor(a.overall) }}>
                      {COUNTRIES[a.country] ?? a.country} {overallLabel(a.overall)}
                    </span>
                  ))}
                </div>

                {/* Date */}
                <div className="text-right flex-shrink-0 hidden sm:block">
                  <p className="text-[11px]" style={{ color: 'var(--faint)' }}>{formatDate(s.created_at)}</p>
                </div>

                <span style={{ color: 'var(--faint)' }}>›</span>
              </Link>
            );
          })}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <p className="mt-4 text-center text-[11px]" style={{ color: 'var(--faint)' }}>
          {filtered.length} 件 / 全 {summaries.length} 件
        </p>
      )}
    </div>
  );
}
