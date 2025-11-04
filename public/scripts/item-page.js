/* Robust initializer for item page:
   - waits DOM ready
   - polls for window.DigitalIdentities
   - attaches handlers for register/transfer/QR with graceful fallback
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

  const registerForm = document.getElementById("itemForm");
  const msgItem = document.getElementById("msgItem");
  const transferBtn = document.getElementById("transferBtn");
  const idEl = document.getElementById("transferItemId");
  const ownerEl = document.getElementById("transferNewOwner");
  const msg = document.getElementById("transferMsg");
  const genBtn = document.getElementById("genQrItemBtn");
  const img = document.getElementById("itemQrImg");

  if (!di) {
    if (msgItem) {
      msgItem.textContent =
        "Client lib chưa load, một vài chức năng bị vô hiệu";
      msgItem.style.color = "red";
    }
    if (msg) {
      msg.textContent = "Client lib chưa load";
      msg.style.color = "red";
    }
    if (transferBtn) transferBtn.disabled = true;
    if (genBtn) genBtn.disabled = true;
  }

  registerForm?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const itemId = (document.getElementById("itemId") || {}).value?.trim();
    const owner = (document.getElementById("itemOwner") || {}).value?.trim();
    const name = (document.getElementById("itemName") || {}).value?.trim();
    const meta = (document.getElementById("itemMeta") || {}).value?.trim();
    if (!itemId || !owner || !name) {
      if (msgItem) {
        msgItem.textContent = "Nhập đầy đủ";
        msgItem.style.color = "red";
      }
      return;
    }
    try {
      di && di.addItem
        ? di.addItem(itemId, owner, name, meta)
        : window.DigitalIdentities.addItem(itemId, owner, name, meta);
      if (msgItem) {
        msgItem.textContent = "Đã lưu item";
        msgItem.style.color = "green";
        registerForm.reset();
      }
    } catch (e) {
      if (msgItem) {
        msgItem.textContent = e.message || "Lỗi";
        msgItem.style.color = "red";
      }
    }
  });

  transferBtn?.addEventListener("click", () => {
    const id = idEl?.value?.trim();
    const newOwner = ownerEl?.value?.trim();
    if (!id || !newOwner) {
      if (msg) {
        msg.textContent = "Thiếu thông tin";
        msg.style.color = "red";
      }
      return;
    }
    try {
      di && di.transferItem
        ? di.transferItem(id, newOwner)
        : window.DigitalIdentities.transferItem(id, newOwner);
      if (msg) {
        msg.textContent = "Transfer OK";
        msg.style.color = "green";
      }
    } catch (e) {
      if (msg) {
        msg.textContent = e.message || "Lỗi";
        msg.style.color = "red";
      }
    }
  });

  genBtn?.addEventListener("click", () => {
    const id = idEl?.value?.trim();
    if (!id) {
      if (msg) {
        msg.textContent = "Nhập Item ID";
        msg.style.color = "red";
      }
      return;
    }
    try {
      const url =
        di && di.generateQrDataUrl
          ? di.generateQrDataUrl(JSON.stringify({ type: "item", id }))
          : window.DigitalIdentities.generateQrDataUrl(
              JSON.stringify({ type: "item", id })
            );
      if (!url) throw new Error("QR unavailable");
      img.src = url;
      img.style.display = "block";
    } catch (e) {
      if (msg) {
        msg.textContent = e.message || "Lỗi";
        msg.style.color = "red";
      }
    }
  });
})();
