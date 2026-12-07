const featured = document.querySelector("#featured");
const collection = document.querySelector("#collection");
const filters = document.querySelector("#filters");
const results = document.querySelector("#results");
const dialog = document.querySelector("#project-dialog");
const detail = document.querySelector("#detail");
let lastTrigger;
let returnHash = "#projects";

function projectHash(project) {
  return "#project-" + encodeURIComponent(project.id);
}

function projectAtHash(hash) {
  return projects.find(project => projectHash(project) === hash);
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function artwork(project) {
  const preview = element("div", "preview");
  preview.style.backgroundColor = project.color || "#dbefad";
  if (project.image) {
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.imageAlt || "";
    image.loading = "lazy";
    preview.append(image);
  } else {
    preview.textContent = project.symbol || "✳";
    preview.setAttribute("aria-hidden", "true");
  }
  return preview;
}

function projectCard(project) {
  const card = element("article", "card");
  const body = element("div", "card-body");
  const link = element("a", "text-button", "View project ↗");
  link.href = projectHash(project);
  link.setAttribute("aria-label", "View " + project.title);
  link.setAttribute("aria-haspopup", "dialog");
  body.append(
    element("p", "eyebrow", project.category + (project.sample ? " · Sample" : "")),
    element("h3", "", project.title),
    element("p", "description", project.description),
    link
  );
  const cover = element("div", "card-cover");
  cover.append(artwork(project));
  if (project.previewNote) cover.append(element("p", "preview-note", project.previewNote));
  card.append(cover, body);
  return card;
}

function openProject(project) {
  dialog.scrollTop = 0;
  const heading = element("h2", "", project.title);
  heading.id = "detail-title";
  detail.replaceChildren(
    artwork(project),
    element("p", "eyebrow", project.category + (project.sample ? " · Sample" : "")),
    heading,
    element("p", "", project.description)
  );
  if (project.role) detail.append(element("h3", "", "My role"), element("p", "", project.role));
  if (project.note) detail.append(element("h3", "", "Build note"), element("p", "", project.note));
  if (project.stack?.length) {
    const list = element("ul", "skills");
    list.setAttribute("aria-label", "Technologies");
    list.append(...project.stack.map(technology => element("li", "", technology)));
    detail.append(element("h3", "", "Technologies"), list);
  }
  if (project.demoNote) detail.append(element("p", "demo-note", project.demoNote));
  for (const [label, url] of [[project.demoLabel || "Live demo", project.demo], ["Source code", project.source]]) {
    if (!url || !/^https?:\/\//i.test(url)) continue;
    const link = element("a", "text-button", label + " ↗");
    link.href = url;
    detail.append(link);
  }
  if (location.protocol !== "file:") {
    const share = element("button", "text-button", "Copy project link");
    share.type = "button";
    const feedback = element("p", "share-feedback", "");
    feedback.setAttribute("role", "status");
    share.addEventListener("click", async () => {
      feedback.textContent = "";
      try {
        await navigator.clipboard.writeText(location.href);
        feedback.textContent = "Project link copied.";
      } catch {
        feedback.textContent = "Copy the project link from your browser’s address bar.";
      }
    });
    detail.append(share, feedback);
  }
  if (!dialog.open) dialog.showModal();
}

function syncProject(event) {
  const project = projectAtHash(location.hash);
  if (!project) {
    if (dialog.open) dialog.close();
    return;
  }
  if (!dialog.open) {
    const previousHash = event ? new URL(event.oldURL).hash : "";
    returnHash = previousHash && !projectAtHash(previousHash) ? previousHash : "#projects";
    const active = document.activeElement;
    lastTrigger = active?.getAttribute("href") === projectHash(project) ? active : null;
  }
  openProject(project);
}

function showCollection(category) {
  const visible = projects.filter(project => category === null || project.category === category);
  collection.replaceChildren(...visible.map(projectCard));
  results.textContent = visible.length + (visible.length === 1 ? " project shown" : " projects shown");
}

for (const category of [null, ...new Set(projects.map(project => project.category))]) {
  const button = element("button", "filter", category ?? "All");
  button.type = "button";
  button.setAttribute("aria-pressed", String(category === null));
  button.addEventListener("click", () => {
    for (const filter of filters.children) filter.setAttribute("aria-pressed", String(filter === button));
    showCollection(category);
  });
  filters.append(button);
}

const featuredProjects = projects.filter(project => project.featured);
featured.closest("section").hidden = featuredProjects.length === 0;
featured.replaceChildren(...featuredProjects.map(projectCard));
showCollection(null);
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  if (projectAtHash(location.hash)) location.replace(returnHash);
  lastTrigger?.focus({ preventScroll: true });
  lastTrigger = null;
});
window.addEventListener("hashchange", syncProject);
syncProject();
const portrait = document.querySelector(".portrait");
portrait.addEventListener("load", () => { portrait.hidden = false; }, { once: true });
portrait.src = portrait.dataset.src;

const flowControls = document.querySelector(".flow-controls");
const flowPath = document.querySelector("#flow-path");
const flowSummary = document.querySelector("#flow-summary");
const flows = {
  checkout: {
    services: ["Order service", "Product service"],
    summary: "The order service checks catalog prices and reserves tracked stock before saving the order."
  },
  support: {
    services: ["Support chat", "Order service"],
    summary: "The support chat calls the order service for verified status before answering."
  },
  general: {
    services: ["Support chat", "Gemini API"],
    summary: "The support chat sends general questions to Gemini."
  }
};

for (const button of flowControls.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const flow = flows[button.dataset.flow];
    for (const control of flowControls.querySelectorAll("button")) {
      control.setAttribute("aria-pressed", String(control === button));
    }
    const steps = ["React storefront", "API gateway", ...flow.services];
    flowPath.replaceChildren(...steps.map(step => element("li", "flow-step", step)));
    flowSummary.textContent = flow.summary;
  });
}
