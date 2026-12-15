import {redirect} from 'next/navigation';

export default async function LegacyWorkspaceInviteRoute({
  params
}: {
  params: Promise<{token:string;locale:string}>;
}) {
  const {token,locale}=await params;
  const localePrefix=locale==='en'?'/en':'';
  redirect(localePrefix+'/workspace/invite/'+token);
}
