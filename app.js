"use strict";
const byId = (id) => document.getElementById(id);
const element = (tag, text) =>
  Object.assign(document.createElement(tag), { textContent: text });

function focusSection(hash) {
  const section = hash ? byId(hash.slice(1)) : null;
  const target = section?.querySelector("h1, h2") || section;
  if (target) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
}

function navigateToSection(hash) {
  if (location.hash === hash)
    byId(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  else location.hash = hash;
}

function setupNavigation() {
  const nav = byId("site-nav");
  const menu = byId("menu-toggle");
  const narrow = matchMedia("(max-width: 850px)");
  function setMenu(open) {
    menu.hidden = !narrow.matches;
    nav.dataset.collapsed = String(narrow.matches && !open);
    menu.setAttribute("aria-expanded", String(open));
  }
  setMenu(false);
  narrow.addEventListener("change", () => setMenu(false));
  menu.addEventListener("click", () =>
    setMenu(menu.getAttribute("aria-expanded") !== "true"),
  );
  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (
      !link ||
      !narrow.matches ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    setMenu(false);
    if (link.getAttribute("href").startsWith("#")) {
      event.preventDefault();
      navigateToSection(link.hash);
      requestAnimationFrame(() => focusSection(link.hash));
    }
  });
  document
    .querySelector(".site-header")
    .addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menu.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
        menu.focus();
      }
    });
  const sections = [...nav.querySelectorAll('a[href^="#"]')].map((link) => [
    link,
    byId(link.hash.slice(1)),
  ]);
  if (!sections.length) return;
  let queued = false;
  function markSection() {
    queued = false;
    const boundary =
      document.querySelector(".site-header").getBoundingClientRect().bottom +
      100;
    const active = sections.findLast(
      ([, section]) => section.getBoundingClientRect().top <= boundary,
    );
    for (const entry of sections) {
      if (entry === active) entry[0].setAttribute("aria-current", "location");
      else entry[0].removeAttribute("aria-current");
    }
  }
  function requestMark() {
    if (!queued) requestAnimationFrame(markSection);
    queued = true;
  }
  window.addEventListener("scroll", requestMark, { passive: true });
  window.addEventListener("resize", requestMark);
  markSection();
}

function setupTheme() {
  const button = byId("theme-toggle");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === "dark" : system.matches;
  function sync() {
    button.setAttribute("aria-pressed", String(isDark()));
    button.textContent = isDark() ? "☼" : "◐";
    button.setAttribute("aria-label", "Dark theme");
    button.title = isDark() ? "Switch to light theme" : "Switch to dark theme";
  }
  function toggle() {
    root.dataset.theme = isDark() ? "light" : "dark";
    try {
      localStorage.setItem("portfolio-theme", root.dataset.theme);
    } catch {}
    sync();
  }
  button.hidden = false;
  button.addEventListener("click", toggle);
  system.addEventListener("change", sync);
  sync();
  return toggle;
}

function setupArchitecture() {
  const path = byId("flow-path");
  if (!path) return;
  const services = {
    storefront: [
      "React storefront",
      "React · Sends a request from the interface.",
    ],
    gateway: [
      "API gateway",
      "Express · Routes requests to the appropriate service.",
    ],
    order: [
      "Order service",
      "Node.js + PostgreSQL · Manages orders and their status.",
    ],
    product: [
      "Product service",
      "Node.js + MongoDB · Supplies catalog data and reserves tracked stock.",
    ],
    postgres: ["PostgreSQL", "Relational storage for accounts and orders."],
    support: [
      "Support chat",
      "Node.js · Routes order questions to verified order data and general questions to Gemini.",
    ],
    gemini: [
      "Gemini API",
      "Provides model responses for general support questions.",
    ],
  };
  const flows = [
    [
      "Place an order",
      ["order", "product", "postgres"],
      "The order service checks prices and reserves tracked stock through the product service before saving the order.",
    ],
    [
      "Ask about an order",
      ["support", "order", "postgres"],
      "Support retrieves verified order data through the order service.",
    ],
    [
      "Ask a general question",
      ["support", "gemini"],
      "Support forwards general questions to Gemini.",
    ],
  ];
  const container = byId("flow-controls");
  const info = byId("flow-node");
  const actions = byId("flow-actions");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let selected = 0;
  let timer;
  let nodes;
  function inspect(index) {
    const step = nodes[index];
    const [title, description] = services[step.dataset.service];
    info.hidden = false;
    info.replaceChildren(element("strong", title), element("p", description));
    nodes.forEach((node, i) =>
      node.setAttribute("aria-pressed", String(i === index)),
    );
  }
  const scenarios = flows.map(([label], i) => {
    const button = element("button", label);
    button.type = "button";
    button.className = "utility";
    button.addEventListener("click", () => render(i));
    return button;
  });
  function render(index) {
    clearInterval(timer);
    delete path.dataset.replaying;
    selected = index;
    info.hidden = true;
    scenarios.forEach((control, i) =>
      control.setAttribute("aria-pressed", String(i === index)),
    );
    const [, sequence, description] = flows[index];
    nodes = ["storefront", "gateway", ...sequence].map((id, i) => {
      const button = element("button", services[id][0]);
      button.type = "button";
      button.className = "utility";
      button.dataset.service = id;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        clearInterval(timer);
        delete path.dataset.replaying;
        nodes.forEach((node) => node.parentElement.classList.add("active"));
        inspect(i);
      });
      return button;
    });
    path.replaceChildren(
      ...nodes.map((node) => {
        const item = document.createElement("li");
        item.className = "active";
        item.append(node);
        return item;
      }),
    );
    byId("flow-summary").textContent = description;
  }
  function replay() {
    render(selected);
    if (reduced.matches) {
      inspect(0);
      return;
    }
    path.dataset.replaying = "true";
    nodes.forEach((node) => node.parentElement.classList.remove("active"));
    let index = 0;
    const advance = () => {
      nodes[index].parentElement.classList.add("active");
      inspect(index++);
      if (index === nodes.length) {
        clearInterval(timer);
        delete path.dataset.replaying;
      }
    };
    advance();
    timer = setInterval(advance, 480);
  }
  const play = element("button", "Replay flow");
  const reset = element("button", "Reset");
  for (const button of [play, reset]) {
    button.type = "button";
    button.className = "utility";
  }
  play.addEventListener("click", replay);
  reset.addEventListener("click", () => render(0));
  container.append(...scenarios);
  actions.append(play, reset);
  render(0);
}

function setupPalette(toggleTheme) {
  const trigger = byId("search-toggle");
  const dialog = byId("command-dialog");
  const input = byId("command-query");
  const results = byId("command-results");
  const home = document.body.dataset.home;
  const commands = [
    ["Go to home", home],
    ["View projects", home + "#projects"],
    ...JSON.parse(byId("project-commands").textContent),
    ["View experience", home + "#experience"],
    ["View technical skills", home + "#skills"],
    ["View education", home + "#education"],
    ["About", home + "#about"],
    ["Contact", home + "#contact"],
    ...[...document.querySelectorAll("[data-command]")]
      .filter(
        (link) =>
          link.hasAttribute("download") ||
          /^https:\/\/github\.com\/[^/]+\/?$/.test(link.href),
      )
      .map((link) => [
        link.hasAttribute("download") ? "Download Resume" : "Open GitHub",
        link.getAttribute("href"),
        link.hasAttribute("download"),
      ]),
    ["Toggle theme", null],
  ].filter(
    ([name], index, list) =>
      list.findIndex((entry) => entry[0] === name) === index,
  );
  let items = [];
  let selected = 0;
  let previousFocus;
  let destinationHash;
  function select(index, scroll) {
    if (!items.length) return;
    selected = (index + items.length) % items.length;
    items.forEach((item, i) =>
      i === selected
        ? item.setAttribute("aria-current", "true")
        : item.removeAttribute("aria-current"),
    );
    if (scroll) {
      items[selected].scrollIntoView({ block: "nearest" });
      byId("command-selection").textContent = items[selected].textContent;
    }
  }
  function render() {
    byId("command-selection").textContent = "";
    const query = input.value.trim().toLowerCase();
    items = commands
      .filter(([label]) => label.toLowerCase().includes(query))
      .map(([label, href, download]) => {
        const item = element(href ? "a" : "button", label);
        if (href) item.href = href;
        else item.type = "button";
        if (download) item.setAttribute("download", "");
        item.addEventListener("click", (event) => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
            return;
          if (!href) toggleTheme();
          else if (!download) {
            const target = new URL(item.href);
            const pathname = (url) => url.pathname.replace(/index\.html$/, "");
            if (
              target.hash &&
              target.origin === location.origin &&
              pathname(target) === pathname(location)
            ) {
              event.preventDefault();
              destinationHash = target.hash;
              navigateToSection(target.hash);
            }
          }
          dialog.close();
        });
        return item;
      });
    results.replaceChildren(
      ...items.map((item) => {
        const li = document.createElement("li");
        li.append(item);
        return li;
      }),
    );
    selected = 0;
    select(0, false);
    byId("command-empty").hidden = items.length > 0;
  }
  function open() {
    if (dialog.open || document.querySelector("dialog[open]")) return;
    previousFocus = document.activeElement;
    destinationHash = "";
    input.value = "";
    render();
    dialog.showModal();
    input.focus();
  }
  input.addEventListener("input", render);
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      select(selected + (event.key === "ArrowDown" ? 1 : -1), true);
    } else if (event.key === "Enter") {
      event.preventDefault();
      items[selected]?.click();
    }
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (destinationHash) focusSection(destinationHash);
    else previousFocus?.focus({ preventScroll: true });
  });
  window.addEventListener("keydown", (event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey &&
      event.key.toLowerCase() === "k" &&
      !document.querySelector("dialog[open]")
    ) {
      event.preventDefault();
      open();
    }
  });
  trigger.hidden = false;
  trigger.addEventListener("click", open);
}

function setupGallery() {
  const dialog = byId("gallery-dialog");
  if (!dialog) return;
  const shots = [...document.querySelectorAll("[data-gallery]")];
  const image = byId("gallery-image");
  const caption = byId("gallery-caption");
  const previous = byId("gallery-prev");
  const next = byId("gallery-next");
  let index;
  let opener;
  function show(position) {
    index = (position + shots.length) % shots.length;
    const shot = shots[index];
    image.hidden = false;
    image.src = shot.href;
    image.alt = shot.querySelector("img").alt;
    caption.textContent = image.alt;
    byId("gallery-position").textContent = index + 1 + " / " + shots.length;
  }
  image.addEventListener("error", () => {
    if (!dialog.open) return;
    image.hidden = true;
    caption.textContent = "Screenshot unavailable. Try opening it again.";
  });
  shots.forEach((shot, i) =>
    shot.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      opener = shot;
      show(i);
      dialog.showModal();
    }),
  );
  previous.hidden = next.hidden = shots.length < 2;
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
  });
  dialog.addEventListener("close", () =>
    opener?.focus({ preventScroll: true }),
  );
}

setupNavigation();
setupPalette(setupTheme());
setupArchitecture();
setupGallery();

if (navigator.clipboard?.writeText) {
  for (const example of document.querySelectorAll("[data-curl]")) {
    const copy = element("button", "Copy cURL");
    copy.className = "utility";
    copy.type = "button";
    const status = element("span", "");
    status.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(example.textContent);
        status.textContent = " Copied.";
      } catch {
        status.textContent = " Select and copy the example manually.";
      }
    });
    example.after(copy, status);
  }
}

function setupActivity() {
  const button = byId("load-updates");
  if (!button) return;
  const list = byId("repository-list");
  const status = byId("activity-status");
  const account = new URL(list.dataset.github).pathname
    .split("/")
    .filter(Boolean)[0];
  const dateFormat = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  button.hidden = false;
  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = "Checking public repositories…";
    try {
      const response = await fetch(
        "https://api.github.com/users/" +
          encodeURIComponent(account) +
          "/repos?per_page=100&sort=pushed",
        {
          signal: AbortSignal.timeout(8000),
        },
      );
      if (
        response.status === 429 ||
        (response.status === 403 &&
          response.headers.get("x-ratelimit-remaining") === "0")
      ) {
        status.textContent =
          "GitHub’s request limit was reached. You can still open the repositories above.";
        return;
      }
      if (!response.ok) throw new Error("GitHub request failed");
      const repositories = await response.json();
      let count = 0;
      for (const item of list.children) {
        const url = item.querySelector("a").href.toLowerCase();
        const repository = repositories.find(
          (repo) => repo.html_url?.toLowerCase() === url,
        );
        const date = repository?.pushed_at
          ? new Date(repository.pushed_at)
          : null;
        if (!date || !Number.isFinite(date.valueOf())) continue;
        const time = element("time", "Last pushed " + dateFormat.format(date));
        time.dateTime = date.toISOString();
        time.className = "repository-date";
        item.querySelector(".repository-date").replaceWith(time);
        count++;
      }
      status.textContent = count
        ? "Public repository dates updated."
        : "GitHub returned no dates for these repositories.";
    } catch {
      status.textContent =
        "Repository updates are unavailable. The links above still work.";
    } finally {
      button.disabled = false;
    }
  });
}

setupActivity();
