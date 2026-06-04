import { NextRequest, NextResponse } from 'next/server';
import { normalizeIngredient } from '@/lib/normalize';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { text: string };
    if (!body.text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }
    const result = await normalizeIngredient(body.text);
    return NextResponse.json({ ingredients: [result] });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
