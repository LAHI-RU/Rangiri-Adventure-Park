// Run before the header paints, including when the root redirects to Views/index.html.
(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const navigation = performance.getEntriesByType("navigation")[0]?.type;
  const pages = new URL("./", location.href).href;
  const internal = navigation !== "reload" && document.referrer.startsWith(pages);

  function showLoader(minimum) {
    if (reducedMotion.matches || document.querySelector(".park-loader")) return;

    const loader = document.createElement("div");
    loader.className = "park-loader";
    loader.setAttribute("role", "status");
    const canoe = new Image();
    canoe.alt = "Loading Rangiri Adventure Park";
    loader.append(canoe);

    const events = new AbortController();
    const options = { once: true, signal: events.signal };
    const remove = () => {
      events.abort();
      clearTimeout(timeout);
      loader.remove();
    };

    // Recover even if navigation is cancelled or an asset stalls.
    const timeout = setTimeout(remove, 3200);
    canoe.addEventListener("error", remove, options);
    window.addEventListener("pagehide", remove, options);
    window.addEventListener("keydown", remove, options);
    window.addEventListener("pointerdown", remove, options);
    canoe.src = "../Assets/Vectors/canoe-loader.svg";
    document.body.prepend(loader);

    // Only the incoming page fades out on load.
    if (!minimum) return;
    const started = performance.now();
    window.addEventListener("load", () => {
      const remaining = Math.max(0, minimum - (performance.now() - started));
      loader.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: remaining, duration: 180, fill: "forwards"
      }).onfinish = remove;
    }, options);
  }

  if (navigation !== "back_forward") showLoader(internal ? 400 : 1100);

  // Show feedback while waiting for the next document, without delaying the link.
  window.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    if (!link.href.startsWith(pages) || !link.pathname.endsWith(".html") ||
        link.pathname === location.pathname) return;
    showLoader();
  });
})();
