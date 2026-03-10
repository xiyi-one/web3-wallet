import { TW, type WalletCore } from '@trustwallet/wallet-core';

export interface TronTxParams {
  /** Raw JSON transaction from /wallet/createtransaction */
  rawJson: string;
}

export function signTransaction(
  core: WalletCore,
  params: TronTxParams,
  privateKeyBytes: Uint8Array,
): string {
  const input = TW.Tron.Proto.SigningInput.create({
    rawJson: params.rawJson,
    privateKey: privateKeyBytes,
  });

  const encoded = TW.Tron.Proto.SigningInput.encode(input).finish();
  const outputData = core.AnySigner.sign(encoded, core.CoinType.tron);
  const output = TW.Tron.Proto.SigningOutput.decode(outputData);

  if (output.error !== TW.Common.Proto.SigningError.OK) {
    throw new Error(`TRON signing failed: ${output.error_message || output.error}`);
  }

  return output.json;
}

