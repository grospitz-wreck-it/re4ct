'use client';

import {useState} from 'react';
import {ArrowLeft, Check, FloppyDisk, ImageSquare, Palette, TextAa, Waveform} from '@phosphor-icons/react';
import Link from 'next/link';
import {saveBrandKit} from '@/app/[locale]/workspace/actions';
import {Button} from '@/components/ui/button';

type Brand = {
  id:string; name:string; website:string|null; industry:string|null; description:string|null; logo_url:string|null;
  primary_color:string; secondary_color:string; accent_color:string; background_color:string;
  heading_font:string; body_font:string; default_locale:string;
};
type Voice = {
  locale:string; tone:string|null; audience:string|null; personality:string[];
  preferred_terms:string[]; avoided_terms:string[]; sample_copy:string|null;
};
const fonts = ['Geist','Manrope','DM Sans','Space Grotesk','Playfair Display'];
const colorFields = [
  {name:'primary_color',label:'PrimÃ¤rfarbe'},
  {name:'secondary_color',label:'SekundÃ¤rfarbe'},
  {name:'accent_color',label:'Akzentfarbe'},
  {name:'background_color',label:'Hintergrund'}
] as const;
const fieldClass = 'mt-2 h-12 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10 disabled:opacity-60';
const labelClass = 'block text-xs font-bold text-black/70';
const textareaClass = 'mt-2 min-h-24 w-full resize-y rounded-xl border border-black/10 bg-white px-4 py-3 text-sm leading-6 outline-none transition ¶»§q«^