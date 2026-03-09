import { KeyStore, type WalletCore } from '@trustwallet/wallet-core';
import { getWalletCore } from './wasm';

let keystoreInstance: KeyStore.Default | null = null;

export async function getKeyStore(): Promise<KeyStore.Default> {
  if (!keystoreInstance) {
    const core = await getWalletCore();
    const storage = new KeyStore.ExtensionStorage('wallet-ids', browser.storage.local);
    keystoreInstance = new KeyStore.Default(core, storage);
  }
  return keystoreInstance;
}

export function getEncryption(core: WalletCore) {
  return core.StoredKeyEncryption.aes128Ctr;
}
