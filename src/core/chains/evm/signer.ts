import { TW, type WalletCore } from '@trustwallet/wallet-core';
import { parseEther } from 'viem';

export interface EvmTxParams {
  toAddress: string;
  amount: string;
  chainId?: number;
  nonce: number;
  gasPrice: bigint;
  gasLimit: bigint;
  data?: string;
}

export function signTransaction(
  core: WalletCore,
  params: EvmTxParams,
  privateKeyBytes: Uint8Array,
): string {
  const chainIdBytes = bigintToBytes(BigInt(params.chainId ?? 1));
  const nonceBytes = bigintToBytes(BigInt(params.nonce));
  const gasPriceBytes = bigintToBytes(params.gasPrice);
  const gasLimitBytes = bigintToBytes(params.gasLimit);

  let transaction;
  if (params.data) {
    const dataBytes = hexToBytes(params.data);
    transaction = TW.Ethereum.Proto.Transaction.create({
      contractGeneric: TW.Ethereum.Proto.Transaction.ContractGeneric.create({
        amount: bigintToBytes(0n),
        data: dataBytes,
      }),
    });
  } else {
    const amountBytes = bigintToBytes(parseEther(params.amount));
    transaction = TW.Ethereum.Proto.Transaction.create({
      transfer: TW.Ethereum.Proto.Transaction.Transfer.create({
        amount: amountBytes,
      }),
    });
  }

  const input = TW.Ethereum.Proto.SigningInput.create({
    chainId: chainIdBytes,
    nonce: nonceBytes,
    gasPrice: gasPriceBytes,
    gasLimit: gasLimitBytes,
    toAddress: params.data ? params.toAddress : params.toAddress,
    privateKey: privateKeyBytes,
    transaction,
  });

  const encoded = TW.Ethereum.Proto.SigningInput.encode(input).finish();
  const outputData = core.AnySigner.sign(encoded, core.CoinType.ethereum);
  const output = TW.Ethereum.Proto.SigningOutput.decode(outputData);

  if (output.error !== TW.Common.Proto.SigningError.OK) {
    throw new Error(`EVM signing failed: ${output.errorMessage || output.error}`);
  }

  return core.HexCoding.encode(output.encoded);
}

function bigintToBytes(value: bigint): Uint8Array {
  if (value === 0n) return new Uint8Array([0]);
  let hex = value.toString(16);
  if (hex.length % 2 !== 0) hex = '0' + hex;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function hexToBytes(hex: string): Uint8Array {
  const h = hex.startsWith('0x') ? hex.slice(2) : hex;
  const bytes = new Uint8Array(h.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(h.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}
