import { NextResponse } from 'next/server';
import { getProductSummaries } from '@/lib/db';

export async function GET() {
  try {
    const summaries = getProductSummaries();
    return NextResponse.json({ summaries });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
