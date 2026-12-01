import { NextResponse } from 'next/server';
import { listImages } from '../../../lib/repository';

export const runtime = 'nodejs';

function integerParam(value: string | null, fallback: number): number {
  if (value === null || value === '') return fallback;
  if (!/^\d+$/.test(value)) throw new Error('must be an integer');
  return Number(value);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    const query = url.searchParams.get('q') ?? '';
    const page = integerParam(url.searchParams.get('page'), 1);
    const limit = integerParam(url.searchParams.get('limit'), 8);
    if (query.length > 100 || !Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 24) {
      return NextResponse.json({ error: 'Параметры: q до 100 символов, page 1–10000, limit 1–24.' }, { status: 400 });
    }
    return NextResponse.json(await listImages({ query, page, limit }), { headers: { 'Cache-Control': 'private, max-age=0, must-revalidate' } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Ошибка загрузки каталога.';
    if (message === 'must be an integer') return NextResponse.json({ error: 'page и limit должны быть целыми числами.' }, { status: 400 });
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
