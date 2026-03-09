import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';

const DEFAULT_RPC = 'https://api.mainnet-beta.solana.com';

let connection: Connection | null = null;

export function getConnection(rpcUrl = DEFAULT_RPC): Connection {
  if (!connection || rpcUrl !== DEFAULT_RPC) {
    connection = new Connection(rpcUrl, 'confirmed');
  }
  return connection;
}

export async function getBalance(address: string, rpcUrl?: string): Promise<string> {
  const conn = getConnection(rpcUrl);
  const pubkey = new PublicKey(address);
  const lamports = await conn.getBalance(pubkey);
  return (lamports / LAMPORTS_PER_SOL).toFixed(9);
}

export async function getRecentBlockhash(rpcUrl?: string): Promise<string> {
  const conn = getConnection(rpcUrl);
  const { blockhash } = await conn.getLatestBlockhash();
  return blockhash;
}

export async function broadcastTransaction(
  signedTxBase64: string,
  rpcUrl?: string,
): Promise<string> {
  const conn = getConnection(rpcUrl);
  const binaryStr = atob(signedTxBase64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
  return conn.sendRawTransaction(bytes);
}
