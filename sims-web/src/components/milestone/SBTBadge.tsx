import { ShieldCheck, Clock, ShieldOff } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { SbtTransaction } from '@/types';

export type SBTBadgeState = 'minted' | 'pending' | 'revoked';

export function getSBTState(
  sbt: SbtTransaction | undefined,
  isRevoked = false,
): SBTBadgeState {
  if (!sbt) return 'pending';
  if (isRevoked) return 'revoked';
  return 'minted';
}

export function SBTBadge({
  state,
  size = 'md',
}: {
  state: SBTBadgeState;
  size?: 'sm' | 'md';
}) {
  if (state === 'minted') {
    return (
      <Badge variant="success" size={size}>
        <ShieldCheck size={size === 'sm' ? 10 : 12} />
        Verified On-Chain
      </Badge>
    );
  }
  if (state === 'revoked') {
    return (
      <Badge variant="danger" size={size}>
        <ShieldOff size={size === 'sm' ? 10 : 12} />
        Revoked
      </Badge>
    );
  }
  return (
    <Badge variant="neutral" size={size}>
      <Clock size={size === 'sm' ? 10 : 12} />
      Pending
    </Badge>
  );
}
