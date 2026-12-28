// Run before the header paints, including when the root redirects to Views/index.html.
(() => {
  const navigation = performance.getEntriesByType("navigation")[0]?.type;
  if (navigation === "back_forward") return;

  const key = "rangiri:visited";
  try {
    if (navigation !== "reload" && sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage may be disabled. Still skip links between the park's pages.
    const pages = new URL("./", location.href).href;
    if (navigation !== "reload" && document.referrer.startsWith(pages)) return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const loader = document.createElement("div");
  loader.className = "park-loader";
  loader.setAttribute("role", "status");
  const canoe = new Image();
  canoe.alt = "Loading Rangiri Adventure Park";
  canoe.src = "../Assets/Vectors/canoe-loader.svg";
  loader.append(canoe);
  document.body.prepend(loader);

  const events = new AbortController();
  const options = { once: true, signal: events.signal };
  const remove = () => {
    events.abort();
    clearTimeout(timeout);
    loader.remove();
  };

  // Allow one paddle stroke on fast loads, but never wait indefinitely for assets.
  const timeout = setTimeout(remove, 3200);
  const started = performance.now();
  window.addEventListener("load", () => {
    const remaining = Math.max(0, 1100 - (performance.now() - started));
    loader.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: remaining, duration: 180, fill: "forwards"
    }).onfinish = remove;
  }, options);
  canoe.addEventListener("error", remove, options);
  window.addEventListener("pagehide", remove, options);
  window.addEventListener("keydown", remove, options);
  loader.addEventListener("pointerdown", remove, options);
})();
