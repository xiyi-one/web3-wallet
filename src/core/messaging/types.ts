import type { ChainId } from '../chains/types';
import type { WalletSummary } from '../wallet-manager';

// ---- Request types ----

export interface CreateWalletRequest {
  type: 'CREATE_WALLET';
  payload: { name: string; password: string };
}

export interface ImportWalletRequest {
  type: 'IMPORT_WALLET';
  payload: { mnemonic: string; name: string; password: string };
}

export interface DeleteWalletRequest {
  type: 'DELETE_WALLET';
  payload: { id: string; password: string };
}

export interface ListWalletsRequest {
  type: 'LIST_WALLETS';
}

export interface GetActiveWalletRequest {
  type: 'GET_ACTIVE_WALLET';
}

export interface SetActiveWalletRequest {
  type: 'SET_ACTIVE_WALLET';
  payload: { id: string };
}

export interface GetBalanceRequest {
  type: 'GET_BALANCE';
  payload: { walletId: string; chainId: ChainId };
}

export interface SendTransactionRequest {
  type: 'SEND_TX';
  payload: {
    walletId: string;
    password: string;
    chainId: ChainId;
    toAddress: string;
    amount: string;
  };
}

export interface ExportMnemonicRequest {
  type: 'EXPORT_MNEMONIC';
  payload: { walletId: string; password: string };
}

export interface ValidateMnemonicRequest {
  type: 'VALIDATE_MNEMONIC';
  payload: { mnemonic: string };
}

export interface ImportKeyRequest {
  type: 'IMPORT_KEY';
  payload: { key: string; name: string; password: string; chainId: string };
}

export interface AddChainAccountRequest {
  type: 'ADD_CHAIN_ACCOUNT';
  payload: { walletId: string; password: string; chainId: string };
}

export type WalletRequest =
  | CreateWalletRequest
  | ImportWalletRequest
  | DeleteWalletRequest
  | ListWalletsRequest
  | GetActiveWalletRequest
  | SetActiveWalletRequest
  | GetBalanceRequest
  | SendTransactionRequest
  | ExportMnemonicRequest
  | ValidateMnemonicRequest
  | ImportKeyRequest
  | AddChainAccountRequest;

// ---- Response types ----

export interface SuccessResponse<T = unknown> {
  success: true;
  data: T;
}

export interface ErrorResponse {
  success: false;
  error: string;
}

export type WalletResponse<T = unknown> = SuccessResponse<T> | ErrorResponse;

// ---- Response data types per request ----

export type CreateWalletResponseData = { wallet: WalletSummary; mnemonic: string };
export type ImportWalletResponseData = WalletSummary;
export type ListWalletsResponseData = WalletSummary[];
export type GetActiveWalletResponseData = WalletSummary | null;
export type GetBalanceResponseData = string;
export type SendTxResponseData = { txHash: string; chainId: string };
export type ExportMnemonicResponseData = string;
export type ValidateMnemonicResponseData = boolean;
export type ImportKeyResponseData = WalletSummary;
