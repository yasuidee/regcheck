'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import TrafficLight from '@/components/TrafficLight';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import StepBar from '@/components/StepBar';
import type { Assessment, Finding } from '@/lib/types';

interface ResultsData {
  product_name: string;
  category: string;
  assessments: Assessment[];
}

const COUNTRY_META: Record<string, { flag: string; name: string; authority: string }> = {
  US: { flag: '🇺🇸', name: '米国', authority: 'FDA' },
  TW: { flag: '🇹🇼', name: '台湾', authority: 'TFDA' },
};

const CATEGORY_LABELS: Record<string, string> = {
  tea: 'お茶・緑茶',
  health_tea: '健康茶・ハーブティー',
  powder_drink: '粉末飲料・ミックス',
};

const STATUS_SORT: Record<string, number> = { red: 0, yellow: 1, green: 2 };

/* ── 成分1件 ── */
function FindingRow({ finding }: { finding: Finding }) {
  const [open, setOpen] = useState(finding.status !== 'green');

  const borderColor = finding.status === 'green'
    ? 'border-green-200'
    : finding.status === 'red'
    ? 'border-red-200'
    : 'border-yellow-200';

  const bgHeader = finding.status === 'green'
    ? 'hover:bg-green-50/40'
    : finding.status === 'red'
    ? 'bg-red-50/30 hover:bg-red-50/50'
    : 'bg-yellow-50/30 hover:bg-yellow-50/50';

  return (
    <div className={`rounded-xl border ${borderColor} overflow-hidden`}>
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${bgHeader}`}
      >
        <TrafficLight status={finding.status} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {finding.name_ja || finding.ingredient_input}
          </p>
          {finding.name_en && finding.name_en !== finding.ingredient_input && (
            <p className="text-xs text-gray-400 truncate">{finding.name_en}</p>
          )}
        </div>
        {finding.amount !== null && (
          <span className="text-xs text-gray-400 bg-gray-100 rounded px-2 py-0.5 hidden sm:block">
            {finding.amount}{finding.unit}
          </span>
        )}
        <span className="text-gray-300 text-xs ml-1 flex-shrink-0">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="accordion-body border-t border-gray-100 px-4 py-3 space-y-2.5 bg-white text-sm">
          {/* 理由 */}
          <p className="text-gray-700 leading-relaxed">{finding.reason}</p>

          {/* 条件注意 */}
          {finding.condition_note && (
            <div className="bg-sky-50 border border-sky-200 rounded-lg px-3 py-2 text-xs text-sky-800 leading-relaxed">
              <span className="font-semibold">📋 条件・注意：</span> {finding.condition_note}
            </div>
          )}

          {/* 未同定警告 */}
          {finding.canonical_id === null && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-xs text-yellow-800">
              <span className="font-semibold">⚠ 自動判定できなかった理由：</span> 成分名がDBに未登録です。
              成分名の表記（和名・英名・CAS番号）を確認するか、専門家にご相談ください。
            </div>
          )}

          {/* 出典 */}
          {finding.source_name ? (
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <span className="mt-0.5 flex-shrink-0 text-gray-400">📎</span>
              <div>
                <span className="text-gray-500">規制根拠：</span>
                {finding.source_url ? (
                  <a
                    href={finding.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 hover:underline break-all ml-1"
                  >
                    {finding.source_name} ↗
                  </a>
                ) : (
                  <span className="ml-1 text-gray-600">{finding.source_name}</span>
                )}
              </div>
            </div>
          ) : finding.status === 'yellow' && !finding.source_name && (
            <p className="text-xs text-gray-400 italic">出典：DBに規制データなし（要確認）</p>
          )}

          <p className="text-xs text-gray-300 border-t border-gray-100 pt-2">
            代替成分の提案機能は今後のバージョンで追加予定です。
          </p>
        </div>
      )}
    </div>
  );
}

/* ── 国1件 ── */
function CountryCard({ assessment }: { assessment: Assessment }) {
  const meta = COUNTRY_META[assessment.country] ?? { flag: '🌐', name: assessment.country, authority: '' };
  const sorted = [...assessment.findings].sort(
    (a, b) => (STATUS_SORT[a.status] ?? 9) - (STATUS_SORT[b.status] ?? 9),
  );
  const counts = { green: 0, yellow: 0, red: 0 };
  for (const f of assessment.findings) counts[f.status as keyof typeof counts]++;

  const headerBg = assessment.overall === 'green'
    ? 'from-green-600 to-green-700'
    : assessment.overall === 'red'
    ? 'from-red-600 to-red-700'
    : 'from-yellow-500 to-amber-600';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden print-break">
      {/* ヘッダー */}
      <div className={`bg-gradient-to-r ${headerBg} px-6 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl leading-none">{meta.flag}</span>
          <div>
            <h2 className="text-base font-bold text-white">
              {meta.name}
              <span className="ml-2 text-xs font-normal opacity-80">({meta.authority})</span>
            </h2>
            <div className="flex gap-3 mt-1 text-xs text-white/80">
              <span>✅ 適合 {counts.green}</span>
              <span>⚠ 要確認 {counts.yellow}</span>
              <span>❌ 問題あり {counts.red}</span>
            </div>
          </div>
        </div>
        <TrafficLight status={assessment.overall} large />
      </div>

      {/* 成分一覧 */}
      <div className="p-4 space-y-2">
        {sorted.map((f, i) => (
          <FindingRow key={i} finding={f} />
        ))}
      </div>
    </div>
  );
}

/* ── ページ本体 ── */
export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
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
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center space-y-3">
          <svg className="w-8 h-8 animate-spin mx-auto text-navy" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-gray-400 text-sm">診断結果を取得中...</p>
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

  const anyRed = data.assessments.some(a => a.overall === 'red');
  const anyYellow = data.assessments.some(a => a.overall === 'yellow');
  const overallStatus = anyRed ? 'red' : anyYellow ? 'yellow' : 'green';
  const overallMsg = anyRed
    ? '輸出前に処方の見直しが必要な成分があります。'
    : anyYellow
    ? '専門家への確認が必要な成分があります。'
    : 'すべての成分が対象国で適合しています。';

  return (
    <div className="space-y-5">
      <StepBar current={3} />

      {/* サマリバナー */}
      <div className={[
        'rounded-2xl border px-6 py-4 flex items-center gap-4',
        overallStatus === 'green' ? 'bg-green-50 border-green-200' :
        overallStatus === 'red'   ? 'bg-red-50 border-red-200' :
                                    'bg-yellow-50 border-yellow-200',
      ].join(' ')}>
        <TrafficLight status={overallStatus} large />
        <div>
          <p className="font-semibold text-gray-900 text-sm">{data.product_name}</p>
          <p className="text-xs text-gray-600 mt-0.5">{CATEGORY_LABELS[data.category] ?? data.category} — {overallMsg}</p>
        </div>
        <div className="ml-auto flex gap-2 no-print">
          <button
            onClick={() => router.push('/')}
            className="text-xs border border-gray-300 text-gray-600 rounded-lg px-3 py-1.5 hover:bg-white transition-colors"
          >
            新しい診断
          </button>
          <button
            onClick={() => window.print()}
            className="text-xs border border-navy/30 text-navy rounded-lg px-3 py-1.5 hover:bg-navy/5 transition-colors"
          >
            PDF出力
          </button>
        </div>
      </div>

      {/* 国別結果 */}
      {data.assessments.map(a => (
        <CountryCard key={a.id} assessment={a} />
      ))}

      <DisclaimerBanner />
    </div>
  );
}
