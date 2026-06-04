export interface Ingredient {
  canonical_id: string;
  name_ja: string;
  name_en: string;
  cas: string | null;
  e_number: string | null;
  fda_substance_id: string | null;
  synonyms: string[]; // stored as JSON
  function_tags: string[]; // stored as JSON
}

export interface Regulation {
  id: number;
  country: string; // 'US' | 'TW' | 'EU'
  category: string; // 'tea' | 'health_tea' | 'powder_drink' | 'all'
  product_form: string; // 'beverage' | 'supplement' | 'powder' | 'any'
  ingredient_id: string;
  status: 'banned' | 'limited' | 'needs_filing' | 'allowed' | 'conditional' | 'unverified' | 'claim_restricted';
  limit_value: number | null;
  limit_unit: string | null;
  condition_note: string | null;
  source_name: string;
  source_url: string;
  effective_date: string | null;
  last_verified_at: string;
}

export interface ProductItem {
  ingredient_input: string;
  canonical_id: string | null;
  amount: number | null;
  unit: string | null;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  items: ProductItem[];
}

export interface SubstituteCandidate {
  canonical_id: string;
  name_ja: string;
  name_en: string;
  source_name: string | null;
  source_url: string | null;
  attribute_note: string;
}

export type SubstitutionType = 'replace' | 'reduce' | 'change_form' | 'reformulate';

export interface Substitution {
  type: SubstitutionType;
  message: string;
  alternatives?: SubstituteCandidate[];
  limit_value?: number | null;
  limit_unit?: string | null;
  suggested_form?: string;
}

export interface Finding {
  ingredient_input: string;
  canonical_id: string | null;
  name_ja: string | null;
  name_en: string | null;
  status: 'green' | 'red' | 'yellow';
  reason: string;
  source_name: string | null;
  source_url: string | null;
  condition_note: string | null;
  amount: number | null;
  unit: string | null;
  substitution?: Substitution | null;
}

export interface Assessment {
  id: string;
  product_id: string | null;
  country: string;
  overall: 'green' | 'red' | 'yellow';
  findings: Finding[];
  created_at: string;
}

export interface NormalizeResult {
  name: string;
  canonical_id: string | null;
  confidence: number;
  matched_by: string;
  amount: number | null;
  unit: string | null;
}
