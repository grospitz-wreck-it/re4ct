import {redirect} from 'next/navigation';
import {getWorkspaceRequestContext} from '@/lib/workspaces/request-context';
import KonvaCanvasPrototype from '@/components/workspace/konva-canvas-prototype';
export default async function CanvasLabPage(){
 const {supabase,user,membership}=await getWorkspaceRequestContext();
 if(!supabase)redirect('/login?error=supabase_config');
 if(!user)redirect('/login');
 if(!membership)redirect('/workspace');
 return <KonvaCanvasPrototype/>;
}
