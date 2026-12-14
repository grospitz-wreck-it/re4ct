import * as React from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva, type VariantProps} from 'class-variance-authority';
import {cn} from '@/lib/utils';

const buttonVariants = cva('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[.98]', {
  variants: {
    variant: {
      primary: 'bg-[#ff2e93] text-white shadow-[0_8px_24px_rgba(255,46,147,.22)] hover:bg-[#ed167e] hover:shadow-[0_12px_30px_rgba(255,46,147,.3)]',
      dark: 'bg-[#171717] text-white hover:bg-black',
      yellow: 'bg-[#ffe500] text-[#171717] hover:bg-[#f4dc00]',
      outline: 'border border-black/10 bg-white/70 text-[#171717] hover:border-black/25 hover:bg-white',
      ghost: 'text-[#555] hover:bg-black/[.05] hover:text-black'
    },
    size: {sm: 'h-9 px-4', md: 'h-11 px-5', lg: 'h-14 px-7 text-[15px]', icon: 'size-10 p-0'}
  },
  defaultVariants: {variant: 'primary', size: 'md'}
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {asChild?: boolean}
export function Button({className, variant, size, asChild = false, ...props}: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({variant, size, className}))} {...props} />;
}
