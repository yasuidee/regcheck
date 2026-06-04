import Anthropic from '@anthropic-ai/sdk';
import { getIngredientByName, searchIngredients } from './db';
import type { NormalizeResult } from './types';

const client = new Anthropic();

export async function normalizeIngredient(text: string): Promise<NormalizeResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { name: text, canonical_id: null, confidence: 0, matched_by: 'empty', amount: null, unit: null };
  }

  // Parse amount and unit from text e.g. "カフェイン 200mg" or "caffeine 50 mg"
  let name = trimmed;
  let amount: number | null = null;
  let unit: string | null = null;

  const amountMatch = trimmed.match(/^(.*?)\s+([\d.]+)\s*(mg|g|mcg|μg|ug|ppm|ppb|%|ml|mL|L|IU)\s*$/i);
  if (amountMatch) {
    name = amountMatch[1].trim();
    amount = parseFloat(amountMatch[2]);
    unit = amountMatch[3].toLowerCase();
  }

  // 1. Try exact name match in DB
  const exactMatch = getIngredientByName(name);
  if (exactMatch) {
    return {
      name,
      canonical_id: exactMatch.canonical_id,
      confidence: 1.0,
      matched_by: 'exact_db',
      amount,
      unit,
    };
  }

  // 2. Try partial search
  const partialMatches = searchIngredients(name);
  if (partialMatches.length === 1) {
    return {
      name,
      canonical_id: partialMatches[0].canonical_id,
      confidence: 0.8,
      matched_by: 'partial_db',
      amount,
      unit,
    };
  }
  if (partialMatches.length > 1) {
    // Pick best match by edit distance heuristic (longest common prefix)
    const best = partialMatches.sort((a, b) => {
      const aScore = commonPrefixLength(name.toLowerCase(), a.name_en.toLowerCase());
      const bScore = commonPrefixLength(name.toLowerCase(), b.name_en.toLowerCase());
      return bScore - aScore;
    })[0];
    return {
      name,
      canonical_id: best.canonical_id,
      confidence: 0.7,
      matched_by: 'partial_db_multi',
      amount,
      unit,
    };
  }

  // 3. Use Anthropic API
  if (!process.env.ANTHROPIC_API_KEY) {
    return { name, canonical_id: null, confidence: 0, matched_by: 'no_api_key', amount, unit };
  }

  try {
    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 256,
      system: `You are an expert food ingredient identifier. Given an ingredient name (possibly in Japanese or English), return the canonical identifier in the format: canonical_id|confidence
Where canonical_id is the CAS number if known (format: XXXXXXXX-XX-X), or an E-number (format: E-XXX), or an FDA substance name in snake_case. If you cannot identify it, return: unknown|0
Confidence is 0.0-1.0. Return ONLY the single line "canonical_id|confidence", nothing else.`,
      messages: [{ role: 'user', content: `Ingredient: ${name}` }],
    });

    const content = response.content[0];
    if (content.type === 'text') {
      const [canonicalId, conf] = content.text.trim().split('|');
      if (canonicalId && canonicalId !== 'unknown') {
        // Verify against DB
        const dbMatch = getIngredientByName(canonicalId);
        if (dbMatch) {
          return { name, canonical_id: dbMatch.canonical_id, confidence: parseFloat(conf) || 0.5, matched_by: 'ai_then_db', amount, unit };
        }
        return { name, canonical_id: canonicalId, confidence: parseFloat(conf) || 0.5, matched_by: 'ai', amount, unit };
      }
    }
  } catch {
    // API error, fall through
  }

  return { name, canonical_id: null, confidence: 0, matched_by: 'unidentified', amount, unit };
}

function commonPrefixLength(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}
