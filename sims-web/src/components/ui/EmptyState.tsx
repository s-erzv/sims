import React from 'react';
import { cn } from '@/lib/cn';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('p-12 text-center', className)}>
      <div className="w-16 h-16 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-neutral-300">
        <Icon size={32} />
      </div>
      <h3 className="text-lg font-bold text-neutral-900">{title}</h3>
      {description && (
        <p className="text-neutral-500 max-w-sm mx-auto mt-1.5 text-sm">{description}</p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
