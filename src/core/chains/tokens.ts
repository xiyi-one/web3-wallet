import { CHAIN_IDS, CHAIN_CONFIGS, type ChainId } from './types';

export interface TokenInfo {
  symbol: string;
  name: string;
  decimals: number;
  address?: string;
  chainId: ChainId;
  isNative: boolean;
}

const USDT_ADDRESSES: Partial<Record<ChainId, string>> = {
  [CHAIN_IDS.ETHEREUM]: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  [CHAIN_IDS.BNB]: '0x55d398326f99059fF775485246999027B3197955',
  [CHAIN_IDS.POLYGON]: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
  [CHAIN_IDS.ARBITRUM]: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
  [CHAIN_IDS.OPTIMISM]: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58',
  [CHAIN_IDS.BASE]: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
  [CHAIN_IDS.AVALANCHE]: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7',
  [CHAIN_IDS.FANTOM]: '0x049d68029688eAbF473097a2fC38ef61633A3C7A',
  [CHAIN_IDS.ZKSYNC]: '0x493257fD37EDB34451f62EDf8D2a0C418852bA4C',
  [CHAIN_IDS.LINEA]: '0xA219439258ca9da29E9Cc4cE5596924745e12B93',
  // TRON USDT (TRC20)
  [CHAIN_IDS.TRON]: 'TXLAQ63Xg1NAzckPwKHvzw7CSEmLMEqcdj',
};

const USDC_ADDRESSES: Partial<Record<ChainId, string>> = {
  [CHAIN_IDS.ETHEREUM]: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  [CHAIN_IDS.BNB]: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
  [CHAIN_IDS.POLYGON]: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
  [CHAIN_IDS.ARBITRUM]: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
  [CHAIN_IDS.OPTIMISM]: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
  [CHAIN_IDS.BASE]: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  [CHAIN_IDS.AVALANCHE]: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E',
  [CHAIN_IDS.FANTOM]: '0x04068DA6C83AFCFA0e13ba15A6696662335D5B75',
  [CHAIN_IDS.ZKSYNC]: '0x1d17CBcF0D6D143135aE902365D2E5e2A16538D4',
  [CHAIN_IDS.LINEA]: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff',
  // TRON USDC (TRC20)
  [CHAIN_IDS.TRON]: 'TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8',
};

export function getTokensForChain(chainId: ChainId): TokenInfo[] {
  const config = CHAIN_CONFIGS[chainId];
  if (!config) return [];

  const tokens: TokenInfo[] = [
    {
      symbol: config.symbol,
      name: config.name,
      decimals: config.decimals,
      chainId,
      isNative: true,
    },
  ];

  const usdcAddr = USDC_ADDRESSES[chainId];
  if (usdcAddr) {
    tokens.push({
      symbol: 'USDC',
      name: 'USDC',
      decimals: chainId === CHAIN_IDS.BNB ? 18 : 6,
      address: usdcAddr,
      chainId,
      isNative: false,
    });
  }

  const usdtAddr = USDT_ADDRESSES[chainId];
  if (usdtAddr) {
    tokens.push({
      symbol: 'USDT',
      name: 'USDT',
      decimals: chainId === CHAIN_IDS.BNB ? 18 : 6,
      address: usdtAddr,
      chainId,
      isNative: false,
    });
  }

  return tokens;
}

export function getChainsForToken(symbol: string): ChainId[] {
  return Object.keys(CHAIN_CONFIGS).filter((id) =>
    getTokensForChain(id as ChainId).some((t) => t.symbol === symbol),
  ) as ChainId[];
}

export function getAllTokens(): TokenInfo[] {
  return Object.keys(CHAIN_CONFIGS).flatMap((id) =>
    getTokensForChain(id as ChainId),
  );
}
