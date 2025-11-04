#!/usr/bin/env node
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const arg = process.argv[2] || "testnet";
const network = arg === "local" ? "local" : "testnet";
const cwd = process.cwd();
const wasmPath = path.join(
  cwd,
  "target",
  "wasm32-unknown-unknown",
  "release",
  "digital_identity.wasm"
);

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  if (r.error) {
    console.error(r.error);
    process.exit(1);
  }
  if (r.status !== 0) process.exit(r.status);
}

console.log("Checking soroban CLI...");
const check = spawnSync("soroban", ["--version"], { encoding: "utf8" });
if (check.error || check.status !== 0) {
  console.error(
    "'soroban' CLI not found. Install: https://soroban.stellar.org/docs/getting-started/cli"
  );
  process.exit(1);
}

if (!fs.existsSync(wasmPath)) {
  console.log("WASM not found, running soroban build...");
  run("soroban", ["build"]);
  if (!fs.existsSync(wasmPath)) {
    console.error("WASM still not found after build:", wasmPath);
    process.exit(1);
  }
}

if (network === "testnet") {
  console.log("Configuring soroban network to testnet and deploying...");
  run("soroban", ["config", "network", "testnet"]);
  run("soroban", ["deploy", "--wasm", wasmPath]);
} else {
  console.log("Deploying to local RPC (http://127.0.0.1:8000)...");
  run("soroban", [
    "deploy",
    "--wasm",
    wasmPath,
    "--rpc-url",
    "http://127.0.0.1:8000",
  ]);
}

console.log("Deploy finished.");
