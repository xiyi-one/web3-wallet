import { CHAIN_IDS, type ChainId } from '@/core/chains/types';

const DEXSCREENER_CHAIN_MAP: Partial<Record<ChainId, string>> = {
  [CHAIN_IDS.ETHEREUM]: 'ethereum',
  [CHAIN_IDS.BNB]: 'bsc',
  [CHAIN_IDS.POLYGON]: 'polygon',
  [CHAIN_IDS.ARBITRUM]: 'arbitrum',
  [CHAIN_IDS.OPTIMISM]: 'optimism',
  [CHAIN_IDS.BASE]: 'base',
  [CHAIN_IDS.AVALANCHE]: 'avalanche',
  [CHAIN_IDS.FANTOM]: 'fantom',
  [CHAIN_IDS.ZKSYNC]: 'zksync',
  [CHAIN_IDS.LINEA]: 'linea',
  [CHAIN_IDS.SOLANA]: 'solana',
  [CHAIN_IDS.TRON]: 'tron',
};

interface PriceLookup {
  symbol: string;
  dexChain: string;
  address: string;
}

/**
 * For each unique native token, define where to look up its price on DexScreener.
 * Native tokens use their wrapped-token address; BTC uses WBTC on Ethereum.
 */
const PRICE_LOOKUPS: PriceLookup[] = [
  { symbol: 'ETH', dexChain: 'ethereum', address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' },
  { symbol: 'BNB', dexChain: 'bsc', address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c' },
  { symbol: 'POL', dexChain: 'polygon', address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270' },
  { symbol: 'AVAX', dexChain: 'avalanche', address: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7' },
  { symbol: 'FTM', dexChain: 'fantom', address: '0x21be370D5312f44cB42ce377BC9b8a0cEF1A4C83' },
  { symbol: 'BTC', dexChain: 'ethereum', address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599' },
  { symbol: 'SOL', dexChain: 'solana', address: 'So11111111111111111111111111111111111111112' },
  { symbol: 'TRX', dexChain: 'tron', address: 'TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR' },
];

interface DexScreenerPair {
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { address: string; name: string; symbol: string };
  priceNative: string | null;
  priceUsd: string | null;
  liquidity?: { usd: number };
}

async function fetchPairs(dexChain: string, addresses: string[]): Promise<DexScreenerPair[]> {
  const url = `https://api.dexscreener.com/tokens/v1/${dexChain}/${addresses.join(',')}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  return res.json();
}

/**
 * Fetch prices for all supported native tokens via DexScreener.
 * Returns a map of symbol -> price in USD (≈ USDT).
 * Stablecoins (USDT, USDC) are hardcoded to 1.
 */
export async function fetchAllTokenPrices(): Promise<Record<string, number>> {
  const prices: Record<string, number> = {
    USDT: 1,
    USDC: 1,
  };

  const byChain = new Map<string, PriceLookup[]>();
  for (const lookup of PRICE_LOOKUPS) {
    const group = byChain.get(lookup.dexChain) ?? [];
    group.push(lookup);
    byChain.set(lookup.dexChain, group);
  }

  const tasks = Array.from(byChain.entries()).map(async ([dexChain, lookups]) => {
    try {
      const addresses = lookups.map((l) => l.address);
      const pairs = await fetchPairs(dexChain, addresses);

      for (const lookup of lookups) {
        const normalAddr = lookup.address.toLowerCase();

        const basePair = pairs.find(
          (p) => p.baseToken.address.toLowerCase() === normalAddr && p.priceUsd != null,
        );
        if (basePair?.priceUsd) {
          prices[lookup.symbol] = parseFloat(basePair.priceUsd);
          continue;
        }

        const quotePair = pairs.find(
          (p) =>
            p.quoteToken.address.toLowerCase() === normalAddr &&
            p.priceUsd != null &&
            p.priceNative != null,
        );
        if (quotePair?.priceUsd && quotePair.priceNative) {
          const baseUsd = parseFloat(quotePair.priceUsd);
          const nativeRate = parseFloat(quotePair.priceNative);
          if (nativeRate > 0) {
            prices[lookup.symbol] = baseUsd / nativeRate;
          }
        }
      }
    } catch {
      // ignore per-chain failures
    }
  });

  await Promise.allSettled(tasks);
  return prices;
}

export function getDexScreenerChainId(chainId: ChainId): string | undefined {
  return DEXSCREENER_CHAIN_MAP[chainId];
}
