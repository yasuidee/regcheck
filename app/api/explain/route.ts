import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

interface ExplainBody {
  ingredient_name: string;
  name_en: string | null;
  country: string;
  category: string;
  status: string;
  condition_note: string | null;
  source_name: string | null;
  reason: string;
  amount: number | null;
  unit: string | null;
}

const COUNTRY_LABEL: Record<string, string> = {
  US: 'アメリカ(FDA)',
  TW: '台湾(TFDA)',
  EU: 'EU',
};

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not set' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const body = await req.json() as ExplainBody;
  const country = COUNTRY_LABEL[body.country] ?? body.country;
  const amountStr = body.amount != null && body.unit ? `（配合量: ${body.amount}${body.unit}）` : '';

  const systemPrompt = `あなたは食品輸出の規制対応を支援する実務アドバイザーです。
規制データベースの照合結果をもとに、担当者が次に何をすべきか実務的な日本語で説明します。

重要ルール：
- 成分の「可否（合否）」の判断は一切変えない。DBの照合結果が唯一の判定
- あなたの役割は「条件の意味」と「確認すべき具体的アクション」の説明のみ
- 200字以内、箇条書き2〜4点で簡潔にまとめる
- 推測や憶測での規制情報の追加は禁止`;

  const userPrompt = `【DB照合結果】
成分: ${body.ingredient_name}${body.name_en ? ` (${body.name_en})` : ''}${amountStr}
対象国: ${country}
DB判定: 要確認（条件付き）
条件・備考: ${body.condition_note ?? body.reason}
出典規制: ${body.source_name ?? '不明'}

この「要確認」の条件について、担当者が取るべき具体的な確認ステップを箇条書きで説明してください。`;

  try {
    const client = new Anthropic();
    const stream = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 512,
      stream: true,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
