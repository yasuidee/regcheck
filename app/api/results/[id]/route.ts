import { NextRequest, NextResponse } from 'next/server';
import { getProduct, getAllAssessmentsByProductId } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { id } = params;
    const product = getProduct(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const assessments = getAllAssessmentsByProductId(id);
    if (assessments.length === 0) {
      return NextResponse.json({ error: 'Assessments not found' }, { status: 404 });
    }

    return NextResponse.json({
      product_name: product.name,
      category: product.category,
      assessments,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
