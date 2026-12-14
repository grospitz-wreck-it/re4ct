'use client';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as React from 'react';

export function TooltipProvider({children}: {children: React.ReactNode}) {
  return <TooltipPrimitive.Provider delayDuration={350}>{children}</TooltipPrimitive.Provider>;
}
export function Tooltip({children, content}: {children: React.ReactNode; content: string}) {
  return <TooltipPrimitive.Root><TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger><TooltipPrimitive.Portal><TooltipPrimitive.Content sideOffset={8} className="z-50 rounded-lg bg-[#171717] px-3 py-2 text-xs font-medium text-white shadow-xl animate-in fade-in-0 zoom-in-95">{content}<TooltipPrimitive.Arrow className="fill-[#171717]" /></TooltipPrimitive.Content></TooltipPrimitive.Portal></TooltipPrimitive.Root>;
}
