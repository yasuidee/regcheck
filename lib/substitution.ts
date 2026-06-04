import { getIngredient, getIngredientsByFunctionTag, getRegulations } from './db';
import { assessIngredient } from './engine';
import type { Finding, Ingredient, ProductItem, Substitution, SubstituteCandidate } from './types';

function tagAttributeNote(tag: string): string {
  const notes: Record<string, string> = {
    colorant_synthetic: '色調・色相が異なる場合があります',
    colorant_natural: '色調・着色力が異なる場合があります',
    sweetener: '甘味度・後味が異なる場合があります',
    preservative: '防腐効果・使用濃度が異なる場合があります',
    antioxidant: '抗酸化効果・安定性が異なる場合があります',
  };
  return notes[tag] ?? '機能・特性が異なる場合があります';
}

function isMainIngredient(ingredient: Ingredient): boolean {
  return ingredient.function_tags.includes('active_botanical');
}

export function computeSubstitution(
  item: ProductItem,
  finding: Finding,
  country: string,
  category: string,
  product_form: string,
): Substitution | null {
  if (finding.status === 'green') return null;
  if (!finding.canonical_id) return null;

  const ingredient = getIngredient(finding.canonical_id);
  if (!ingredient) return null;

  if (isMainIngredient(ingredient)) {
    return computeMainIngredientSubstitution(item, finding, country, category, product_form);
  } else {
    return computeAdditiveSubstitution(finding, ingredient, country, category, product_form);
  }
}

function computeMainIngredientSubstitution(
  item: ProductItem,
  finding: Finding,
  country: string,
  category: string,
  product_form: string,
): Substitution | null {
  const regs = getRegulations(finding.canonical_id!, country, category, product_form);
  const mostSevere = regs.sort((a, b) => severityScore(b.status) - severityScore(a.status))[0];

  // Banned → no substitution possible
  if (mostSevere?.status === 'banned') {
    return {
      type: 'reformulate',
      message: `${country}では完全禁止成分です。成分除去または製品設計の見直しが必要です（代替提案不可）。`,
    };
  }

  // Limited and exceeded → dosage reduction guide
  if (mostSevere?.status === 'limited' && mostSevere.limit_value != null && finding.status === 'red') {
    return {
      type: 'reduce',
      message: `${mostSevere.limit_value}${mostSevere.limit_unit ?? ''}以下に減量することで適合できます。`,
      limit_value: mostSevere.limit_value,
      limit_unit: mostSevere.limit_unit,
    };
  }

  // Form-dependent: check if another product_form passes
  const formsToTry = ['beverage', 'supplement', 'powder', 'any'].filter(f => f !== product_form);
  for (const altForm of formsToTry) {
    const altFinding = assessIngredient(item, country, category, altForm);
    if (altFinding.status === 'green') {
      const formLabel: Record<string, string> = {
        beverage: '飲料形態(RTD)',
        supplement: 'サプリ・カプセル形態',
        powder: '粉末形態',
        any: '汎用形態',
      };
      return {
        type: 'change_form',
        message: `${formLabel[altForm] ?? altForm}に変更すれば適合します。`,
        suggested_form: altForm,
      };
    }
  }

  // reformulate only for red (confirmed NG); yellow = conditional check required, not a dead end
  if (finding.status !== 'red') return null;

  return {
    type: 'reformulate',
    message: '現行の国・製品形態では解決策がありません。処方変更（成分除去・設計見直し）を検討してください。',
  };
}

function computeAdditiveSubstitution(
  finding: Finding,
  ingredient: Ingredient,
  country: string,
  category: string,
  product_form: string,
): Substitution {
  const seen = new Set<string>();
  const alternatives: SubstituteCandidate[] = [];

  for (const tag of ingredient.function_tags) {
    const candidates = getIngredientsByFunctionTag(tag);
    for (const candidate of candidates) {
      if (candidate.canonical_id === finding.canonical_id) continue;
      if (seen.has(candidate.canonical_id)) continue;
      seen.add(candidate.canonical_id);

      const altItem: ProductItem = {
        ingredient_input: candidate.name_ja,
        canonical_id: candidate.canonical_id,
        amount: null,
        unit: null,
      };
      const altFinding = assessIngredient(altItem, country, category, product_form);
      if (altFinding.status === 'green') {
        alternatives.push({
          canonical_id: candidate.canonical_id,
          name_ja: candidate.name_ja,
          name_en: candidate.name_en,
          source_name: altFinding.source_name,
          source_url: altFinding.source_url,
          attribute_note: tagAttributeNote(tag),
        });
      }
    }
  }

  if (alternatives.length > 0) {
    return {
      type: 'replace',
      message: '同機能の代替成分（DB再判定で適合を確認済み）:',
      alternatives,
    };
  }

  return {
    type: 'reformulate',
    message: 'DB内に通る代替成分がありません。要処方検討（成分除去を含む）。',
  };
}

function severityScore(status: string): number {
  const map: Record<string, number> = {
    banned: 4, limited: 3, conditional: 2, needs_filing: 1,
    claim_restricted: 1, unverified: 1, allowed: 0,
  };
  return map[status] ?? 0;
}
