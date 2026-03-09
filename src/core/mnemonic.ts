import { getWalletCore } from './wasm';

export async function generateMnemonic(strength: number = 128): Promise<string> {
  const core = await getWalletCore();
  const wallet = core.HDWallet.create(strength, '');
  const mnemonic = wallet.mnemonic();
  wallet.delete();
  return mnemonic;
}

export async function validateMnemonic(mnemonic: string): Promise<boolean> {
  const core = await getWalletCore();
  return core.Mnemonic.isValid(mnemonic);
}

export async function suggestWord(prefix: string): Promise<string> {
  const core = await getWalletCore();
  return core.Mnemonic.suggest(prefix);
}
