(() => {
  const root = document.documentElement;
  const key = root.dataset.preference;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const defaultTheme = () => key === "theme" && system.matches ? "dark" : "light";
  function sync() {
    try { root.dataset.theme = localStorage.getItem(key) || defaultTheme(); }
    catch { root.dataset.theme = defaultTheme(); }
  }
  sync();
  window.addEventListener("pageshow", sync);
  window.addEventListener("storage", sync);
  system.addEventListener("change", sync);
  document.addEventListener("DOMContentLoaded", () => {
    if (root.dataset.profile && new URLSearchParams(location.search).get("from") === "profile") {
      for (const link of document.querySelectorAll("[data-home]")) {
        link.href = root.dataset.profile + link.search + link.hash;
      }
      document.querySelector(".translation").search = "?from=profile";
    }

    document.getElementById("theme").addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem(key, next); } catch { /* Private reading mode. */ }
    });

    const menu = document.querySelector(".contents");
    document.addEventListener("click", e => {
      if (!menu.contains(e.target) || e.target.closest("a")) menu.open = false;
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
    document.addEventListener("focusin", e => {
      if (!menu.contains(e.target)) menu.open = false;
    });
  });
})();
