import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const source = request.nextUrl.searchParams.get('s') || 'qr';
  const userAgent = request.headers.get('user-agent') || '';
  const deviceType = /iPhone|iPad|iPod/i.test(userAgent) ? 'iOS' : /Android/i.test(userAgent) ? 'Android' : 'Desktop';

  const { data: tag, error } = await supabase
    .from('qr_tags')
    .select('id, target_url, status')
    .eq('short_code', code)
    .single();

  if (error || !tag) {
    return NextResponse.redirect(new URL('/?error=not_found', request.url), 302);
  }

  if (tag.status === 'unclaimed' || !tag.target_url) {
    return NextResponse.redirect(new URL(`/claim?code=${code}`, request.url), 302);
  }

  await supabase.from('scan_logs').insert({
    tag_id: tag.id,
    source,
    device_type: deviceType,
  });

  return NextResponse.redirect(tag.target_url, 302);
}
