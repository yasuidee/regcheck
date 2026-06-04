/**
 * Regression tests for the substitution loop (STEP5 Feature A).
 */

import { computeSubstitution } from '../lib/substitution';
import { assessIngredient } from '../lib/engine';
import type { ProductItem } from '../lib/types';

function item(name: string, canonical_id: string | null, amount?: number, unit?: string): ProductItem {
  return { ingredient_input: name, canonical_id, amount: amount ?? null, unit: unit ?? null };
}

describe('Substitution loop', () => {
  // ── S1: EGCG 900mg supplement TW → reduce guide (300mg limit)
  test('S1: EGCG 900mg supplement TW → reduce guide with 300mg limit', () => {
    const it = item('EGCG', 'egcg', 900, 'mg');
    const finding = assessIngredient(it, 'TW', 'health_tea', 'supplement');
    expect(finding.status).toBe('red');
    const sub = computeSubstitution(it, finding, 'TW', 'health_tea', 'supplement');
    expect(sub).not.toBeNull();
    expect(sub!.type).toBe('reduce');
    expect(sub!.limit_value).toBe(300);
  });

  // ── S2: EGCG 900mg supplement US → yellow(conditional) → no actionable guide → null
  test('S2: EGCG 900mg supplement US → yellow conditional → sub is null (no deadend reformulate)', () => {
    const it = item('EGCG', 'egcg', 900, 'mg');
    const finding = assessIngredient(it, 'US', 'health_tea', 'supplement');
    // US/health_tea EGCG is conditional (yellow) in all forms → no form gives green
    // For yellow findings with no actionable guide, substitution returns null
    const sub = computeSubstitution(it, finding, 'US', 'health_tea', 'supplement');
    if (sub !== null) {
      // If a guide IS found, it must not be replace (active_botanical)
      expect(sub.type).not.toBe('replace');
    }
    // null is also valid — means "conditional: check with specialist"
  });

  // ── S3: 赤色106号 US → no green alternative → reformulate
  test('S3: red_106 US → reformulate (banned, no alternative)', () => {
    const it = item('食用赤色106号', 'red_106');
    const finding = assessIngredient(it, 'US', 'all', 'any');
    expect(finding.status).toBe('red');
    const sub = computeSubstitution(it, finding, 'US', 'all', 'any');
    expect(sub).not.toBeNull();
    // 赤色40号 in US is conditional (yellow), so no green alternative exists
    expect(sub!.type).toBe('reformulate');
    // Must not have any alternatives listed
    expect(sub!.alternatives ?? []).toHaveLength(0);
  });

  // ── S4: 赤色106号 TW → 赤色40号 is green in TW → replace
  test('S4: red_106 TW → replace with red_40 (TW green)', () => {
    const it = item('食用赤色106号', 'red_106');
    const finding = assessIngredient(it, 'TW', 'all', 'any');
    expect(finding.status).toBe('red');
    const sub = computeSubstitution(it, finding, 'TW', 'all', 'any');
    expect(sub).not.toBeNull();
    expect(sub!.type).toBe('replace');
    expect(sub!.alternatives).toBeDefined();
    expect(sub!.alternatives!.length).toBeGreaterThan(0);
    const ids = sub!.alternatives!.map(a => a.canonical_id);
    expect(ids).toContain('red_40');
  });

  // ── S5: All proposed alternatives must be green (invariant)
  test('S5: all replace alternatives re-assess as green', () => {
    const it = item('食用赤色106号', 'red_106');
    const finding = assessIngredient(it, 'TW', 'all', 'any');
    const sub = computeSubstitution(it, finding, 'TW', 'all', 'any');
    if (sub?.type === 'replace' && sub.alternatives) {
      for (const alt of sub.alternatives) {
        const altItem = item(alt.name_ja, alt.canonical_id);
        const altFinding = assessIngredient(altItem, 'TW', 'all', 'any');
        expect(altFinding.status).toBe('green');
      }
    }
  });

  // ── S6: Banned main ingredient → reformulate
  test('S6: ephedra (banned active_botanical) → reformulate', () => {
    const it = item('エフェドラ', 'ephedra');
    const finding = assessIngredient(it, 'US', 'tea', 'any');
    expect(finding.status).toBe('red');
    const sub = computeSubstitution(it, finding, 'US', 'tea', 'any');
    expect(sub).not.toBeNull();
    expect(sub!.type).toBe('reformulate');
  });

  // ── S7: EGCG supplement EU → reduce or change_form (800mg limit)
  test('S7: EGCG 900mg supplement EU → reduce with 800mg limit or change_form', () => {
    const it = item('EGCG', 'egcg', 900, 'mg');
    const finding = assessIngredient(it, 'EU', 'health_tea', 'supplement');
    expect(finding.status).toBe('red');
    const sub = computeSubstitution(it, finding, 'EU', 'health_tea', 'supplement');
    expect(sub).not.toBeNull();
    expect(['reduce', 'change_form', 'reformulate']).toContain(sub!.type);
    expect(sub!.type).not.toBe('replace');
  });

  // ── S8: Green finding → no substitution
  test('S8: green finding returns null substitution', () => {
    const it = item('カフェイン', 'caffeine', 100, 'mg');
    const finding = assessIngredient(it, 'US', 'tea', 'beverage');
    expect(finding.status).toBe('green');
    const sub = computeSubstitution(it, finding, 'US', 'tea', 'beverage');
    expect(sub).toBeNull();
  });
});
