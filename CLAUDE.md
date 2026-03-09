# Project Description

A multi-chain wallet extension for the web browser.

# Tech Stack

- React
- TypeScript
- Vite
- WXT
- pnpm: for package manager
- UI: Shadcn/UI + Tailwind CSS + Lucide Icons

# Wallet library
- Wallet Core: @trustwallet/wallet-core
  - HD Wallet
  - Keys Management
  - Mnemonic Management
  - Multi-chain Transaction Signing

- EVM: wagmi + viem 
- BTC: bitcoinjs-lib
- SOL: @solana/web3.js
- others: wallet-core + rpc

# Features
- Wallet Main page: 
  - Header:
    - Left: Wallet Name
    - Right: Settings
  - Body:
    - shortcuts:
      - Send
      - Receive
      - Swap
      - More
    - Tabs:
      - TAB1: Tokens:  
        - Token item:
          left: icon + name + balance 
          right: value + price
      - TAB2: DeFi 
      - TAB3: NFTs
      - TAB4: Approvals

- Setting
  - Preferences:
    - Currency: USD, EUR, GBP, JPY, KRW, CNY, INR, etc.
    - Language: English, Spanish, French, German, Italian, Portuguese, Russian, Chinese, Japanese, Korean, etc.
    - Theme: dark, light, system
  - Wallet
    - Wallet management
    - Backups
    - Password reset
    - Address book

    - Custom networks
      - Add Network
      - Remove Network
      - Edit Network
      - Network List
      - Network Item
      - Network Item Icon
      - Network Item Name
      - Network Item ChainId
      - Network Item RPC URL
      - Block Explorer URL (optional)
  - About