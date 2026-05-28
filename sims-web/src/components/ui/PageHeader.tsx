import React from 'react';

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          {title}
        </h1>
        {description && (
          <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}
