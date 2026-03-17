/**
 * DefiLlama price API integration.
 * Docs: https://defillama.com/docs/api
 * Endpoint: GET https://coins.llama.fi/prices/current/{coins}
 * Coin format: "{chain}:{address}" or "coingecko:{id}"
 */

interface DefiLlamaCoin {
  price: number;
  symbol: string;
  timestamp: number;
  confidence: number;
}

interface DefiLlamaResponse {
  coins: Record<string, DefiLlamaCoin>;
}

interface PriceLookup {
  symbol: string;
  coinId: string;
}

const PRICE_LOOKUPS: PriceLookup[] = [
  { symbol: 'ETH', coinId: 'coingecko:ethereum' },
  { symbol: 'BNB', coinId: 'coingecko:binancecoin' },
  { symbol: 'POL', coinId: 'coingecko:matic-network' },
  { symbol: 'AVAX', coinId: 'coingecko:avalanche-2' },
  { symbol: 'FTM', coinId: 'coingecko:fantom' },
  { symbol: 'BTC', coinId: 'coingecko:bitcoin' },
  { symbol: 'SOL', coinId: 'coingecko:solana' },
  { symbol: 'TRX', coinId: 'coingecko:tron' },
];

export async function fetchAllTokenPrices(): Promise<Record<string, number>> {
  const prices: Record<string, number> = {
    USDT: 1,
    USDC: 1,
  };

  const coinIds = PRICE_LOOKUPS.map((l) => l.coinId).join(',');
  const url = `https://coins.llama.fi/prices/current/${coinIds}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return prices;

    const data: DefiLlamaResponse = await res.json();

    for (const lookup of PRICE_LOOKUPS) {
      const coin = data.coins[lookup.coinId];
      if (coin?.price != null) {
        prices[lookup.symbol] = coin.price;
      }
    }
  } catch {
    // ignore network errors
  }

  return prices;
}
