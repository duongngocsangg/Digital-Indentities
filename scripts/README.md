Prerequisites:

- soroban CLI: https://soroban.stellar.org/docs/getting-started/cli
- Rust + wasm target: rustup target add wasm32-unknown-unknown

From repo root:

- Build contract: npm run build:contract
- Deploy to testnet: npm run deploy:contract:testnet

Adjust deploy.ps1 if you need custom RPC URL or admin controls.
