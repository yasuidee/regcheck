/**
 * Regression tests for the judgment engine.
 *
 * Four cases that must always hold:
 *   Case 1 – DB-listed ingredient within limit          → green
 *   Case 2 – Banned ingredient                          → red
 *   Case 3 – DB-absent ingredient never returns green   → yellow
 *   Case 4 – DB-listed ingredient exceeding limit       → red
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
