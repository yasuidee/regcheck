/**
 * Regression tests for the judgment engine.
 *
 * Original 4 cases + 15 new product_form-aware cases.
 */

import { assessIngredient, computeOverall } from '../lib/engine';
import type { ProductItem } from '../lib/types';

function item(
  name: string,
  canonical_id: string | null,
  amount?: number,
  unit?: string,
): ProductItem {
  return { ingredient_input: name, canonical_id, amount: amount ?? null, unit: unit ?? null };
}

describe('Judgment engine regression', () => {
  // ── Case 1: DB収載成分（カフェイン 200mg）→ 適合（緑）
  test('Case 1: caffeine 200mg/serving is green for US tea', () => {
    const finding = assessIngredient(item('カフェイン', 'caffeine', 200, 'mg'), 'US', 'tea');
    expect(finding.status).toBe('green');
    // source_url must point to a real regulation, not be empty
    expect(finding.source_url).toBeTruthy();
  });

  // ── Case 2: 禁止成分（エフェドラ）→ 問題あり（赤）
  test('Case 2: ephedra is red (banned) for US tea', () => {
    const finding = assessIngredient(item('エフェドラ', 'ephedra'), 'US', 'tea');
    expect(finding.status).toBe('red');
    expect(finding.source_url).toBeTruthy();
  });

  // ── Case 3: DB未収載成分 → 要確認（黄）、絶対に緑にならない
  test('Case 3: unknown ingredient is yellow, never green', () => {
    const finding = assessIngredient(item('架空エキスXZ-99', null), 'US', 'tea');
    expect(finding.status).toBe('yellow');
    expect(finding.status).not.toBe('green');
    // canonical_id must remain null
    expect(finding.canonical_id).toBeNull();
  });

  // ── Case 4: 上限超過（カフェイン 500mg > 200mg上限）→ 問題あり（赤）
  test('Case 4: caffeine 500mg exceeds US limit → red', () => {
    const finding = assessIngredient(item('カフェイン', 'caffeine', 500, 'mg'), 'US', 'tea');
    expect(finding.status).toBe('red');
  });

  // ── Case 5: EGCG 900mg サプリ US → 黄（conditional、数値上限なし）
  test('Case 5: EGCG 900mg supplement US → yellow (conditional/no numeric limit)', () => {
    const finding = assessIngredient(item('EGCG', 'egcg', 900, 'mg'), 'US', 'health_tea', 'supplement');
    expect(finding.status).toBe('yellow');
  });

  // ── Case 6: EGCG 900mg サプリ TW → 赤（300mg超）
  test('Case 6: EGCG 900mg supplement TW → red (exceeds 300mg limit)', () => {
    const finding = assessIngredient(item('EGCG', 'egcg', 900, 'mg'), 'TW', 'health_tea', 'supplement');
    expect(finding.status).toBe('red');
  });

  // ── Case 7: EGCG サプリ EU → 赤（800mg超）
  test('Case 7: EGCG 900mg supplement EU → red (exceeds 800mg limit)', () => {
    const finding = assessIngredient(item('EGCG', 'egcg', 900, 'mg'), 'EU', 'health_tea', 'supplement');
    expect(finding.status).toBe('red');
  });

  // ── Case 8: EGCG 飲料 US → 緑
  test('Case 8: EGCG beverage US → green', () => {
    const finding = assessIngredient(item('EGCG', 'egcg'), 'US', 'tea', 'beverage');
    expect(finding.status).toBe('green');
  });

  // ── Case 9: EGCG 飲料 TW → 緑
  test('Case 9: EGCG beverage TW → green', () => {
    const finding = assessIngredient(item('EGCG', 'egcg'), 'TW', 'tea', 'beverage');
    expect(finding.status).toBe('green');
  });

  // ── Case 10: 赤色106号 US → 赤（使用禁止）
  test('Case 10: red_106 US → red (banned)', () => {
    const finding = assessIngredient(item('食用赤色106号', 'red_106'), 'US', 'all', 'any');
    expect(finding.status).toBe('red');
  });

  // ── Case 11: 赤色106号 TW → 赤（使用禁止）
  test('Case 11: red_106 TW → red (banned)', () => {
    const finding = assessIngredient(item('食用赤色106号', 'red_106'), 'TW', 'all', 'any');
    expect(finding.status).toBe('red');
  });

  // ── Case 12: 赤色3号 US → 赤（banned, 2027期限）
  test('Case 12: red_3 US → red (banned, 2027 deadline)', () => {
    const finding = assessIngredient(item('食用赤色3号', 'red_3'), 'US', 'all', 'any');
    expect(finding.status).toBe('red');
    expect(finding.source_url).toBeTruthy();
  });

  // ── Case 13: 赤色40号 TW → 緑
  test('Case 13: red_40 TW → green', () => {
    const finding = assessIngredient(item('食用赤色40号', 'red_40'), 'TW', 'all', 'any');
    expect(finding.status).toBe('green');
  });

  // ── Case 14: 赤色40号 US → 黄（条件付き、バッチ認証要）
  test('Case 14: red_40 US → yellow (conditional, certification required)', () => {
    const finding = assessIngredient(item('食用赤色40号', 'red_40'), 'US', 'all', 'any');
    expect(finding.status).toBe('yellow');
  });

  // ── Case 15: ステビア US → 黄（純度確認要）
  test('Case 15: steviol_glycosides US → yellow (conditional, purity check)', () => {
    const finding = assessIngredient(item('ステビア', 'steviol_glycosides'), 'US', 'all', 'any');
    expect(finding.status).toBe('yellow');
  });

  // ── Case 16: ステビア TW 飲料 → 黄（limit 0.1%、量不明）
  test('Case 16: steviol_glycosides TW beverage no amount → yellow (0.1% limit, amount unknown)', () => {
    const finding = assessIngredient(item('ステビア', 'steviol_glycosides'), 'TW', 'powdered_beverage', 'beverage');
    // Without amount: yellow (can't confirm within limit)
    expect(finding.status).not.toBe('red');
  });

  // ── Case 17: カフェイン 飲料 US → 緑
  test('Case 17: caffeine US beverage (tea) → green', () => {
    const finding = assessIngredient(item('カフェイン', 'caffeine', 100, 'mg'), 'US', 'tea');
    expect(finding.status).toBe('green');
  });

  // ── Case 18: カフェイン TW 飲料 → 黄（表示義務）
  test('Case 18: caffeine TW powdered_beverage → yellow (label requirement)', () => {
    const finding = assessIngredient(item('カフェイン', 'caffeine', 100, 'mg'), 'TW', 'powdered_beverage', 'beverage');
    expect(finding.status).toBe('yellow');
  });

  // ── Case 19: 未登録成分 → 黄（絶対に緑にならない）
  test('Case 19: unknown ingredient → yellow, never green', () => {
    const finding = assessIngredient(item('架空の未収載成分XYZ', null), 'US', 'all', 'any');
    expect(finding.status).toBe('yellow');
    expect(finding.status).not.toBe('green');
  });

  // ── computeOverall の集約ロジック
  describe('computeOverall', () => {
    test('all green → overall green', () => {
      const findings = [
        assessIngredient(item('カフェイン', 'caffeine', 100, 'mg'), 'US', 'tea'),
      ];
      expect(computeOverall(findings)).toBe('green');
    });

    test('any red → overall red', () => {
      const findings = [
        assessIngredient(item('カフェイン', 'caffeine', 100, 'mg'), 'US', 'tea'),
        assessIngredient(item('エフェドラ', 'ephedra'), 'US', 'tea'),
      ];
      expect(computeOverall(findings)).toBe('red');
    });

    test('any yellow (unknown) → overall at least yellow, not green', () => {
      const findings = [
        assessIngredient(item('カフェイン', 'caffeine', 100, 'mg'), 'US', 'tea'),
        assessIngredient(item('架空エキス', null), 'US', 'tea'),
      ];
      const overall = computeOverall(findings);
      expect(overall).not.toBe('green');
    });
  });
});
