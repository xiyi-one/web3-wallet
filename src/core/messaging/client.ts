import * as walletManager from '../wallet-manager';
import * as transaction from '../transaction';
import { validateMnemonic as validateMnemonicFn } from '../mnemonic';
import type { WalletSummary } from '../wallet-manager';
import type { ChainId } from '../chains/types';

export type {
  WalletSummary,
};

export async function createWallet(
  name: string,
  password: string,
  strength: number = 128,
): Promise<{ wallet: WalletSummary; mnemonic: string }> {
  return walletManager.createWallet(name, password, strength);
}

export async function importWallet(
  mnemonic: string,
  name: string,
  password: string,
): Promise<WalletSummary> {
  return walletManager.importWallet(mnemonic, name, password);
}

export async function deleteWallet(id: string, password: string): Promise<void> {
  return walletManager.deleteWallet(id, password);
}

export async function listWallets(): Promise<WalletSummary[]> {
  return walletManager.listWallets();
}

export async function getActiveWallet(): Promise<WalletSummary | null> {
  return walletManager.getActiveWallet();
}

export async function setActiveWallet(id: string): Promise<void> {
  return walletManager.setActiveWallet(id);
}

export async function getBalance(
  walletId: string,
  chainId: ChainId,
): Promise<string> {
  return transaction.getBalance(walletId, chainId);
}

export async function sendTransaction(
  walletId: string,
  password: string,
  chainId: ChainId,
  toAddress: string,
  amount: string,
): Promise<{ txHash: string; chainId: string }> {
  return transaction.sendTransaction({
    walletId,
    password,
    chainId,
    toAddress,
    amount,
  });
}

export async function exportMnemonic(
  walletId: string,
  password: string,
): Promise<string> {
  return walletManager.exportMnemonic(walletId, password);
}

export async function validateMnemonic(mnemonic: string): Promise<boolean> {
  return validateMnemonicFn(mnemonic);
}

export async function importPrivateKey(
  key: string,
  name: string,
  password: string,
  chainId: string,
): Promise<WalletSummary> {
  return walletManager.importPrivateKey(key, name, password, chainId);
}

export async function addChainAccount(
  walletId: string,
  password: string,
  chainId: string,
): Promise<WalletSummary> {
  return walletManager.addChainAccount(walletId, password, chainId);
}

export async function resetPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  return walletManager.resetPassword(currentPassword, newPassword);
}

export async function addWatchWallet(
  address: string,
  name: string,
  chainId: string,
): Promise<WalletSummary> {
  return walletManager.addWatchWallet(address, name, chainId);
}
