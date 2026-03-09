import { TW, type WalletCore } from '@trustwallet/wallet-core';
import type { UTXO } from './provider';

export interface BtcTxParams {
  toAddress: string;
  amount: number;
  changeAddress: string;
  byteFee: number;
}

export function signTransaction(
  core: WalletCore,
  params: BtcTxParams,
  privateKeyBytes: Uint8Array,
  utxos: UTXO[],
): string {
  const satoshiAmount = Math.round(params.amount * 1e8);

  const protoUtxos = utxos.map((utxo) => {
    const txHashBytes = hexToBytes(utxo.txid).reverse();
    const lockScript = core.BitcoinScript.lockScriptForAddress(
      params.changeAddress,
      core.CoinType.bitcoin,
    );

    return TW.Bitcoin.Proto.UnspentTransaction.create({
      outPoint: TW.Bitcoin.Proto.OutPoint.create({
        hash: txHashBytes,
        index: utxo.vout,
        sequence: 0xffffffff,
      }),
      amount: satoshiAmount,
      script: lockScript.data(),
    });
  });

  const input = TW.Bitcoin.Proto.SigningInput.create({
    hashType: core.BitcoinScript.hashTypeForCoin(core.CoinType.bitcoin),
    amount: satoshiAmount,
    byteFee: params.byteFee,
    toAddress: params.toAddress,
    changeAddress: params.changeAddress,
    privateKey: [privateKeyBytes],
    utxo: protoUtxos,
    coinType: core.CoinType.bitcoin.value,
  });

  const encoded = TW.Bitcoin.Proto.SigningInput.encode(input).finish();
  const outputData = core.AnySigner.sign(encoded, core.CoinType.bitcoin);
  const output = TW.Bitcoin.Proto.SigningOutput.decode(outputData);

  if (output.error !== TW.Common.Proto.SigningError.OK) {
    throw new Error(`BTC signing failed: ${output.errorMessage || output.error}`);
  }

  return core.HexCoding.encode(output.encoded);
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}
