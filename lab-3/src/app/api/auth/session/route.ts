import { getCurrentUser } from '../../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Read-only: login/logout are Origin-checked Server Actions, never GET mutations.
export async function GET() {
  const user = await getCurrentUser();
  return Response.json({ user }, { headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } });
}
