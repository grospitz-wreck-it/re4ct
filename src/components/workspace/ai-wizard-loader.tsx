'use client';

import {useState} from 'react';
import dynamic from 'next/dynamic';
import {MagicWand,Sparkle} from '@phosphor-icons/react';

const AiWizard=dynamic(
  ()=>import('@/components/workspace/ai-wizard').then(module=>module.AiWizard),
  {ssr:false}
);

export function AiWizardLoader({canImportWiki=false}:{canImportWiki?:boolean}){
  const [loaded,setLoaded]=useState(false);
  if(loaded)return <AiWizard canImportWiki={canImportWiki} initialOpen showLauncher={false}/>;

  return <button type="button" onClick={()=>setLoaded(true)} aria-label="re4ct Wizard öffnen" title="re4ct Wizard öffnen"
    className="fixed bottom-[calc(22px+env(safe-area-inset-bottom))] right-0 z-[60] inline-flex h-[70px] w-[150px] items-center justify-start gap-2.5 overflow-hidden rounded-l-[22px] border border-r-0 border-white/60 bg-[#171717] py-2.5 pl-2.5 pr-3 text-sm font-black text-white shadow-[0_12px_35px_rgba(20,16,10,.24)] transition-colors hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]">
    <span className="relative grid size-[45px] shrink-0 place-items-center rounded-[14px] bg-[#ffe500] text-[#171717]">
      <MagicWand size={26} weight="fill"/>
      <Sparkle size={15} weight="fill" className="absolute -right-1.5 -top-1.5 text-[#ff2e93]"/>
    </span>
    <span className="whitespace-nowrap">Wizard</span>
  </button>;
}
