import { NextResponse } from 'next/server';
import { destroyAdminSession } from '@/lib/auth';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  await destroyAdminSession(response);
  return response;
}
