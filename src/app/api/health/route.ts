import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      service: 'smallinvasion-app',
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
