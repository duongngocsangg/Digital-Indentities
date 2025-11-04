/* Minimal admin page initializer:
   - waits DOM ready
   - polls for window.DigitalIdentities
   - disables bulk controls and shows status if client lib missing
   - avoids duplicating main admin wiring (identities.js handles rendering/auth)
*/
(async function () {
  const TIMEOUT = 8000,
    INTERVAL = 100;
  function domReady() {
    return document.readyState === "loading"
      ? new Promise((r) => document.addEventListener("DOMContentLoaded", r))
      : Promise.resolve();
  }
  async function waitDI() {
    const start = Date.now();
    while (
      !(window && window.DigitalIdentities) &&
      Date.now() - start < TIMEOUT
    )
      await new Promise((r) => setTimeout(r, INTERVAL));
    return window.DigitalIdentities || null;
  }
  await domReady();
  const di = await waitDI();
  if (!di) {
    document.getElementById("bulkVerifyBtn")?.setAttribute("disabled", "true");
    document.getElementById("bulkRevokeBtn")?.setAttribute("disabled", "true");
    document.getElementById("viewHistoryBtn")?.setAttribute("disabled", "true");
    const status = document.getElementById("adminStatus");
    if (status) {
      status.textContent =
        "Client script chưa load - một vài chức năng bị vô hiệu";
      status.style.color = "red";
    }
    return;
  }
  // identities.js handles auth/list rendering; admin-page only ensures controls enabled
  document.getElementById("bulkVerifyBtn")?.removeAttribute("disabled");
  document.getElementById("bulkRevokeBtn")?.removeAttribute("disabled");
  document.getElementById("viewHistoryBtn")?.removeAttribute("disabled");
})();
