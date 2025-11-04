(function () {
  if (typeof window === "undefined") return;
  function normalize(p) {
    return (p || "").replace(/\/+$/, "") || "/";
  }
  document.addEventListener("DOMContentLoaded", () => {
    try {
      const current = normalize(window.location.pathname);
      document.querySelectorAll(".site-nav a").forEach((a) => {
        const href = a.getAttribute("href") || "";
        const h = normalize(href);
        if (h === current || (h !== "/" && current.startsWith(h))) {
          a.classList.add("active");
        } else {
          a.classList.remove("active");
        }
      });
    } catch (e) {
      // tolerant: do nothing on errors
      // console.debug('nav-active error', e);
    }
  });
})();
