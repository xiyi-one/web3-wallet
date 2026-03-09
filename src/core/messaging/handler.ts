import type { WalletRequest, WalletResponse } from './types';
import * as walletManager from '../wallet-manager';
import * as transaction from '../transaction';
import { validateMnemonic } from '../mnemonic';
import type { ChainId } from '../chains/types';

export async function handleMessage(
  message: WalletRequest,
): Promise<WalletResponse> {
  try {
    switch (message.type) {
      case 'CREATE_WALLET': {
        const result = await walletManager.createWallet(
          message.payload.name,
          message.payload.password,
        );
        return { success: true, data: result };
      }

      case 'IMPORT_WALLET': {
        const wallet = await walletManager.importWallet(
          message.payload.mnemonic,
          message.payload.name,
          message.payload.password,
        );
        return { success: true, data: wallet };
      }

      case 'DELETE_WALLET': {
        await walletManager.deleteWallet(
          message.payload.id,
          message.payload.password,
        );
        return { success: true, data: null };
      }

      case 'LIST_WALLETS': {
        const wallets = await walletManager.listWallets();
        return { success: true, data: wallets };
      }

      case 'GET_ACTIVE_WALLET': {
        const wallet = await walletManager.getActiveWallet();
        return { success: true, data: wallet };
      }

      case 'SET_ACTIVE_WALLET': {
        await walletManager.setActiveWallet(message.payload.id);
        return { success: true, data: null };
      }

      case 'GET_BALANCE': {
        const balance = await transaction.getBalance(
          message.payload.walletId,
          message.payload.chainId,
        );
        return { success: true, data: balance };
      }

      case 'SEND_TX': {
        const result = await transaction.sendTransaction({
          walletId: message.payload.walletId,
          password: message.payload.password,
          chainId: message.payload.chainId as ChainId,
          toAddress: message.payload.toAddress,
          amount: message.payload.amount,
        });
        return { success: true, data: result };
      }

      case 'EXPORT_MNEMONIC': {
        const mnemonic = await walletManager.exportMnemonic(
          message.payload.walletId,
          message.payload.password,
        );
        return { success: true, data: mnemonic };
      }

      case 'VALIDATE_MNEMONIC': {
        const valid = await validateMnemonic(message.payload.mnemonic);
        return { success: true, data: valid };
      }

      case 'IMPORT_KEY': {
        const wallet = await walletManager.importPrivateKey(
          message.payload.key,
          message.payload.name,
          message.payload.password,
          message.payload.chainId,
        );
        return { success: true, data: wallet };
      }

      case 'ADD_CHAIN_ACCOUNT': {
        const wallet = await walletManager.addChainAccount(
          message.payload.walletId,
          message.payload.password,
          message.payload.chainId,
        );
        return { success: true, data: wallet };
      }

      default:
        return { success: false, error: `Unknown message type: ${(message as WalletRequest).type}` };
    }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

export function registerMessageHandler(): void {
  browser.runtime.onMessage.addListener((message: unknown) => {
    if (
      typeof message === 'object' &&
      message !== null &&
      'type' in message
    ) {
      return handleMessage(message as WalletRequest);
    }
  });
}
