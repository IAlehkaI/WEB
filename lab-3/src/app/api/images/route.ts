import { NextResponse } from 'next/server';
import { listImages } from '../../../lib/repository';
import { catalogQuerySchema } from '../../../lib/schemas';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const result = catalogQuerySchema.safeParse({ q: params.get('q') ?? undefined, page: params.get('page') ?? undefined, limit: params.get('limit') ?? undefined });
  if (!result.success) return NextResponse.json({ error: 'Параметры: q до 100 символов, page 1–10000, limit 1–24.' }, { status: 400 });
  try {
    const { q, page, limit } = result.data;
    return NextResponse.json(await listImages({ query: q, page, limit }), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Catalog request failed:', error);
    return NextResponse.json({ error: 'Не удалось загрузить каталог. Проверьте соединение и повторите запрос.' }, { status: 502 });
  }
}
