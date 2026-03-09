import { TW, type WalletCore } from '@trustwallet/wallet-core';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

export interface SolanaTxParams {
  toAddress: string;
  amount: string;
  recentBlockhash: string;
}

export function signTransaction(
  core: WalletCore,
  params: SolanaTxParams,
  privateKeyBytes: Uint8Array,
): string {
  const lamports = Math.round(parseFloat(params.amount) * LAMPORTS_PER_SOL);

  const input = TW.Solana.Proto.SigningInput.create({
    privateKey: privateKeyBytes,
    recentBlockhash: params.recentBlockhash,
    transferTransaction: TW.Solana.Proto.Transfer.create({
      recipient: params.toAddress,
      value: lamports,
    }),
  });

  const encoded = TW.Solana.Proto.SigningInput.encode(input).finish();
  const outputData = core.AnySigner.sign(encoded, core.CoinType.solana);
  const output = TW.Solana.Proto.SigningOutput.decode(outputData);

  if (output.error !== TW.Common.Proto.SigningError.OK) {
    throw new Error(`SOL signing failed: ${output.errorMessage || output.error}`);
  }

  return output.encoded;
}
