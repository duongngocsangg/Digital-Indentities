# Check that 'soroban' is available; if not, print install instructions and exit non-zero.

$cmd = Get-Command soroban -ErrorAction SilentlyContinue
if ($null -eq $cmd) {
	Write-Host "'soroban' CLI not found in PATH." -ForegroundColor Red
	Write-Host ""
	Write-Host "Install soroban CLI and add it to PATH:"
	Write-Host "  Official docs: https://soroban.stellar.org/docs/getting-started/cli"
	Write-Host ""
	Write-Host "Common steps (Windows):"
	Write-Host "  - Install Rust toolchain and wasm target: rustup target add wasm32-unknown-unknown"
	Write-Host "  - Follow soroban CLI install instructions from the docs."
	Write-Host ""
	Write-Host "After installing, re-open terminal and run this command again."
	exit 1
} else {
	Write-Host "'soroban' found at $($cmd.Source)"
	exit 0
}
