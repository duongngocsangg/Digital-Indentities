(function () {
  if (typeof window === "undefined") return;
  const root = document.getElementById("identityRoot");
  if (!root) return;

  const contractId = root.dataset.contractId;
  const serverUrl = root.dataset.serverUrl;

  const resultArea = document.getElementById("resultArea");
  const checkBtn = document.getElementById("checkRpcBtn");
  const openBtn = document.getElementById("openExplorerBtn");

  function showResult(msg, isError) {
    resultArea.innerHTML = "";
    const pre = document.createElement("pre");
    pre.textContent = msg;
    pre.style.color = isError ? "red" : "inherit";
    resultArea.appendChild(pre);
  }

  checkBtn.addEventListener("click", async () => {
    showResult("Checking RPC reachability...");
    try {
      // Simple GET to the RPC base URL to test network/connectivity.
      const res = await fetch(serverUrl, { method: "GET" });
      const statusText = `HTTP ${res.status} ${res.statusText}`;
      let bodyText = "";
      try {
        bodyText = await res.text();
      } catch (_) {
        bodyText = "";
      }
      showResult(`${statusText}\n\n${bodyText.slice(0, 2000)}`);
    } catch (err) {
      showResult(`Error contacting RPC: ${err.message || String(err)}`, true);
    }
  });

  openBtn.addEventListener("click", () => {
    // Open contract on Soroban testnet explorer (if available)
    // This is a best-effort URL; adjust if you use a different explorer.
    const url = `https://explorer.soroban-testnet.stellar.org/contract/${encodeURIComponent(
      contractId
    )}`;
    window.open(url, "_blank");
  });
})();
