import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { normalizeIngredient } from '@/lib/normalize';
import { assessIngredient, computeOverall } from '@/lib/engine';
import { saveProduct, saveAssessment } from '@/lib/db';
import { computeSubstitution } from '@/lib/substitution';
import type { Product, ProductItem, Assessment } from '@/lib/types';

interface AssessBody {
  product_name: string;
  category: string;
  product_form?: string;
  countries: string[];
  ingredients: { name: string; amount?: number | null; unit?: string | null }[];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as AssessBody;

    if (!body.product_name || !body.category || !body.countries?.length || !body.ingredients?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Normalize all ingredients
    const normalized = await Promise.all(
      body.ingredients.map(async ing => {
        const result = await normalizeIngredient(ing.name);
        return {
          ingredient_input: ing.name,
          canonical_id: result.canonical_id,
          amount: ing.amount ?? result.amount ?? null,
          unit: ing.unit ?? result.unit ?? null,
        } as ProductItem;
      }),
    );

    // Save product
    const productId = uuidv4();
    const product: Product = {
      id: productId,
      name: body.product_name,
      category: body.category,
      items: normalized,
    };
    saveProduct(product);

    // Run assessments per country
    const assessmentIds: string[] = [];
    const product_form = body.product_form ?? 'any';
    for (const country of body.countries) {
      const findings = normalized.map(item => {
        const finding = assessIngredient(item, country, body.category, product_form);
        finding.substitution = computeSubstitution(item, finding, country, body.category, product_form);
        return finding;
      });
      const overall = computeOverall(findings);
      const assessment: Assessment = {
        id: uuidv4(),
        product_id: productId,
        country,
        overall,
        findings,
        created_at: new Date().toISOString(),
      };
      saveAssessment(assessment);
      assessmentIds.push(assessment.id);
    }

    // Return a composite ID: product_id (used to fetch all country assessments)
    return NextResponse.json({ assessment_id: productId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[assess]', msg, err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
