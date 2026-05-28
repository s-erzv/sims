'use client';

import { useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { useState } from 'react';
import {
  SUI_PACKAGE_ID,
  SUI_MILESTONE_REGISTRY_ID,
  SUI_CLOCK_ID,
  SUI_MODULE,
} from '@/lib/sui';

export function useMintMilestone() {
  const suiClient = useSuiClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mintMilestone = async (
    adminCapId: string,
    studentAddress: string,
    studentId: string,
    milestoneType: number,
    ipfsCid: string,
  ) => {
    setIsPending(true);
    setError(null);

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${SUI_PACKAGE_ID}::${SUI_MODULE}::mint_milestone`,
        arguments: [
          tx.object(adminCapId),
          tx.object(SUI_MILESTONE_REGISTRY_ID),
          tx.object(SUI_CLOCK_ID),
          tx.pure.address(studentAddress),
          tx.pure.string(studentId),
          tx.pure.u8(milestoneType),
          tx.pure.string(ipfsCid),
        ],
      });

      const result = await signAndExecute({ transaction: tx });

      const confirmed = await suiClient.waitForTransaction({
        digest: result.digest,
        options: { showEffects: true, showEvents: true, showObjectChanges: true },
      });

      return confirmed;
    } catch (e) {
      setError(e as Error);
      throw e;
    } finally {
      setIsPending(false);
    }
  };

  return { mintMilestone, isPending, error };
}
