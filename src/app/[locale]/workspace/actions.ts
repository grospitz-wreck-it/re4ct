'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {cookies} from 'next/headers';

export async function createWorkspace(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  if (name.length < 2 || name.length > 80) redirect('/workspace?error=workspace_name');
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {error} = await supabase.rpc('create_workspace_with_owner', {p_name: name});
  if (error) redirect('/workspace?error=workspace_create');
  revalidatePath('/workspace');
  redirect('/workspace');
}

export async function createBrand(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  const website = String(formData.get('website') ?? '').trim() || null;
  const industry = String(formData.get('industry') ?? '').trim() || null;
  if (name.length < 1 || name.length > 100) redirect('/workspace?error=brand_name');
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data: membership} = await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id', user.id).limit(1).maybeSingle();
  if (!membership || !['owner','admin'].includes(membership.role)) redirect('/workspace');
  const {data: brand, error} = await supabase.from('brands').insert({workspace_id: membership.workspace_id, name, website, industry, created_by: user.id}).select('id').single();
  if (error || !brand) redirect('/workspace?error=brand_create');
  const {error: voiceError} = await supabase.from('brand_voice_profiles').insert({brand_id: brand.id, locale: 'de-DE'});
  if (voiceError) redirect('/workspace?error=brand_voice');
  revalidatePath('/workspace');
  redirect('/workspace');
}

function splitTerms(value: FormDataEntryValue | null) {
  return String(value ?? '').split(/[\n,;]/).map((term) => term.trim()).filter(Boolean).slice(0, 30);
}

export async function saveBrandKit(formData: FormData) {
  const brandId = String(formData.get('brand_id') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const website = String(formData.get('website') ?? '').trim();
  const logoUrl = String(formData.get('logo_url') ?? '').trim();
  const colors = ['primary_color', 'secondary_color', 'accent_color', 'background_color'] as const;
  const colorValues = Object.fromEntries(colors.map((key) => [key, String(formData.get(key) ?? '')])) as Record<(typeof colors)[number], string>;
  const hex = /^#[0-9a-fA-F]{6}$/;
  if (!brandId || name.length < 1 || name.length > 100 || colors.some((key) => !hex.test(colorValues[key]))) {
    redirect('/workspace/brands/' + brandId + '?error=brand_validation');
  }
  if (website) {
    try { if (!['http:', 'https:'].includes(new URL(website).protocol)) throw new Error('Invalid URL'); }
    catch { redirect('/workspace/brands/' + brandId + '?error=brand_url'); }
  }
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data: brandAccess} = await supabase.from('brands').select('workspace_id').eq('id', brandId).maybeSingle();
  if (!brandAccess) redirect('/workspace');
  const isStoredLogoPath = logoUrl.startsWith(brandAccess.workspace_id + '/' + brandId + '/') && !logoUrl.includes('..') && !logoUrl.includes('?');
  if (logoUrl && !isStoredLogoPath) {
    try { if (!['http:', 'https:'].includes(new URL(logoUrl).protocol)) throw new Error('Invalid URL'); }
    catch { redirect('/workspace/brands/' + brandId + '?error=brand_url'); }
  }
  const {data: membership} = await supabase.from('workspace_memberships').select('role').eq('workspace_id', brandAccess.workspace_id).eq('user_id', user.id).maybeSingle();
  if (!membership || !['owner','admin'].includes(membership.role)) redirect('/workspace');
  const {error} = await supabase.rpc('save_brand_kit', {
    p_brand_id: brandId, p_name: name, p_website: website || null,
    p_industry: String(formData.get('industry') ?? '').trim() || null,
    p_description: String(formData.get('description') ?? '').trim() || null,
    p_logo_url: logoUrl || null,
    p_primary_color: colorValues.primary_color, p_secondary_color: colorValues.secondary_color,
    p_accent_color: colorValues.accent_color, p_background_color: colorValues.background_color,
    p_heading_font: String(formData.get('heading_font') ?? 'Geist'),
    p_body_font: String(formData.get('body_font') ?? 'Geist'),
    p_locale: String(formData.get('locale') ?? 'de-DE'),
    p_tone: String(formData.get('tone') ?? '').trim() || null,
    p_audience: String(formData.get('audience') ?? '').trim() || null,
    p_personality: splitTerms(formData.get('personality')),
    p_preferred_terms: splitTerms(formData.get('preferred_terms')),
    p_avoided_terms: splitTerms(formData.get('avoided_terms')),
    p_sample_copy: String(formData.get('sample_copy') ?? '').trim() || null
  });
  if (error) redirect('/workspace/brands/' + brandId + '?error=brand_save');
  revalidatePath('/workspace');
  revalidatePath('/workspace/brands/' + brandId);
  redirect('/workspace/brands/' + brandId + '?saved=1');
}

export async function setActiveWorkspace(formData:FormData){const id=String(formData.get('workspace_id')||'');const s=await createClient();if(!s)redirect('/login?error=supabase_config');const {data:{user}}=await s.auth.getUser();if(!user)redirect('/login');const {data:m,error}=await s.from('workspace_memberships').select('workspace_id').eq('workspace_id',id).eq('user_id',user.id).maybeSingle();if(error||!m)redirect('/workspace?error=workspace_access');const c=await cookies();c.set('re4ct_active_workspace',id,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:31536000});revalidatePath('/workspace','layout');redirect('/workspace');}
