'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import TrafficLight from '@/components/TrafficLight';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import type { Assessment, Finding } from '@/lib/types';

interface ResultsData {
  product_name: string;
  category: string;
  assessments: Assessment[];
}

const countryLabel: Record<string, string> = {
  US: '🇺🇸 米国（FDA）',
  TW: '🇹🇼 台湾（TFDA）',
};

function FindingCard({ finding }: { finding: Finding }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left flex items-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 transition-colors"
      >
        <TrafficLight status={finding.status} />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 truncate">
            {finding.name_ja || finding.ingredient_input}
          </p>
          {finding.name_en && finding.name_en !== finding.ingredient_input && (
            <p className="text-xs text-gray-400">{finding.name_en}</p>
          )}
        </div>
        <span className="text-gray-400 text-sm ml-2">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="border-t border-gray-100 px-4 py-3 bg-gray-50 space-y-2 text-sm">
          <p className="text-gray-700">{finding.reason}</p>

          {finding.condition_note && (
            <div className="bg-blue-50 border border-blue-200 rounded px-3 py-2 text-blue-800 text-xs">
              <strong>条件・注意事項：</strong> {finding.condition_note}
            </div>
          )}

          {finding.amount !== null && (
            <p className="text-gray-500 text-xs">
              入力配合量: {finding.amount} {finding.unit}
            </p>
          )}

          {finding.source_name && (
            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-gray-500 text-xs">規制根拠：</span>
              {finding.source_url ? (
                <a
                  href={finding.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline break-all"
                >
                  {finding.source_name} ↗
                </a>
              ) : (
                <span className="text-xs text-gray-600">{finding.source_name}</span>
              )}
            </div>
          )}

          {finding.canonical_id === null && (
            <div className="bg-yellow-50 border border-yellow-200 rounded px-3 py-2 text-yellow-800 text-xs">
              この成分はDBに未登録です。成分名の表記を確認するか、専門家にご相談ください。
            </div>
          )}

          <div className="text-xs text-gray-400 pt-1 border-t border-gray-200">
            代替成分の提案機能は今後のバージョンで追加予定です。
          </div>
        </div>
      )}
    </div>
  );
}

function CountryResult({ assessment }: { assessment: Assessment }) {
  const counts = { green: 0, yellow: 0, red: 0 };
  for (const f of assessment.findings) counts[f.status]++;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-bold text-navy">{countryLabel[assessment.country] || assessment.country}</h2>
        <TrafficLight status={assessment.overall} large />
      </div>

      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
          <span className="text-gray-600">適合 {counts.green}件</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" />
          <span className="text-gray-600">要確認 {counts.yellow}件</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
          <span className="text-gray-600">問題あり {counts.red}件</span>
        </div>
      </div>

      <div className="space-y-2">
        {assessment.findings.map((f, i) => (
          <FindingCard key={i} finding={f} />
        ))}
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/results/${id}`)
      .then(r => {
        if (!r.ok) throw new Error('診断結果が見つかりません');
        return r.json() as Promise<ResultsData>;
      })
      .then(setData)
      .catch(e => setError(e instanceof Error ? e.message : 'エラーが発生しました'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center space-y-3">
          <svg className="w-8 h-8 animate-spin mx-auto text-navy" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-gray-500 text-sm">結果を読み込み中...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-red-600">{error || '結果が見つかりませんでした。'}</p>
        <button onClick={() => router.push('/')} className="text-navy hover:underline text-sm">
          ← トップに戻る
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DisclaimerBanner />

      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-navy">診断結果</h1>
          <p className="text-gray-500 text-sm mt-1">製品: {data.product_name} （カテゴリ: {data.category}）</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => router.push('/')}
            className="text-sm border border-gray-200 rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors"
          >
            新しい診断
          </button>
          <button
            onClick={() => window.print()}
            className="text-sm border border-navy/30 text-navy rounded-lg px-4 py-2 hover:bg-navy/5 transition-colors"
          >
            印刷（PDF出力）
          </button>
        </div>
      </div>

      {data.assessments.map(a => (
        <CountryResult key={a.id} assessment={a} />
      ))}

      <DisclaimerBanner />
    </div>
  );
}
