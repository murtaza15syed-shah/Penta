import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isSafeUrl } from '@/lib/security';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/x-icon',
]);

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const q = req.nextUrl.searchParams.get('q')?.trim().toLowerCase() || '';
  const { data, error } = await getSupabaseAdmin()
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = (data ?? []).filter((item) => {
    if (!q) return true;
    return (
      String(item.title || '').toLowerCase().includes(q) ||
      String(item.alt_text || '').toLowerCase().includes(q) ||
      String(item.file_name || '').toLowerCase().includes(q)
    );
  });

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const contentType = req.headers.get('content-type') || '';
  const db = getSupabaseAdmin();

  // Option A: Register external image URL cleanly
  if (contentType.includes('application/json')) {
    const body = (await req.json()) as { url?: string; title?: string; alt_text?: string };
    const url = String(body.url || '').trim();
    if (!url || !isSafeUrl(url)) {
      return NextResponse.json({ error: 'Please provide a valid image URL.' }, { status: 400 });
    }
    const { data, error } = await db
      .from('media_assets')
      .insert({
        url,
        media_type: 'image',
        title: String(body.title || 'External Image').slice(0, 160),
        alt_text: String(body.alt_text || '').slice(0, 240),
        storage_path: '',
        file_name: url.split('/').pop()?.split('?')[0]?.slice(0, 140) || 'image',
      })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data }, { status: 201 });
  }

  // Option B: Multipart upload to Supabase Storage `media` bucket
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Could not read uploaded file.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: 'Please select an image file to upload.' }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: 'Unsupported file type. Please upload JPG, PNG, WebP, GIF, SVG or ICO images.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: 'Image is too large. Maximum allowed size is 5 MB.' },
      { status: 400 }
    );
  }

  const originalName = (file as File).name || 'upload.jpg';
  const cleanName = originalName.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  const storagePath = `uploads/${Date.now()}-${cleanName}`;
  const title = String(formData.get('title') || originalName.replace(/\.[^.]+$/, '')).trim().slice(0, 160);
  const altText = String(formData.get('alt_text') || title).trim().slice(0, 240);

  const buffer = Buffer.from(await file.arrayBuffer());

  // Ensure bucket exists if not already created
  await db.storage.createBucket('media', {
    public: true,
    fileSizeLimit: MAX_FILE_BYTES,
    allowedMimeTypes: Array.from(ALLOWED_MIME_TYPES),
  }).catch(() => {});

  const { error: uploadError } = await db.storage
    .from('media')
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Upload failed: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const { data: pubUrl } = db.storage.from('media').getPublicUrl(storagePath);

  const { data: saved, error: dbError } = await db
    .from('media_assets')
    .insert({
      url: pubUrl.publicUrl,
      media_type: 'image',
      title,
      alt_text: altText,
      storage_path: storagePath,
      file_name: cleanName,
      mime_type: file.type,
      file_size: file.size,
    })
    .select('*')
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ item: saved }, { status: 201 });
}
