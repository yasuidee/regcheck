import { getRegulations, getIngredient } from './db';
import type { Finding, ProductItem } from './types';

export function assessIngredient(
  item: ProductItem,
  country: string,
  category: string,
  product_form: string = 'any',
): Finding {
  const { ingredient_input, canonical_id, amount, unit } = item;

  // Fetch ingredient name info
  let name_ja: string | null = null;
  let name_en: string | null = null;

  if (canonical_id) {
    const ing = getIngredient(canonical_id);
    if (ing) {
      name_ja = ing.name_ja;
      name_en = ing.name_en;
    }
  }

  if (!canonical_id) {
    return {
      ingredient_input,
      canonical_id: null,
      name_ja,
      name_en,
      status: 'yellow',
      reason: '成分を特定できませんでした（未登録または表記が不明）。専門家に確認してください。',
      source_name: null,
      source_url: null,
      condition_note: null,
      amount,
      unit,
    };
  }

  const regs = getRegulations(canonical_id, country, category, product_form);

  if (regs.length === 0) {
    return {
      ingredient_input,
      canonical_id,
      name_ja,
      name_en,
      status: 'yellow',
      reason: `${country}の${category}カテゴリにおける規制データがありません。最新の規制情報を当局に確認してください。`,
      source_name: null,
      source_url: null,
      condition_note: null,
      amount,
      unit,
    };
  }

  // Use the most restrictive regulation
  const reg = regs.sort((a, b) => statusSeverity(b.status) - statusSeverity(a.status))[0];

  switch (reg.status) {
    case 'banned':
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'red',
        reason: `${country}では${category}カテゴリにおいて使用禁止です。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };

    case 'limited': {
      if (reg.limit_value !== null && amount !== null) {
        // Normalize units for comparison
        const amountMg = toMg(amount, unit);
        const limitMg = toMg(reg.limit_value, reg.limit_unit);
        if (amountMg !== null && limitMg !== null) {
          if (amountMg > limitMg) {
            return {
              ingredient_input,
              canonical_id,
              name_ja,
              name_en,
              status: 'red',
              reason: `配合量 ${amount}${unit} が上限値 ${reg.limit_value}${reg.limit_unit} を超えています。`,
              source_name: reg.source_name,
              source_url: reg.source_url,
              condition_note: reg.condition_note,
              amount,
              unit,
            };
          } else {
            return {
              ingredient_input,
              canonical_id,
              name_ja,
              name_en,
              status: 'green',
              reason: `配合量 ${amount}${unit} は上限値 ${reg.limit_value}${reg.limit_unit} 以内です。`,
              source_name: reg.source_name,
              source_url: reg.source_url,
              condition_note: reg.condition_note,
              amount,
              unit,
            };
          }
        }
      }
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'yellow',
        reason: `使用上限があります（${reg.limit_value}${reg.limit_unit || ''}）。配合量を確認してください。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };
    }

    case 'allowed':
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'green',
        reason: `${country}の${category}カテゴリにおいて使用が認められています。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };

    case 'conditional':
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'yellow',
        reason: `条件付きで使用可能です。条件の確認が必要です。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };

    case 'needs_filing':
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'yellow',
        reason: `事前届出・申請が必要です。当局への申請状況を確認してください。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };

    case 'unverified':
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'yellow',
        reason: `一次情報未確認。要専門家確認。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };

    case 'claim_restricted':
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'yellow',
        reason: `成分自体は許容ですが、効能・健康クレームが規制対象です。表示内容を確認してください。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };

    default:
      return {
        ingredient_input,
        canonical_id,
        name_ja,
        name_en,
        status: 'yellow',
        reason: `規制ステータスが不明です（${reg.status}）。専門家に確認してください。`,
        source_name: reg.source_name,
        source_url: reg.source_url,
        condition_note: reg.condition_note,
        amount,
        unit,
      };
  }
}

function statusSeverity(status: string): number {
  const map: Record<string, number> = {
    banned: 4,
    limited: 3,
    conditional: 2,
    needs_filing: 1,
    claim_restricted: 1,
    unverified: 1,
    allowed: 0,
  };
  return map[status] ?? 0;
}

function toMg(value: number, unit: string | null): number | null {
  if (!unit) return value;
  const u = unit.toLowerCase();
  if (u === 'mg') return value;
  if (u === 'g') return value * 1000;
  if (u === 'mcg' || u === 'μg' || u === 'ug') return value / 1000;
  if (u === '%') return null; // Can't compare directly
  if (u === 'ppm') return value / 1000; // ppm in mg/kg -> mg/g, approximate
  return null;
}

export function computeOverall(findings: Finding[]): 'green' | 'red' | 'yellow' {
  if (findings.some(f => f.status === 'red')) return 'red';
  if (findings.some(f => f.status === 'yellow')) return 'yellow';
  return 'green';
}
