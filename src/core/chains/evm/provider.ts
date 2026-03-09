import { createPublicClient, http, formatEther, formatUnits, parseUnits, encodeFunctionData, type PublicClient } from 'viem';
import { mainnet } from 'viem/chains';

const ERC20_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

let cachedClient: PublicClient | null = null;
let cachedRpcUrl: string | undefined;

export function getEvmClient(rpcUrl?: string): PublicClient {
  if (!cachedClient || rpcUrl !== cachedRpcUrl) {
    cachedClient = createPublicClient({
      chain: mainnet,
      transport: http(rpcUrl),
    });
    cachedRpcUrl = rpcUrl;
  }
  return cachedClient;
}

export async function getBalance(address: string, rpcUrl?: string): Promise<string> {
  const c = getEvmClient(rpcUrl);
  const balance = await c.getBalance({ address: address as `0x${string}` });
  return formatEther(balance);
}

export async function getErc20Balance(
  tokenAddress: string,
  walletAddress: string,
  decimals: number,
  rpcUrl?: string,
): Promise<string> {
  const c = getEvmClient(rpcUrl);
  const balance = await c.readContract({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [walletAddress as `0x${string}`],
  });
  return formatUnits(balance, decimals);
}

export function encodeErc20Transfer(to: string, amount: string, decimals: number): string {
  const data = encodeFunctionData({
    abi: ERC20_ABI,
    functionName: 'transfer',
    args: [to as `0x${string}`, parseUnits(amount, decimals)],
  });
  return data;
}

export async function getNonce(address: string, rpcUrl?: string): Promise<number> {
  const c = getEvmClient(rpcUrl);
  return c.getTransactionCount({ address: address as `0x${string}` });
}

export async function estimateGas(
  params: { from: string; to: string; value: bigint; data?: string },
  rpcUrl?: string,
): Promise<bigint> {
  const c = getEvmClient(rpcUrl);
  return c.estimateGas({
    account: params.from as `0x${string}`,
    to: params.to as `0x${string}`,
    value: params.value,
    data: params.data as `0x${string}` | undefined,
  });
}

export async function getGasPrice(rpcUrl?: string): Promise<bigint> {
  const c = getEvmClient(rpcUrl);
  return c.getGasPrice();
}

export async function broadcastTransaction(
  signedTx: string,
  rpcUrl?: string,
): Promise<string> {
  const c = getEvmClient(rpcUrl);
  return c.sendRawTransaction({
    serializedTransaction: signedTx as `0x${string}`,
  });
}
