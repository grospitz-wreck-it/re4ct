import {redirect} from 'next/navigation';
export default async function LegacyInvite({params}:{params:Promise<{token:string;locale:string}>}) {const {token,locale}=await params;redirect((locale==='en'?'/en':'')+'/workspace/invite/'+token);}
