import React from 'react';
import { cn } from '@/lib/cn';

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
};

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  className,
  padding = 'md',
  hover = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'bg-white border border-neutral-100 rounded-3xl shadow-sm',
        hover && 'hover:border-neutral-200 hover:shadow-md transition-all',
        paddingMap[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="px-6 md:px-8 py-5 border-b border-neutral-50 flex items-center justify-between gap-4">
      <div>
        <h3 className="font-bold text-neutral-900">{title}</h3>
        {description && (
          <p className="text-xs text-neutral-400 mt-0.5 font-medium">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
