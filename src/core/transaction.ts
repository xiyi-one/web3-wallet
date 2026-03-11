import { getWalletCore } from './wasm';
import { getKeyStore } from './keystore';
import { getActiveWalletId } from './wallet-manager';
import {
  CHAIN_IDS,
  EVM_CHAIN_IDS,
  getChainConfig,
  getCoinType,
  type ChainId,
} from './chains/types';
import * as evmProvider from './chains/evm/provider';
import * as evmSigner from './chains/evm/signer';
import * as btcProvider from './chains/bitcoin/provider';
import * as btcSigner from './chains/bitcoin/signer';
import * as solProvider from './chains/solana/provider';
import * as solSigner from './chains/solana/signer';
import * as tronProvider from './chains/tron/provider';
import * as tronSigner from './chains/tron/signer';

export interface SendTransactionParams {
  walletId: string;
  password: string;
  chainId: ChainId;
  toAddress: string;
  amount: string;
}

export interface SendTransactionResult {
  txHash: string;
  chainId: string;
}

export async function getBalance(
  walletId: string,
  chainId: ChainId,
): Promise<string> {
  const core = await getWalletCore();
  const keystore = await getKeyStore();
  const wallet = await keystore.load(walletId);
  const coinType = getCoinType(core, chainId);
  const account = wallet.activeAccounts.find((a) => a.coin === coinType.value);
  if (!account) throw new Error(`No ${chainId} account found in wallet`);

  const config = getChainConfig(chainId);

  if (EVM_CHAIN_IDS.includes(chainId)) {
    return evmProvider.getBalance(account.address, config.rpcUrl);
  }

  switch (chainId) {
    case CHAIN_IDS.BITCOIN:
      return btcProvider.getBalance(account.address, config.rpcUrl);
    case CHAIN_IDS.SOLANA:
      return solProvider.getBalance(account.address, config.rpcUrl);
    case CHAIN_IDS.TRON:
      return tronProvider.getBalance(account.address, config.rpcUrl);
    default:
      throw new Error(`Balance query not supported for chain: ${chainId}`);
  }
}

export async function sendTransaction(
  params: SendTransactionParams,
): Promise<SendTransactionResult> {
  const core = await getWalletCore();
  const keystore = await getKeyStore();
  const wallet = await keystore.load(params.walletId);
  const coinType = getCoinType(core, params.chainId);
  const account = wallet.activeAccounts.find((a) => a.coin === coinType.value);
  if (!account) throw new Error(`No ${params.chainId} account found in wallet`);

  const privateKey = await keystore.getKey(params.walletId, params.password, account);
  const privateKeyBytes = privateKey.data();
  const config = getChainConfig(params.chainId);

  let txHash: string;

  if (EVM_CHAIN_IDS.includes(params.chainId)) {
    txHash = await sendEvmTransaction(core, account.address, params, config.rpcUrl, privateKeyBytes);
  } else {
    switch (params.chainId) {
      case CHAIN_IDS.BITCOIN:
        txHash = await sendBtcTransaction(core, account.address, params, config.rpcUrl, privateKeyBytes);
        break;
      case CHAIN_IDS.SOLANA:
        txHash = await sendSolTransaction(core, params, config.rpcUrl, privateKeyBytes);
        break;
      case CHAIN_IDS.TRON:
        txHash = await sendTronTransaction(core, account.address, params, config.rpcUrl, privateKeyBytes);
        break;
      default:
        throw new Error(`Sending not supported for chain: ${params.chainId}`);
    }
  }

  privateKey.delete();
  return { txHash, chainId: params.chainId };
}

async function sendEvmTransaction(
  core: Awaited<ReturnType<typeof getWalletCore>>,
  fromAddress: string,
  params: SendTransactionParams,
  rpcUrl: string,
  privateKeyBytes: Uint8Array,
): Promise<string> {
  const [nonce, gasPrice, gasLimit] = await Promise.all([
    evmProvider.getNonce(fromAddress, rpcUrl),
    evmProvider.getGasPrice(rpcUrl),
    evmProvider.estimateGas(
      { from: fromAddress, to: params.toAddress, value: BigInt(0) },
      rpcUrl,
    ),
  ]);

  const config = getChainConfig(params.chainId);
  const signedTx = evmSigner.signTransaction(
    core,
    {
      toAddress: params.toAddress,
      amount: params.amount,
      chainId: config.chainId,
      nonce,
      gasPrice,
      gasLimit,
    },
    privateKeyBytes,
  );

  return evmProvider.broadcastTransaction(signedTx, rpcUrl);
}

async function sendBtcTransaction(
  core: Awaited<ReturnType<typeof getWalletCore>>,
  fromAddress: string,
  params: SendTransactionParams,
  rpcUrl: string,
  privateKeyBytes: Uint8Array,
): Promise<string> {
  const [utxos, feeRates] = await Promise.all([
    btcProvider.getUTXOs(fromAddress, rpcUrl),
    btcProvider.getFeeRate(rpcUrl),
  ]);

  const signedTx = btcSigner.signTransaction(
    core,
    {
      toAddress: params.toAddress,
      amount: parseFloat(params.amount),
      changeAddress: fromAddress,
      byteFee: feeRates.halfHourFee,
    },
    privateKeyBytes,
    utxos,
  );

  return btcProvider.broadcastTransaction(signedTx, rpcUrl);
}

async function sendSolTransaction(
  core: Awaited<ReturnType<typeof getWalletCore>>,
  params: SendTransactionParams,
  rpcUrl: string,
  privateKeyBytes: Uint8Array,
): Promise<string> {
  const recentBlockhash = await solProvider.getRecentBlockhash(rpcUrl);

  const signedTx = solSigner.signTransaction(
    core,
    {
      toAddress: params.toAddress,
      amount: params.amount,
      recentBlockhash,
    },
    privateKeyBytes,
  );

  return solProvider.broadcastTransaction(signedTx, rpcUrl);
}

async function sendTronTransaction(
  core: Awaited<ReturnType<typeof getWalletCore>>,
  fromAddress: string,
  params: SendTransactionParams,
  rpcUrl: string,
  privateKeyBytes: Uint8Array,
): Promise<string> {
  const rawJson = await tronProvider.createTransfer(
    fromAddress,
    params.toAddress,
    params.amount,
    rpcUrl,
  );

  const signedJson = tronSigner.signTransaction(core, { rawJson }, privateKeyBytes);
  return tronProvider.broadcastTransaction(signedJson, rpcUrl);
}

export async function getBalanceForActiveWallet(chainId: ChainId): Promise<string> {
  const walletId = await getActiveWalletId();
  if (!walletId) throw new Error('No active wallet');
  return getBalance(walletId, chainId);
}
