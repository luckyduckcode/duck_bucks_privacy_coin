Duckbucks GUI (Electron) — minimal scaffold

Quick start

1. Ensure `duckbucksd` is running (daemon) and `duckbucks-wallet-rpc` is running for wallet RPC.
2. In this directory run:
   - `npm install` (installs Electron)
   - `npm start` (opens the GUI)

Features (minimal):
- Start/stop mining via daemon JSON RPC (`start_mining`, `stop_mining`).
- Query wallet balance via `wallet-rpc` (`get_balance`).

Notes:
- This is a simple scaffold for development. For production packaging use `electron-packager` or `electron-builder` and secure RPC endpoints.
- Wallet RPC and daemon RPC ports are configurable in the UI.
