import React from 'react';
import { Check, Lock, Circle, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { SBTBadge, type SBTBadgeState } from './SBTBadge';
import { cn } from '@/lib/cn';
import { suiExplorerObjectUrl } from '@/lib/sui';
import { milestoneNames } from '@/lib/format';

export type MilestoneStatus = 'completed' | 'in_progress' | 'locked';

export type MilestoneCardData = {
  type: number;
  status: MilestoneStatus;
  sbtState: SBTBadgeState;
  tokenId?: string;
  href?: string;
};

const statusIcon = {
  completed: Check,
  in_progress: Circle,
  locked: Lock,
};

const statusRing = {
  completed: 'bg-emerald-500 text-white',
  in_progress: 'bg-indigo-600 text-white animate-pulse',
  locked: 'bg-neutral-100 text-neutral-400',
};

export function MilestoneCard({ milestone }: { milestone: MilestoneCardData }) {
  const Icon = statusIcon[milestone.status];
  const label = milestoneNames[milestone.type] ?? `Milestone ${milestone.type + 1}`;

  return (
    <div
      className={cn(
        'bg-white border border-neutral-100 rounded-3xl p-6 shadow-sm transition-all',
        milestone.status === 'in_progress' && 'border-indigo-200 shadow-md',
        milestone.status === 'locked' && 'opacity-60',
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'w-10 h-10 rounded-2xl flex items-center justify-center shrink-0',
            statusRing[milestone.status],
          )}
        >
          <Icon size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Tahap {milestone.type + 1}
          </p>
          <h3 className="text-base font-bold text-neutral-900 leading-snug">{label}</h3>
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <SBTBadge state={milestone.sbtState} size="sm" />
            {milestone.tokenId && (
              <Link
                href={suiExplorerObjectUrl(milestone.tokenId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-neutral-500 hover:text-indigo-600 transition-colors"
              >
                <ExternalLink size={10} /> Explorer
              </Link>
            )}
          </div>
        </div>
      </div>
      {milestone.href && milestone.status === 'in_progress' && (
        <Link
          href={milestone.href}
          className="mt-4 inline-flex text-xs font-bold text-indigo-600 hover:text-indigo-700"
        >
          Lanjutkan tahap ini →
        </Link>
      )}
    </div>
  );
}
