// Minimal early placeholder to avoid runtime errors in pages
window.DigitalIdentities = window.DigitalIdentities || {
  addUser: () => {
    console.warn("DigitalIdentities not ready: addUser noop");
  },
  verifyUser: () => {
    console.warn("DigitalIdentities not ready: verifyUser noop");
  },
  revokeUser: () => {
    console.warn("DigitalIdentities not ready: revokeUser noop");
  },
  addItem: () => {
    console.warn("DigitalIdentities not ready: addItem noop");
  },
  verifyItem: () => {
    console.warn("DigitalIdentities not ready: verifyItem noop");
  },
  revokeItem: () => {
    console.warn("DigitalIdentities not ready: revokeItem noop");
  },
  transferItem: () => {
    console.warn("DigitalIdentities not ready: transferItem noop");
  },
  generateQrDataUrl: () => null,
  bulkVerify: () => {
    console.warn("DigitalIdentities not ready: bulkVerify noop");
  },
  bulkRevoke: () => {
    console.warn("DigitalIdentities not ready: bulkRevoke noop");
  },
  getActivity: () => [],
  exportActivity: () => {
    console.warn("DigitalIdentities not ready: exportActivity noop");
  },
};

// Real implementation (self-contained, robust)
(function () {
  if (typeof window === "undefined") return;
  const STORAGE_KEY = "digital_identities_v1";
  const ADMIN_PASS_KEY = "digital_identities_admin_pass";
  const AUTH_FLAG = "digital_identities_admin_auth";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { users: {}, items: {}, activity: [] };
    } catch (e) {
      return { users: {}, items: {}, activity: [] };
    }
  }
  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  // Users
  function addUser(addr, name, email) {
    const data = load();
    data.users = data.users || {};
    data.users[addr] = {
      name,
      email,
      verified: false,
      createdAt: new Date().toISOString(),
    };
    save(data);
    pushActivity("register", "user", addr, { name, email });
  }
  function verifyUser(addr) {
    const data = load();
    if (data.users && data.users[addr]) {
      data.users[addr].verified = true;
      data.users[addr].verifiedAt = new Date().toISOString();
      save(data);
      pushActivity("verify", "user", addr, {});
    }
  }
  function revokeUser(addr) {
    const data = load();
    if (data.users && data.users[addr]) {
      delete data.users[addr];
      save(data);
      pushActivity("revoke", "user", addr, {});
    }
  }

  // Items
  function addItem(itemId, owner, name, metadata) {
    const data = load();
    data.items = data.items || {};
    data.items[itemId] = {
      owner,
      name,
      metadata,
      verified: false,
      createdAt: new Date().toISOString(),
    };
    save(data);
    pushActivity("register", "item", itemId, { owner, name });
  }
  function verifyItem(itemId) {
    const data = load();
    if (data.items && data.items[itemId]) {
      data.items[itemId].verified = true;
      data.items[itemId].verifiedAt = new Date().toISOString();
      save(data);
      pushActivity("verify", "item", itemId, {});
    }
  }
  function revokeItem(itemId) {
    const data = load();
    if (data.items && data.items[itemId]) {
      delete data.items[itemId];
      save(data);
      pushActivity("revoke", "item", itemId, {});
    }
  }

  // Transfer
  function transferItem(itemId, newOwner) {
    const data = load();
    if (!data.items || !data.items[itemId]) throw new Error("Item not found");
    const prev = data.items[itemId].owner;
    data.items[itemId].owner = newOwner;
    data.items[itemId].transferredAt = new Date().toISOString();
    save(data);
    pushActivity("transfer", "item", itemId, { from: prev, to: newOwner });
  }

  // Activity log
  function pushActivity(action, type, id, details = {}) {
    const data = load();
    data.activity = data.activity || [];
    data.activity.unshift({
      ts: new Date().toISOString(),
      action,
      type, // 'user' | 'item' | 'system'
      id,
      details,
    });
    // keep last 1000 entries
    if (data.activity.length > 1000) data.activity.length = 1000;
    save(data);
  }
  function getActivity(limit = 200) {
    const data = load();
    return (data.activity || []).slice(0, limit);
  }
  function exportActivity() {
    const act = getActivity(1000);
    const blob = new Blob([JSON.stringify(act, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "activity_history.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Bulk
  function bulkVerify(type, ids = []) {
    const data = load();
    ids.forEach((id) => {
      if (type === "users" && data.users && data.users[id]) {
        data.users[id].verified = true;
        data.users[id].verifiedAt = new Date().toISOString();
        pushActivity("verify", "user", id, {});
      }
      if (type === "items" && data.items && data.items[id]) {
        data.items[id].verified = true;
        data.items[id].verifiedAt = new Date().toISOString();
        pushActivity("verify", "item", id, {});
      }
    });
    save(data);
  }
  function bulkRevoke(type, ids = []) {
    const data = load();
    ids.forEach((id) => {
      if (type === "users" && data.users && data.users[id]) {
        delete data.users[id];
        pushActivity("revoke", "user", id, {});
      }
      if (type === "items" && data.items && data.items[id]) {
        delete data.items[id];
        pushActivity("revoke", "item", id, {});
      }
    });
    save(data);
  }

  // QR helper
  function generateQrDataUrl(payload, size = 200) {
    return `https://chart.googleapis.com/chart?cht=qr&chs=${size}x${size}&chl=${encodeURIComponent(
      payload
    )}`;
  }

  // Export helpers
  function exportJSON() {
    const data = load();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digital_identities.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  function exportCSV() {
    const data = load();
    const rows = [
      [
        "type",
        "id",
        "owner_or_name",
        "email_or_metadata",
        "verified",
        "createdAt",
        "verifiedAt",
      ],
    ];
    Object.entries(data.users || {}).forEach(([k, v]) =>
      rows.push([
        "user",
        k,
        v.name,
        v.email,
        String(v.verified),
        v.createdAt || "",
        v.verifiedAt || "",
      ])
    );
    Object.entries(data.items || {}).forEach(([k, v]) =>
      rows.push([
        "item",
        k,
        v.owner,
        v.metadata,
        String(v.verified),
        v.createdAt || "",
        v.verifiedAt || "",
      ])
    );
    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digital_identities_all.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Admin auth (demo)
  function setAdminPassword(pass) {
    if (!pass) {
      localStorage.removeItem(ADMIN_PASS_KEY);
      return;
    }
    localStorage.setItem(ADMIN_PASS_KEY, pass);
  }
  function checkAdminPassword(pass) {
    return localStorage.getItem(ADMIN_PASS_KEY) === pass;
  }
  function setAuthFlag(flag) {
    sessionStorage.setItem(AUTH_FLAG, flag ? "1" : "0");
  }
  function isAuth() {
    return sessionStorage.getItem(AUTH_FLAG) === "1";
  }

  // expose API (replace placeholder)
  window.DigitalIdentities = {
    // user
    addUser,
    verifyUser,
    revokeUser,
    // item
    addItem,
    verifyItem,
    revokeItem,
    transferItem,
    // bulk & export
    bulkVerify,
    bulkRevoke,
    exportJSON,
    exportCSV,
    // activity
    pushActivity,
    getActivity,
    exportActivity,
    // utils
    generateQrDataUrl,
    // auth
    setAdminPassword,
    checkAdminPassword,
    setAuthFlag,
    isAuth,
    // debug
    load,
    save,
  };
})();
