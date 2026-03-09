import type { WalletCore } from '@trustwallet/wallet-core';
import type { CoinType } from './chains/types';

type HDWallet = InstanceType<WalletCore['HDWallet']>;

export interface DerivedAccount {
  address: string;
  coinType: number;
  publicKey: string;
  derivationPath: string;
}

export function deriveAccount(
  core: WalletCore,
  wallet: HDWallet,
  coin: CoinType,
): DerivedAccount {
  const address = wallet.getAddressForCoin(coin);
  const privateKey = wallet.getKeyForCoin(coin);
  const publicKey = privateKey.getPublicKey(coin);
  const derivationPath = core.CoinTypeExt.derivationPath(coin);

  const account: DerivedAccount = {
    address,
    coinType: coin.value,
    publicKey: core.HexCoding.encode(publicKey.data()),
    derivationPath,
  };

  privateKey.delete();
  publicKey.delete();

  return account;
}

export function deriveAccounts(
  core: WalletCore,
  wallet: HDWallet,
  coins: CoinType[],
): DerivedAccount[] {
  return coins.map((coin) => deriveAccount(core, wallet, coin));
}
