const menu = document.querySelector(".toggle");
const nav = document.querySelector("#navigation");

// Reserve the actual header height as the logo and navigation change size.
const hero = document.querySelector(".hero");
if (hero) {
  const header = document.querySelector("header");
  new ResizeObserver(() => {
    hero.style.setProperty("--header-height", header.getBoundingClientRect().height + "px");
  }).observe(header);

  // Shift only the photograph. Leave the headline and carousel controls stationary.
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let touchStart;
  hero.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch") touchStart = event.clientX;
  });
  hero.addEventListener("pointermove", event => {
    if (reducedMotion.matches || !event.isPrimary) return;
    const bounds = hero.getBoundingClientRect();
    let x = 1 - 2 * (event.clientX - bounds.left) / bounds.width;
    let y = 1 - 2 * (event.clientY - bounds.top) / bounds.height;
    if (event.pointerType === "touch") {
      x = Math.max(-1, Math.min(1, (event.clientX - touchStart) / 80));
      y = 0;
    }
    hero.querySelector(".current").style.setProperty("--pan", `${x}% ${y}%`);
  });
  function centerPhoto() {
    hero.querySelector(".current").style.removeProperty("--pan");
  }
  hero.addEventListener("pointerleave", centerPhoto);
  hero.addEventListener("pointercancel", centerPhoto);
}

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (event.target !== menu && !nav.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(max-width: 1000px)").addEventListener("change", () => setMenu(false));

// Keep the direct chat link usable while the tawk.to widget loads or if it is blocked.
const whatsapp = document.querySelector(".whatsapp-chat");
if (whatsapp) {
  const widget = "6b332956a594d7443f2e4e03/1kavtiv5g";
  const chat = document.createElement("a");
  chat.className = "ai-chat";
  chat.href = `https://tawk.to/chat/${widget}?layout=modern`;
  chat.target = "_blank";
  chat.rel = "noopener noreferrer";
  chat.title = "Chat with the park’s AI assistant";
  chat.setAttribute("aria-label", chat.title);
  whatsapp.before(chat);

  const tawk = window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  tawk.onLoad = () => {
    if (tawk.isChatMaximized()) chat.hidden = true;
    else tawk.hideWidget();

    chat.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      tawk.showWidget();
      tawk.maximize();
    });
  };
  tawk.onChatMaximized = () => { chat.hidden = true; };
  tawk.onChatMinimized = () => {
    tawk.hideWidget();
    chat.hidden = false;
    chat.focus({ preventScroll: true });
  };

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://embed.tawk.to/${widget}`;
  script.crossOrigin = "anonymous";
  document.head.append(script);
}

// Photos share button, keyboard and touch controls.
function connectControls(container, move) {
  container.querySelector(".previous").addEventListener("click", () => move(-1));
  container.querySelector(".next").addEventListener("click", () => move(1));
  container.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });

  let start;
  container.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  container.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx > 0 ? -1 : 1);
    start = null;
  });
}

document.querySelectorAll(".carousel").forEach(carousel => {
  const slides = [...carousel.querySelectorAll("img")];
  const interval = Number(carousel.dataset.interval);
  let current = 0;
  let timer;
  const dots = slides.map((slide, index) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Show " + slide.alt);
    button.addEventListener("click", () => show(index));
    carousel.querySelector(".dots").append(button);
    return button;
  });

  function scheduleNext() {
    clearTimeout(timer);
    if (interval > 0 && !document.hidden) timer = setTimeout(() => show(current + 1), interval);
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = current === i;
      if (!active) slide.style.removeProperty("--pan");
      slide.classList.toggle("current", active);
      slide.setAttribute("aria-hidden", String(!active));
      dots[i].setAttribute("aria-pressed", String(active));
    });
    scheduleNext();
  }
  if (interval > 0) document.addEventListener("visibilitychange", scheduleNext);
  show(0);
  connectControls(carousel, step => show(current + step));
});

document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector(".dismiss").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

const details = document.querySelector("#activity-detail");
document.querySelectorAll(".activity").forEach(card => {
  card.addEventListener("click", () => {
    details.querySelector("h2").textContent = card.querySelector("span").textContent;
    details.querySelector("img").src = card.querySelector("img").src;
    details.querySelector("p").textContent = card.dataset.description;
    details.showModal();
    details.scrollTop = 0;
  });
});

const video = document.querySelector("#video");
if (video) {
  const frame = video.querySelector("iframe");
  document.querySelector(".watch").addEventListener("click", event => {
    event.preventDefault();
    frame.src = "https://www.youtube-nocookie.com/embed/rv1VmoDAiHM?autoplay=1";
    video.showModal();
  });
  video.addEventListener("close", () => frame.removeAttribute("src"));
}

const lightbox = document.querySelector("#lightbox");
if (lightbox) {
  const filters = document.querySelectorAll(".filters button");
  const photos = [...document.querySelectorAll(".thumb")];
  let visible = photos;
  let current = 0;

  filters.forEach((filter, index) => {
    filter.addEventListener("click", () => {
      filters.forEach(option => option.setAttribute("aria-pressed", String(option === filter)));
      photos.forEach(photo => {
        photo.hidden = index !== 0 && photo.dataset.group !== filter.textContent;
      });
      visible = photos.filter(photo => !photo.hidden);
    });
  });

  function showPhoto(index) {
    current = (index + visible.length) % visible.length;
    const photo = visible[current].querySelector("img");
    lightbox.querySelector("img").src = photo.dataset.full || photo.src;
    lightbox.querySelector("span").textContent = photo.alt + " · " + (current + 1) + " / " + visible.length;
  }
  photos.forEach(photo => {
    photo.addEventListener("click", () => {
      showPhoto(visible.indexOf(photo));
      lightbox.showModal();
    });
  });
  connectControls(lightbox, step => showPhoto(current + step));
}
