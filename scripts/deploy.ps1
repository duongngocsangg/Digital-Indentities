<#
Simple deploy helper for the digital_identity contract.

Prerequisites:
- soroban CLI installed and on PATH (https://soroban.stellar.org/docs/getting-started/cli)
- Rust toolchain + wasm target installed (rustup target add wasm32-unknown-unknown)
- Run this script from the project root via the npm script added to package.json or directly in PowerShell.

Usage:
  .\deploy.ps1 -network testnet
  .\deploy.ps1 -network local
#>

param(
	[string]$network = "testnet"
)

# Path to contract
$contractDir = Join-Path $PSScriptRoot "..\contracts\digital_identity"
Push-Location $contractDir

# Build with soroban CLI (soroban build will call cargo with wasm target)
Write-Host "Building contract..."
soroban build
if ($LASTEXITCODE -ne 0) {
	Write-Error "soroban build failed. Ensure soroban CLI and rust toolchain are installed."
	Pop-Location
	exit 1
}

# Built wasm path (soroban build conventions)
$wasmPath = Join-Path $contractDir "target\wasm32-unknown-unknown\release\digital_identity.wasm"
if (!(Test-Path $wasmPath)) {
	Write-Error "WASM not found at: $wasmPath"
	Pop-Location
	exit 1
}

# Configure network and deploy
if ($network -eq "testnet") {
	Write-Host "Configuring soroban for testnet and deploying..."
	soroban config network testnet
	soroban deploy --wasm $wasmPath
} else {
	Write-Host "Deploying to local RPC (ensure local soroban rpc is running)..."
	# Default local RPC URL used by soroban CLI; override if needed
	soroban deploy --wasm $wasmPath --rpc-url http://127.0.0.1:8000
}

Pop-Location
