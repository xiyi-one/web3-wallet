import * as client from './messaging/client';

const WALLET_NAME_REGEX = /^Wallet (\d+)$/;

export async function nextWalletName(): Promise<string> {
  const wallets = await client.listWallets();
  let max = 0;
  for (const w of wallets) {
    const match = w.name.match(WALLET_NAME_REGEX);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > max) max = n;
    }
  }
  return `Wallet ${String(max + 1).padStart(2, '0')}`;
}

export function watchWalletName(address: string): string {
  if (address.length <= 6) return address;
  return `${address.slice(0, 3)}...${address.slice(-3)}`;
}
