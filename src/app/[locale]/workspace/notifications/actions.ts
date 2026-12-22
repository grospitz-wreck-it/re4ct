'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';

export async function markNotificationRead(formData:FormData){
 const id=String(formData.get('id')||'');
 if(!id)redirect('/workspace/notifications');
 const supabase=await createClient();if(!supabase)redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {error}=await supabase.from('platform_notifications').update({read_at:new Date().toISOString()}).eq('id',id).is('read_at',null);
 if(error)throw new Error('Meldung konnte nicht als gelesen markiert werden.');
 revalidatePath('/workspace/notifications');
}
