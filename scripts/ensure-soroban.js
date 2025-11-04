#!/usr/bin/env node
const { exec } = require("child_process");

exec("soroban --version", (err, stdout, stderr) => {
  if (!err) {
    console.log("soroban found:", (stdout || stderr).toString().trim());
    process.exit(0);
  }
  console.error("'soroban' CLI not found in PATH.");
  console.error("");
  console.error("Install soroban CLI and add it to PATH:");
  console.error(
    "  Official docs: https://soroban.stellar.org/docs/getting-started/cli"
  );
  console.error("");
  console.error("Also ensure Rust toolchain + wasm target:");
  console.error("  rustup target add wasm32-unknown-unknown");
  console.error("");
  console.error(
    "After installing, re-open terminal and run the command again."
  );
  process.exit(1);
});
