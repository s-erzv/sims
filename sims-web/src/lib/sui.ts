export const SUI_NETWORK = 'testnet';

export const SUI_PACKAGE_ID =
  '0x1e6857bdda24e47c8b9ec79178500365cf8f7c5af90f27961d0993b8ce7abdfc';

export const SUI_MILESTONE_REGISTRY_ID =
  '0x3567f0225400547ce965e2f6ec39e6ab46746d83bd86bdd193e9ff7e885012ff';

export const SUI_REVOKED_REGISTRY_ID =
  '0xb0315508b89e24c4b8b86d7c4879b3a9a20a33745c0a6b39b2a36dc8b04d2235';

export const SUI_CLOCK_ID = '0x6';

export const SUI_MODULE = 'sbt';

export const suiExplorerObjectUrl = (objectId: string) =>
  `https://suiexplorer.com/object/${objectId}?network=${SUI_NETWORK}`;

export const suiExplorerTxUrl = (digest: string) =>
  `https://suiexplorer.com/txblock/${digest}?network=${SUI_NETWORK}`;

export const suiscanObjectUrl = (objectId: string) =>
  `https://suiscan.xyz/${SUI_NETWORK}/object/${objectId}`;

export const suiscanTxUrl = (digest: string) =>
  `https://suiscan.xyz/${SUI_NETWORK}/tx/${digest}`;
