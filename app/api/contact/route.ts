import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIp } from '@/lib/security';
import { contactEnquirySchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await checkRateLimit(`contact:${ip}`, {
    maxAttempts: 6,
    windowSeconds: 600,
    blockSeconds: 600,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many enquiries submitted recently. Please try again in a few minutes or message us on WhatsApp.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the form fields.' },
      { status: 400 }
    );
  }

  if (!isAdminDbConfigured()) {
    return NextResponse.json(
      {
        error:
          'Enquiry storage is not configured yet. Please contact PENTA via WhatsApp or ask the administrator to configure Supabase credentials.',
      },
      { status: 503 }
    );
  }

  const { data, error } = await getSupabaseAdmin()
    .from('contact_enquiries')
    .insert({
      ...parsed.data,
      status: 'new',
    })
    .select('id, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      { error: 'We could not save your enquiry right now. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
