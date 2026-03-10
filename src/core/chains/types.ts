import type { WalletCore } from '@trustwallet/wallet-core';

export type CoinType = InstanceType<WalletCore['CoinType']>;

export interface ChainConfig {
  id: string;
  name: string;
  symbol: string;
  decimals: number;
  rpcUrl: string;
  explorerUrl: string;
  color: string;
  chainId?: number;
}

export const CHAIN_IDS = {
  ETHEREUM: 'ethereum',
  BNB: 'bnb',
  POLYGON: 'polygon',
  ARBITRUM: 'arbitrum',
  OPTIMISM: 'optimism',
  BASE: 'base',
  AVALANCHE: 'avalanche',
  FANTOM: 'fantom',
  ZKSYNC: 'zksync',
  LINEA: 'linea',
  BITCOIN: 'bitcoin',
  SOLANA: 'solana',
  TRON: 'tron',
} as const;

export type ChainId = (typeof CHAIN_IDS)[keyof typeof CHAIN_IDS];

export const CHAIN_CONFIGS: Record<ChainId, ChainConfig> = {
  [CHAIN_IDS.ETHEREUM]: {
    id: CHAIN_IDS.ETHEREUM,
    name: 'Ethereum',
    symbol: 'ETH',
    decimals: 18,
    chainId: 1,
    rpcUrl: 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io',
    color: '#627EEA',
  },
  [CHAIN_IDS.BNB]: {
    id: CHAIN_IDS.BNB,
    name: 'BNB Chain',
    symbol: 'BNB',
    decimals: 18,
    chainId: 56,
    rpcUrl: 'https://bsc-dataseed.binance.org',
    explorerUrl: 'https://bscscan.com',
    color: '#F0B90B',
  },
  [CHAIN_IDS.POLYGON]: {
    id: CHAIN_IDS.POLYGON,
    name: 'Polygon',
    symbol: 'POL',
    decimals: 18,
    chainId: 137,
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    color: '#8247E5',
  },
  [CHAIN_IDS.ARBITRUM]: {
    id: CHAIN_IDS.ARBITRUM,
    name: 'Arbitrum',
    symbol: 'ETH',
    decimals: 18,
    chainId: 42161,
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io',
    color: '#28A0F0',
  },
  [CHAIN_IDS.OPTIMISM]: {
    id: CHAIN_IDS.OPTIMISM,
    name: 'Optimism',
    symbol: 'ETH',
    decimals: 18,
    chainId: 10,
    rpcUrl: 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io',
    color: '#FF0420',
  },
  [CHAIN_IDS.BASE]: {
    id: CHAIN_IDS.BASE,
    name: 'Base',
    symbol: 'ETH',
    decimals: 18,
    chainId: 8453,
    rpcUrl: 'https://mainnet.base.org',
    explorerUrl: 'https://basescan.org',
    color: '#0052FF',
  },
  [CHAIN_IDS.AVALANCHE]: {
    id: CHAIN_IDS.AVALANCHE,
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
    chainId: 43114,
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    explorerUrl: 'https://snowtrace.io',
    color: '#E84142',
  },
  [CHAIN_IDS.FANTOM]: {
    id: CHAIN_IDS.FANTOM,
    name: 'Fantom',
    symbol: 'FTM',
    decimals: 18,
    chainId: 250,
    rpcUrl: 'https://rpc.ftm.tools',
    explorerUrl: 'https://ftmscan.com',
    color: '#1969FF',
  },
  [CHAIN_IDS.ZKSYNC]: {
    id: CHAIN_IDS.ZKSYNC,
    name: 'zkSync Era',
    symbol: 'ETH',
    decimals: 18,
    chainId: 324,
    rpcUrl: 'https://mainnet.era.zksync.io',
    explorerUrl: 'https://explorer.zksync.io',
    color: '#8C8DFC',
  },
  [CHAIN_IDS.LINEA]: {
    id: CHAIN_IDS.LINEA,
    name: 'Linea',
    symbol: 'ETH',
    decimals: 18,
    chainId: 59144,
    rpcUrl: 'https://rpc.linea.build',
    explorerUrl: 'https://lineascan.build',
    color: '#121212',
  },
  [CHAIN_IDS.BITCOIN]: {
    id: CHAIN_IDS.BITCOIN,
    name: 'Bitcoin',
    symbol: 'BTC',
    decimals: 8,
    rpcUrl: 'https://mempool.space/api',
    explorerUrl: 'https://mempool.space',
    color: '#F7931A',
  },
  [CHAIN_IDS.SOLANA]: {
    id: CHAIN_IDS.SOLANA,
    name: 'Solana',
    symbol: 'SOL',
    decimals: 9,
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://explorer.solana.com',
    color: '#9945FF',
  },
  [CHAIN_IDS.TRON]: {
    id: CHAIN_IDS.TRON,
    name: 'TRON',
    symbol: 'TRX',
    decimals: 6,
    rpcUrl: 'https://api.trongrid.io',
    explorerUrl: 'https://tronscan.org/#',
    color: '#ff060a',
  },
};

export const EVM_CHAIN_IDS: ChainId[] = [
  CHAIN_IDS.ETHEREUM,
  CHAIN_IDS.BNB,
  CHAIN_IDS.POLYGON,
  CHAIN_IDS.ARBITRUM,
  CHAIN_IDS.OPTIMISM,
  CHAIN_IDS.BASE,
  CHAIN_IDS.AVALANCHE,
  CHAIN_IDS.FANTOM,
  CHAIN_IDS.ZKSYNC,
  CHAIN_IDS.LINEA,
];

export function getCoinType(core: WalletCore, chainId: ChainId): CoinType {
  switch (chainId) {
    case CHAIN_IDS.ETHEREUM:
      return core.CoinType.ethereum;
    case CHAIN_IDS.BITCOIN:
      return core.CoinType.bitcoin;
    case CHAIN_IDS.SOLANA:
      return core.CoinType.solana;
    case CHAIN_IDS.TRON:
      return core.CoinType.tron;
    default:
      return core.CoinType.ethereum;
  }
}

export function getChainConfig(chainId: string): ChainConfig {
  const config = CHAIN_CONFIGS[chainId as ChainId];
  if (!config) throw new Error(`Unsupported chain: ${chainId}`);
  return config;
}

export function getDefaultCoinTypes(core: WalletCore): CoinType[] {
  return [
    core.CoinType.ethereum,
    core.CoinType.bitcoin,
    core.CoinType.solana,
    core.CoinType.tron,
  ];
}

/** Resolve CoinType from wallet-core coin number (e.g. from ActiveAccount.coin). */
export function getCoinTypeByNumber(core: WalletCore, coinNumber: number): CoinType {
  const ids: ChainId[] = [
    ...EVM_CHAIN_IDS,
    CHAIN_IDS.BITCOIN,
    CHAIN_IDS.SOLANA,
    CHAIN_IDS.TRON,
  ];
  for (const id of ids) {
    const ct = getCoinType(core, id);
    if ((ct as unknown as number) === coinNumber) return ct;
  }
  return core.CoinType.ethereum;
}
