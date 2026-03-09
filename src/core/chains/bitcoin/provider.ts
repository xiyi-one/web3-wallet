const DEFAULT_API = 'https://mempool.space/api';

export interface UTXO {
  txid: string;
  vout: number;
  value: number;
  status: { confirmed: boolean };
}

export interface FeeRates {
  fastestFee: number;
  halfHourFee: number;
  hourFee: number;
  minimumFee: number;
}

export async function getUTXOs(address: string, apiUrl = DEFAULT_API): Promise<UTXO[]> {
  const response = await fetch(`${apiUrl}/address/${address}/utxo`);
  if (!response.ok) throw new Error(`Failed to fetch UTXOs: ${response.statusText}`);
  return response.json();
}

export async function getBalance(address: string, apiUrl = DEFAULT_API): Promise<string> {
  const utxos = await getUTXOs(address, apiUrl);
  const satoshis = utxos.reduce((sum, utxo) => sum + utxo.value, 0);
  return (satoshis / 1e8).toFixed(8);
}

export async function getFeeRate(apiUrl = DEFAULT_API): Promise<FeeRates> {
  const response = await fetch(`${apiUrl}/v1/fees/recommended`);
  if (!response.ok) throw new Error(`Failed to fetch fee rates: ${response.statusText}`);
  return response.json();
}

export async function getTxHex(txid: string, apiUrl = DEFAULT_API): Promise<string> {
  const response = await fetch(`${apiUrl}/tx/${txid}/hex`);
  if (!response.ok) throw new Error(`Failed to fetch tx hex: ${response.statusText}`);
  return response.text();
}

export async function broadcastTransaction(
  rawTxHex: string,
  apiUrl = DEFAULT_API,
): Promise<string> {
  const response = await fetch(`${apiUrl}/tx`, {
    method: 'POST',
    body: rawTxHex,
  });
  if (!response.ok) throw new Error(`Failed to broadcast tx: ${response.statusText}`);
  return response.text();
}
