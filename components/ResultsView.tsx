'use client';

import { useState, useRef } from 'react';
import type { Finding, Substitution, SubstituteCandidate } from '@/lib/types';

// ─── Re-export types for consumers ───────────────────────────────────────────
export type { Finding, Substitution, SubstituteCandidate };

export interface CountryResult {
  country: string;
  overall: 'green' | 'red' | 'yellow';
  findings: Finding[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const COUNTRIES = [
  { code: 'US', flag: '🇺🇸', label: 'アメリカ(FDA)' },
  { code: 'TW', flag: '🇹🇼', label: '台湾(TFDA)' },
  { code: 'EU', flag: '🇪🇺', label: 'EU(参考)' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function statusIcon(s: 'green' | 'red' | 'yellow') { return s === 'green' ? '✓' : s === 'red' ? '✕' : '!'; }
export function statusLabel(s: 'green' | 'red' | 'yellow') { return s === 'green' ? '適合' : s === 'red' ? 'NG' : '要確認'; }
export function overallLabel(s: 'green' | 'red' | 'yellow') { return s === 'green' ? '問題なし' : s === 'red' ? '輸出不可リスク' : '要確認'; }

// ─── ResultsView ─────────────────────────────────────────────────────────────

interface ResultsViewProps {
  productName: string;
  categoryLabel: string;
  category: string;
  countryResults: CountryResult[];
  showPrintButton?: boolean;
  headerAction?: React.ReactNode;
}

export function ResultsView({ productName, categoryLabel, category, countryResults, showPrintButton, headerAction }: ResultsViewProps) {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl p-4" style={{ background: 'var(--navy-800)', color: '#fff' }}>
        <div className="flex items-start gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-base leading-snug">{productName}</h2>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--faint)' }}>{categoryLabel}</p>
          </div>
          <div className="flex gap-1.5 items-center flex-wrap flex-shrink-0">
            {countryResults.map(r => (
              <span key={r.country} className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                style={{
                  background: r.overall === 'green' ? 'var(--go-soft)' : r.overall === 'red' ? 'var(--stop-soft)' : 'var(--check-soft)',
                  color: r.overall === 'green' ? 'var(--go)' : r.overall === 'red' ? 'var(--stop)' : 'var(--check)',
                }}>
                {COUNTRIES.find(c => c.code === r.country)?.flag} {overallLabel(r.overall)}
              </span>
            ))}
            {showPrintButton && (
              <button
                onClick={() => window.print()}
                className="no-print ml-1 px-3 py-1 rounded-lg text-[11px] font-semibold"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                レポート出力 ↓
              </button>
            )}
          </div>
        </div>
        {headerAction && <div className="mt-3 no-print">{headerAction}</div>}
      </div>

      {/* Country blocks */}
      {countryResults.map(cr => {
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
                <FindingRow key={idx} finding={f} allCountryResults={countryResults} country={cr.country} category={category} />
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
  );
}

// ─── FindingRow ───────────────────────────────────────────────────────────────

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

  const crossCountry = allCountryResults
    .map(cr => {
      const f = cr.findings.find(f2 => f2.canonical_id === canonical_id && canonical_id !== null);
      return f ? { country: cr.country, status: f.status } : null;
    })
    .filter(Boolean) as { country: string; status: 'green' | 'red' | 'yellow' }[];

  const hasDifference = crossCountry.length > 1 && new Set(crossCountry.map(c => c.status)).size > 1;

  async function loadAiExplanation() {
    if (aiShown) { setAiShown(false); return; }
    setAiShown(true);
    if (aiText) return;
    setAiLoading(true);
    setAiText('');
    abortRef.current = new AbortController();
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({ ingredient_name: name_ja ?? ingredient_input, name_en, country, category, status: 'conditional', condition_note, source_name, reason, amount, unit }),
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
      if ((e as Error).name !== 'AbortError') setAiText('AI解説の取得に失敗しました。APIキーを確認してください。');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className={`px-4 py-3 strip-${status} flex gap-3 items-start`}>
      <span className={`flex-shrink-0 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center mt-0.5 badge-${status}`}>
        {statusIcon(status)}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 flex-wrap">
          <span className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{name_ja ?? ingredient_input}</span>
          {name_en && <span className="text-[11px]" style={{ color: 'var(--faint)' }}>{name_en}</span>}
          {amount != null && unit && (
            <span className="text-[11px] font-mono px-1.5 rounded" style={{ background: 'var(--line-soft)', color: 'var(--muted)' }}>{amount}{unit}</span>
          )}
          <span className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 badge-${status}`}>{statusLabel(status)}</span>
        </div>

        {hasDifference && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {crossCountry.map(cc => {
              const info = COUNTRIES.find(c => c.code === cc.country);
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
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: 'var(--coral)', color: '#fff' }}>AI</span>
                  <span className="text-[10px]" style={{ color: 'var(--faint)' }}>Claude による解説 — 判定はDBに基づきます</span>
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

// ─── SubstitutionBlock ────────────────────────────────────────────────────────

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
        {sub.type === 'replace'     && '↔ 代替候補（再判定:適合）'}
        {sub.type === 'reduce'      && '↓ 減量ガイド'}
        {sub.type === 'change_form' && '⇄ 形態変更ガイド'}
        {sub.type === 'reformulate' && '✕ 要処方変更'}
      </p>
      <p style={{ color: 'var(--ink)' }}>{sub.message}</p>

      {isReplace && sub.alternatives && sub.alternatives.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-0.5">
          {sub.alternatives.map(alt => (
            <div key={alt.canonical_id} className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium" style={{ background: 'var(--go)', color: '#fff' }}>
                <span>✓</span><span>{alt.name_ja}</span>
              </span>
              {alt.attribute_note && <span className="text-[10px]" style={{ color: 'var(--muted)' }}>{alt.attribute_note}</span>}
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
        <p style={{ color: 'var(--check)' }}>推奨形態: <span className="font-semibold">{sub.suggested_form}</span></p>
      )}
    </div>
  );
}
