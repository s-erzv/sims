import React from 'react';
import { MilestoneCard, type MilestoneCardData } from './MilestoneCard';
import { cn } from '@/lib/cn';

export function AcademicJourney({ milestones }: { milestones: MilestoneCardData[] }) {
  const completedCount = milestones.filter((m) => m.status === 'completed').length;
  const total = milestones.length;
  const progressPct = Math.round((completedCount / total) * 100);

  return (
    <div className="space-y-6">
      <div className="bg-neutral-900 text-white rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              Academic Journey
            </p>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
              {completedCount} dari {total} tahap selesai
            </h2>
          </div>
          <div className="text-right">
            <p className="text-4xl md:text-5xl font-black tracking-tighter">{progressPct}%</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mt-1">
              Progress
            </p>
          </div>
        </div>
        <div className="mt-6 h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="mt-6 flex items-center gap-1 overflow-x-auto pb-1">
          {milestones.map((m, i) => (
            <React.Fragment key={m.type}>
              <div
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
                  m.status === 'completed' && 'bg-emerald-500 text-white',
                  m.status === 'in_progress' && 'bg-indigo-500 text-white',
                  m.status === 'locked' && 'bg-neutral-800 text-neutral-500',
                )}
              >
                {i + 1}
              </div>
              {i < milestones.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-px min-w-[16px]',
                    m.status === 'completed' ? 'bg-emerald-500' : 'bg-neutral-800',
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {milestones.map((m) => (
          <MilestoneCard key={m.type} milestone={m} />
        ))}
      </div>
    </div>
  );
}
