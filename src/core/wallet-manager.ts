import type { KeyStore } from '@trustwallet/wallet-core';
import { getWalletCore } from './wasm';
import { getKeyStore, getEncryption } from './keystore';
import { generateMnemonic, validateMnemonic } from './mnemonic';
import { getDefaultCoinTypes, getCoinType, getCoinTypeByNumber, CHAIN_IDS, type ChainId } from './chains/types';
import { verifyPassword, setPassword } from './password';

const ACTIVE_WALLET_KEY = 'active-wallet-id';
const WATCH_WALLETS_KEY = 'watch-wallets';

export interface WalletSummary {
  id: string;
  name: string;
  type: string;
  accounts: KeyStore.ActiveAccount[];
}

export async function createWallet(
  name: string,
  password: string,
  strength: number = 128,
): Promise<{ wallet: WalletSummary; mnemonic: string }> {
  const core = await getWalletCore();
  const keystore = await getKeyStore();
  const mnemonic = await generateMnemonic(strength);
  const coins = getDefaultCoinTypes(core);
  const encryption = getEncryption(core);

  const wallet = await keystore.import(mnemonic, name, password, coins, encryption);
  await setActiveWallet(wallet.id);

  return {
    wallet: toSummary(wallet),
    mnemonic,
  };
}

export async function importWallet(
  mnemonic: string,
  name: string,
  password: string,
): Promise<WalletSummary> {
  const isValid = await validateMnemonic(mnemonic);
  if (!isValid) throw new Error('Invalid mnemonic phrase');

  const core = await getWalletCore();
  const keystore = await getKeyStore();
  const coins = getDefaultCoinTypes(core);
  const encryption = getEncryption(core);

  const wallet = await keystore.import(mnemonic, name, password, coins, encryption);
  await setActiveWallet(wallet.id);

  return toSummary(wallet);
}

export async function deleteWallet(id: string, password: string): Promise<void> {
  if (id.startsWith('watch-')) {
    await deleteWatchWallet(id);
    return;
  }

  const keystore = await getKeyStore();
  await keystore.delete(id, password);

  const activeId = await getActiveWalletId();
  if (activeId === id) {
    const wallets = await keystore.loadAll();
    const watchList = await loadWatchWallets();
    if (wallets.length > 0) {
      await setActiveWallet(wallets[0].id);
    } else if (watchList.length > 0) {
      await setActiveWallet(watchList[0].id);
    } else {
      await browser.storage.local.remove(ACTIVE_WALLET_KEY);
    }
  }
}

export async function listWallets(): Promise<WalletSummary[]> {
  const keystore = await getKeyStore();
  const wallets = await keystore.loadAll();
  const watchList = await loadWatchWallets();
  return [...wallets.map(toSummary), ...watchList.map(watchToSummary)];
}

export async function getActiveWalletId(): Promise<string | null> {
  const result = await browser.storage.local.get(ACTIVE_WALLET_KEY);
  return (result[ACTIVE_WALLET_KEY] as string) ?? null;
}

export async function setActiveWallet(id: string): Promise<void> {
  await browser.storage.local.set({ [ACTIVE_WALLET_KEY]: id });
}

export async function getActiveWallet(): Promise<WalletSummary | null> {
  const id = await getActiveWalletId();
  if (!id) return null;

  if (id.startsWith('watch-')) {
    const list = await loadWatchWallets();
    const found = list.find((w) => w.id === id);
    return found ? watchToSummary(found) : null;
  }

  const keystore = await getKeyStore();
  try {
    const wallet = await keystore.load(id);
    return toSummary(wallet);
  } catch {
    return null;
  }
}

export async function addChainAccount(
  walletId: string,
  password: string,
  chainId: string,
): Promise<WalletSummary> {
  const core = await getWalletCore();
  const keystore = await getKeyStore();

  const coin = getCoinType(core, chainId as ChainId);

  const wallet = await keystore.addAccounts(walletId, password, [coin]);
  return toSummary(wallet);
}

export async function importPrivateKey(
  keyHex: string,
  name: string,
  password: string,
  chainId: string,
): Promise<WalletSummary> {
  const core = await getWalletCore();
  const keystore = await getKeyStore();
  const coin = getCoinType(core, chainId as ChainId);
  const encryption = getEncryption(core);
  const derivation = core.Derivation.default;

  const cleanHex = keyHex.startsWith('0x') ? keyHex.slice(2) : keyHex;
  const keyBytes = new Uint8Array(
    cleanHex.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)),
  );

  const wallet = await keystore.importKey(
    keyBytes,
    name,
    password,
    coin,
    encryption,
    derivation,
  );
  await setActiveWallet(wallet.id);

  return toSummary(wallet);
}

export async function exportMnemonic(
  walletId: string,
  password: string,
): Promise<string> {
  const keystore = await getKeyStore();
  const exported = await keystore.export(walletId, password);
  if (typeof exported === 'string') return exported;
  return new TextDecoder().decode(exported);
}

/** Verify current password, re-encrypt all keystore wallets with new password, then update global password. */
export async function resetPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const ok = await verifyPassword(currentPassword);
  if (!ok) throw new Error('Current password is incorrect');

  const core = await getWalletCore();
  const keystore = await getKeyStore();
  const encryption = getEncryption(core);
  const derivation = core.Derivation.default;
  const wallets = await keystore.loadAll();
  const activeId = await getActiveWalletId();

  const newIds: string[] = [];

  for (const wallet of wallets) {
    if (wallet.type === 'mnemonic') {
      const mnemonic = await (keystore as { exportMnemonic(id: string, password: string): Promise<string> }).exportMnemonic(wallet.id, currentPassword);
      await keystore.delete(wallet.id, currentPassword);
      const coins = wallet.activeAccounts.length > 0
        ? wallet.activeAccounts.map((a) => getCoinTypeByNumber(core, a.coin))
        : getDefaultCoinTypes(core);
      const newWallet = await keystore.import(mnemonic, wallet.name, newPassword, coins, encryption);
      newIds.push(newWallet.id);
    } else if (wallet.type === 'private-key') {
      const key = await (keystore as { exportPrivateKey(id: string, password: string): Promise<Uint8Array> }).exportPrivateKey(wallet.id, currentPassword);
      await keystore.delete(wallet.id, currentPassword);
      const coin = wallet.activeAccounts.length > 0
        ? getCoinTypeByNumber(core, wallet.activeAccounts[0].coin)
        : getCoinType(core, CHAIN_IDS.ETHEREUM);
      const newWallet = await keystore.importKey(
        key,
        wallet.name,
        newPassword,
        coin,
        encryption,
        derivation,
      );
      newIds.push(newWallet.id);
    }
  }

  if (activeId && newIds.length > 0) {
    const prevIndex = wallets.findIndex((w) => w.id === activeId);
    if (prevIndex >= 0 && prevIndex < newIds.length) {
      await setActiveWallet(newIds[prevIndex]);
    } else {
      await setActiveWallet(newIds[0]);
    }
  }

  await setPassword(newPassword);
}

function toSummary(wallet: KeyStore.Wallet): WalletSummary {
  return {
    id: wallet.id,
    name: wallet.name,
    type: wallet.type,
    accounts: wallet.activeAccounts,
  };
}

// --- Watch wallets ---

interface StoredWatchWallet {
  id: string;
  name: string;
  address: string;
  chainId: string;
}

async function loadWatchWallets(): Promise<StoredWatchWallet[]> {
  const result = await browser.storage.local.get(WATCH_WALLETS_KEY);
  return (result[WATCH_WALLETS_KEY] as StoredWatchWallet[] | undefined) ?? [];
}

async function saveWatchWallets(list: StoredWatchWallet[]): Promise<void> {
  await browser.storage.local.set({ [WATCH_WALLETS_KEY]: list });
}

export async function addWatchWallet(
  address: string,
  name: string,
  chainId: string,
): Promise<WalletSummary> {
  const list = await loadWatchWallets();
  const id = `watch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const entry: StoredWatchWallet = { id, name, address, chainId };
  list.push(entry);
  await saveWatchWallets(list);
  await setActiveWallet(id);
  return watchToSummary(entry);
}

export async function deleteWatchWallet(id: string): Promise<void> {
  const list = await loadWatchWallets();
  const filtered = list.filter((w) => w.id !== id);
  await saveWatchWallets(filtered);

  const activeId = await getActiveWalletId();
  if (activeId === id) {
    const keystore = await getKeyStore();
    const wallets = await keystore.loadAll();
    if (wallets.length > 0) {
      await setActiveWallet(wallets[0].id);
    } else if (filtered.length > 0) {
      await setActiveWallet(filtered[0].id);
    } else {
      await browser.storage.local.remove(ACTIVE_WALLET_KEY);
    }
  }
}

function watchToSummary(w: StoredWatchWallet): WalletSummary {
  return {
    id: w.id,
    name: w.name,
    type: 'watch',
    accounts: [{ address: w.address, coin: 0, publicKey: '', derivationPath: '' }],
  };
}
