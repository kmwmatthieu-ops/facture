import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(
        clsx(
          'rounded-xl border border-stone-200/80 bg-[#FCFAF7] dark:border-slate-800 dark:bg-[#181D24] text-stone-900 dark:text-slate-100 p-4 sm:p-6 shadow-sm transition-colors',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={twMerge(clsx('mb-4 space-y-1', className))} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={twMerge(
        clsx('text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100 tracking-tight', className)
      )}
      {...props}
    >
      {children}
    </h3>
  );
}
