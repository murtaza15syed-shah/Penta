import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const dbConfigured = isAdminDbConfigured();
  if (!dbConfigured) {
    return NextResponse.json({
      dbConfigured: false,
      tablesReady: false,
      hasAdmin: false,
      authenticated: false,
      admin: null,
      requiresSetupCode: Boolean(process.env.ADMIN_SETUP_CODE),
    });
  }

  const db = getSupabaseAdmin();
  // Do NOT use `head: true` — PostgREST HEAD requests omit error bodies on 404
  const { count, error, status } = await db
    .from('admin_users')
    .select('id', { count: 'exact' })
    .limit(1);

  if (error || status === 404) {
    const msg = (error?.message || '').toLowerCase();
    const missingTable =
      status === 404 ||
      error?.code === 'PGRST205' ||
      msg.includes('schema cache') ||
      msg.includes('does not exist');

    if (missingTable) {
      const supabaseUrl =
        process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
      const refMatch = supabaseUrl.match(/https:\/\/([a-z0-9-]+)\.supabase\.co/i);
      const projectRef = refMatch?.[1] || '';

      return NextResponse.json({
        dbConfigured: true,
        tablesReady: false,
        hasAdmin: false,
        authenticated: false,
        admin: null,
        projectRef,
        requiresSetupCode: Boolean(process.env.ADMIN_SETUP_CODE),
      });
    }
  }

  const adminExists = (count ?? 0) > 0;
  const admin = adminExists ? await getCurrentAdmin() : null;

  return NextResponse.json({
    dbConfigured: true,
    tablesReady: true,
    hasAdmin: adminExists,
    authenticated: Boolean(admin),
    admin,
    requiresSetupCode: Boolean(process.env.ADMIN_SETUP_CODE),
  });
}
