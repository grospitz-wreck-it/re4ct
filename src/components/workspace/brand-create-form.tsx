'use client';
import {useState} from 'react';
import {createBrand} from '@/app/[locale]/workspace/actions';
import {ArrowRight, Plus, X} from '@phosphor-icons/react';
import {Button} from '@/components/ui/button';

export function BrandCreateForm() {
  const [open, setOpen] = useState(false);
  return <>
    <Button onClick={()=>setOpen(true)} className="h-11"><Plus size={17} weight="bold"/> Marke hinzuf√ºgen</Button>
    {open && <div className="fixed inset-0 z-50 grid place-items-center bg-[#171717]/45 p-4 backdrop-blur-sm" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><section role="dialog" aria-modal="true" aria-labelledby="brand-dialog-title" className="w-full max-w-[480px] rounded-[26px] border border-black/10 bg-[#fffefa] p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between"><div><p className="text-[10px] font-black tracking-[.18em] text-[#e9167b]">BRAND SETUP</p><h2 id="brand-dialog-title" className="mt-2 text-3xl font-black tracking-[-.06em]">Neue Marke.</h2><p className="mt-2 text-sm text-black/45">Wir starten mit dem Kern. Den Rest kannst du sp√§ter erg√§nzen.</p></div><button onClick={()=>setOpen(false)} aria-label="Dialog schlie√üen" className="grid size-9 place-items-center rounded-full bg-black/[.05] text-black/55 hover:bg-black/10"><X size={17}/></button></div><form action={createBrand} className="mt-7 space-y-4"><label className="block"><span className="mb-2 block text-xs font-bold">Markenname *</span><∂ªßq´^