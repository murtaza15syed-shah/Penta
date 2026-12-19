import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  // Only serve the setup SQL helper while the database tables are not yet initialized
  // Do NOT use `head: true` so 404 missing-table errors are reliably detected
  const { error, status } = await getSupabaseAdmin()
    .from('admin_users')
    .select('id')
    .limit(1);

  if (!error && status !== 404) {
    return NextResponse.json(
      { error: 'Database tables are already initialized.' },
      { status: 403 }
    );
  }

  const migrationsDir = path.join(process.cwd(), 'supabase', 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    return NextResponse.json({ error: 'Migration files not found.' }, { status: 404 });
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const combined =
    files
      .map(
        (file) =>
          `-- ============================================================\n-- Migration: ${file}\n-- ============================================================\n\n${fs.readFileSync(path.join(migrationsDir, file), 'utf8')}`
      )
      .join('\n\n') +
    `\n\n-- Reload PostgREST schema cache immediately\nNOTIFY pgrst, 'reload schema';\n`;

  return NextResponse.json({ files, sql: combined });
}
