const DEFAULT_RPC = 'https://api.trongrid.io';

interface TronAccount {
  balance?: number;
}

interface BroadcastResult {
  result: boolean;
  txid?: string;
  txId?: string;
  code?: string;
  message?: string;
}

export async function getBalance(
  address: string,
  rpcUrl: string = DEFAULT_RPC,
): Promise<string> {
  const res = await fetch(`${rpcUrl}/wallet/getaccount`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      address,
      visible: true,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch TRON balance: ${res.statusText}`);
  }

  const data = (await res.json()) as TronAccount;
  const balanceSun = data.balance ?? 0;
  return (balanceSun / 1e6).toFixed(6);
}

export async function createTransfer(
  fromAddress: string,
  toAddress: string,
  amount: string,
  rpcUrl: string = DEFAULT_RPC,
): Promise<string> {
  const amountSun = Math.round(parseFloat(amount) * 1e6);

  const res = await fetch(`${rpcUrl}/wallet/createtransaction`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      owner_address: fromAddress,
      to_address: toAddress,
      amount: amountSun,
      visible: true,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to create TRON transaction: ${res.statusText}`);
  }

  const json = await res.json();
  return JSON.stringify(json);
}

export async function broadcastTransaction(
  signedTxJson: string,
  rpcUrl: string = DEFAULT_RPC,
): Promise<string> {
  const body = JSON.parse(signedTxJson);

  const res = await fetch(`${rpcUrl}/wallet/broadcasttransaction`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Failed to broadcast TRON transaction: ${res.statusText}`);
  }

  const result = (await res.json()) as BroadcastResult;

  if (!result.result) {
    const msg = result.message
      ? Buffer.from(result.message, 'base64').toString('utf8')
      : 'Broadcast failed';
    throw new Error(`TRON broadcast failed: ${result.code ?? ''} ${msg}`.trim());
  }

  return result.txid ?? result.txId ?? '';
}

