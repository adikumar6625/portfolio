const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const projects = vm.runInNewContext(
  fs.readFileSync(path.join(root, "src/projects.js"), "utf8") + "\nprojects;",
);
const config = vm.runInNewContext(
  fs.readFileSync(path.join(root, "src/config.js"), "utf8") + "\nprofile;",
);
const stage = process.argv.includes("--stage");
const output = stage ? path.join(root, "dist") : root;
if (stage) config.resume = config.publicResume;
else if (!fs.existsSync(path.join(root, config.resume || "")) || !config.resume)
  config.resume = config.publicResume;
const siteUrl = process.env.PORTFOLIO_SITE_URL || config.siteUrl;
if (siteUrl) {
  const base = new URL(siteUrl);
  if (
    base.protocol !== "https:" ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new Error(
      "The production URL must be an HTTPS base URL without credentials, a query, or a fragment.",
    );
  }
  config.siteUrl = base.href.replace(/\/?$/, "/");
}
if (stage && fs.existsSync(output)) {
  const entry = fs.lstatSync(output);
  if (
    entry.isSymbolicLink() ||
    !entry.isDirectory() ||
    path.dirname(fs.realpathSync(output)) !== fs.realpathSync(root) ||
    !fs.existsSync(path.join(output, ".nojekyll"))
  )
    throw new Error("dist is not an existing portfolio build directory.");
  fs.rmSync(output, { recursive: true });
}
const publicAssets = new Set([
  "src/style.css",
  "visuals/cinematic.css",
  "src/app.js",
  "images/favicon.svg",
  "visuals/generated/motion.min.js",
  "visuals/generated/scenes.min.js",
  "visuals/generated/gsap-LICENSE.txt",
  "visuals/generated/three-LICENSE.txt",
]);
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const save = (name, text) => {
  const file = path.join(output, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, name.endsWith(".html") ? text.replace(/^[ \t]+$/gm, "") : text);
};
if (stage) save(".nojekyll", "");
const bootTheme = fs
  .readFileSync(path.join(root, "scripts/theme-init.js"), "utf8")
  .trim();
const section = (id, label, title, content) =>
  `<section class="section" id="${id}" aria-labelledby="${id}-title">
      <header class="section-title">
        <p class="label">${label}</p>
        <h2 id="${id}-title">${title}</h2>
      </header>
      ${content}
    </section>\n`;
const badges = (items) => `
  <ul class="badges">
    ${items.map((item) => `<li>${escape(item)}</li>`).join("\n    ")}
  </ul>`;
const metrics = (items, name = "Project figures") =>
  `<dl class="metrics" aria-label="${name}">
      ${items.map(([value, label]) => `
        <div>
          <dt>${escape(label)}</dt>
          <dd>${escape(value)}</dd>
        </div>`).join("\n")}
    </dl>`;
const contact = (key, label, cls = "") => {
  const value = config[key];
  if (!value) return "";
  const url = key === "email" ? "mailto:" + value : value;
  return `<a class="${cls}" data-command href="${escape(url)}"${key === "resume" ? " download" : ""}>${label}</a>`;
};
function optimizedImage(src) {
  const webp = src.replace(/\.png$/, ".webp");
  return fs.existsSync(path.join(root, webp)) ? webp : src;
}
function image(asset, prefix = "") {
  const [src, alt] = asset;
  const variant = optimizedImage(src);
  publicAssets.add(variant);
  const png = src.endsWith(".png")
    ? fs.readFileSync(path.join(root, src))
    : null;
  const dimensions = png
    ? [png.readUInt32BE(16), png.readUInt32BE(20)]
    : asset.slice(2, 4);
  if (!dimensions[0] || !dimensions[1])
    throw new Error("Add image dimensions for " + src);
  const [width, height] = dimensions;
  return `<img src="${prefix}${variant}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
}
function links(project, caseLink = false) {
  return `<div class="links">
      ${caseLink ? `<a class="button" href="projects/${project.id}/index.html">Case study <span aria-hidden="true">↗</span></a>` : ""}
      <a href="${escape(project.source)}">GitHub</a>
      ${project.demo ? `<a href="${escape(project.demo)}">${escape(project.demoLabel || "Live demo")}</a>` : ""}
    </div>`;
}
const evaluation = metrics(
  projects[1].metrics,
  "Documented linear regression evaluation",
);
const modelFigure = `<figure class="model-figure">
    <figcaption>Technical illustration · Model evaluation</figcaption>
    ${evaluation}
    <p>Seven inputs → standardized features → predicted score</p>
  </figure>`;
function card(project) {
  const featured = project.id === "nexus";
  const visual = project.images
    ? `<figure class="project-image ${project.id}">
        <div class="project-shot">
          ${image(project.images[0])}
        </div>
        <figcaption>${escape(project.images[0][1])}</figcaption>
      </figure>`
    : project.id === "report-card"
      ? modelFigure
      : "";
  const notes = `
    <ul class="highlights">
      ${project.highlights.map((line) => `<li>${escape(line)}</li>`).join("\n")}
    </ul>
    ${badges(project.stack)}
    ${featured ? '<a class="architecture-link" href="#nexus-flow">Explore the architecture ↓</a>' : ""}
  `;
  return `<article class="project-card ${featured ? "flagship" : ""}" id="project-${project.id}">
      <div class="project-copy">
        <header>
          <p class="label">${featured ? "Flagship project · " : ""}${escape(project.category)}</p>
          <h4>${escape(project.title)}</h4>
          <p class="subtitle">${escape(project.subtitle)}</p>
        </header>
        <p>${escape(project.intro)}</p>
        ${project.metrics && project.images ? metrics(project.metrics) : ""}${links(project, true)}${featured ? "" : notes}
      </div>
      ${visual}${featured ? `<div class="project-notes">${notes}</div>` : ""}
    </article>`;
}
function page({
  title,
  description,
  prefix = "",
  slug = "",
  content,
  home = false,
}) {
  const absolute =
    config.siteUrl && new URL(slug, config.siteUrl.replace(/\/?$/, "/")).href;
  const selectedProject = projects.find(
    (project) => slug === "projects/" + project.id + "/",
  );
  const socialAsset = home
    ? "images/portrait-paper.png"
    : selectedProject.images?.[0]?.[0];
  const socialAlt = home
    ? "Portrait of Aditya Kumar"
    : selectedProject.images?.[0]?.[1];
  if (absolute && socialAsset) publicAssets.add(socialAsset);
  const socialImage =
    absolute && socialAsset
      ? new URL(socialAsset, config.siteUrl.replace(/\/?$/, "/")).href
      : "";
  const graph = home
    ? [
        {
          "@type": "Person",
          name: "Aditya Kumar",
          jobTitle: "Software Developer",
          sameAs: [config.github, config.linkedin].filter(Boolean),
        },
        {
          "@type": "WebSite",
          name: "Aditya Kumar — Portfolio",
          ...(absolute ? { url: absolute } : {}),
        },
      ]
    : [
        {
          "@type": "SoftwareSourceCode",
          name: title.split(" | ")[0],
          description,
          codeRepository: selectedProject.source,
        },
      ];
  const nav = [
    ["projects", "Work"],
    ["experience", "Experience"],
    ["skills", "Skills"],
    ["about", "About"],
    ["contact", "Contact"],
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#f7f3e9" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111713" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="${home ? "website" : "article"}">
<meta name="twitter:card" content="${socialImage ? "summary_large_image" : "summary"}">
${socialImage ? `<meta property="og:image" content="${escape(socialImage)}">
  <meta name="twitter:image" content="${escape(socialImage)}">
  <meta property="og:image:alt" content="${escape(socialAlt)}">
  <meta name="twitter:image:alt" content="${escape(socialAlt)}">` : ""}
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
${absolute ? `<link rel="canonical" href="${escape(absolute)}"><meta property="og:url" content="${escape(absolute)}">` : ""}
<link rel="icon" href="${prefix}images/favicon.svg" type="image/svg+xml">
<script>${bootTheme}</script>
<link rel="preload" href="${prefix}fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefix}fonts/instrument-serif-latin-400-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}src/style.css">
<link rel="stylesheet" href="${prefix}visuals/cinematic.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c")}</script>
<script type="application/json" id="project-commands">${JSON.stringify(projects.map((project) => ["Open " + project.title, prefix + "projects/" + project.id + "/index.html"])).replaceAll("<", "\\u003c")}</script>
<script defer src="${prefix}src/app.js"></script>
<script defer src="${prefix}visuals/generated/motion.min.js" data-scenes="${prefix}visuals/generated/scenes.min.js"></script>
</head>
<body data-home="${prefix}index.html">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap nav-inner">
<a class="brand" data-command href="${home ? "#top" : prefix + "index.html"}" aria-label="Go to home"><span>AK</span> Aditya Kumar</a>
<button id="menu-toggle" class="utility" type="button" aria-expanded="false" aria-controls="site-nav" hidden>Menu</button>
<nav id="site-nav" aria-label="Main navigation">
  ${nav.map(([id, name]) => `
    <a data-command href="${home ? "" : prefix + "index.html"}#${id}">${name}</a>
  `).join("\n")}
  ${config.resume ? `
    <a href="${prefix}${escape(config.resume)}" download data-command>Resume</a>
  ` : ""}
</nav>
<div class="utilities">
  <button class="utility" id="search-toggle" type="button" aria-label="Search portfolio" hidden><span aria-hidden="true">⌕</span></button>
  <button class="utility" id="theme-toggle" type="button" aria-label="Toggle dark theme" aria-pressed="false" hidden>◐</button>
</div>
</div></header>
<main id="main" class="wrap" tabindex="-1">
  ${content}
</main>
<footer class="wrap footer">
  <a href="${home ? "#top" : prefix + "index.html"}">${home ? "Back to top ↑" : "Back to portfolio ↗"}</a>
</footer>
<dialog id="command-dialog" aria-labelledby="command-title">
  <div class="dialog-head">
    <h2 id="command-title">Search portfolio</h2>
    <form method="dialog">
      <button type="submit" class="utility" aria-label="Close search">×</button>
    </form>
  </div>
  <label for="command-query" class="sr-only">Find a page or action</label>
  <input id="command-query" type="search" placeholder="Find a page or action" autocomplete="off">
  <p class="label" id="command-help">↑ ↓ to move · Enter to open · Esc to close</p>
  <ul id="command-results"></ul>
  <p id="command-selection" class="sr-only" role="status"></p>
  <p id="command-empty" role="status" hidden>No matching commands.</p>
</dialog>
</body></html>\n`;
}
const architecture = `<div class="architecture">
    <div class="architecture-head">
      <p>Request-flow simulation</p>
      <div id="flow-controls" class="links"></div>
    </div>
    <div class="scene exhibit-scene nexus-scene" data-scene="nexus" aria-hidden="true">
      <div class="scene-grid"></div>
      <div class="network-fallback">
        <span>Storefront</span>
        <span>Gateway</span>
        <span>Services</span>
        <span>Data</span>
      </div>
    </div>
    <ol id="flow-path" class="flow-path">
      <li>React storefront</li>
      <li>API gateway</li>
      <li>Order service</li>
      <li>Product service</li>
      <li>PostgreSQL</li>
    </ol>
    <div class="flow-detail">
      <p id="flow-summary" role="status">The order service checks prices and reserves tracked stock through the product service before saving the order.</p>
      <div id="flow-node" aria-live="polite" hidden></div>
    </div>
    <div id="flow-actions" class="links"></div>
    <p class="architecture-index">Services: Auth · Product · Order · Support chat. Data and providers: PostgreSQL · MongoDB · Gemini API.</p>
    <noscript>
      <p>Support queries use the Order service for verified order status or Gemini for general questions.</p>
    </noscript>
  </div>`;
const skillGroups = [
  ["Languages", "C++ · C · Python · JavaScript", "report-card"],
  ["Frontend", "HTML · CSS · React · Three.js", "nearest-reel"],
  ["Backend", "Node.js · Express · FastAPI · Flask", "nexus"],
  ["Databases", "PostgreSQL · MongoDB", "nexus"],
  [
    "Data science",
    "NumPy · Pandas · Matplotlib · Jupyter Notebook",
    "report-card",
  ],
  [
    "Machine learning",
    "Scikit-learn · Linear regression · TF-IDF · Cosine similarity",
    "report-card",
  ],
  ["AI & authentication", "Google Gemini API · JWT authentication", "nexus"],
  [
    "Tools & DevOps",
    "Git · GitHub · Docker · Docker Compose · VS Code",
    "nexus",
  ],
  ["Cloud deployment", "Render · Vercel", "nexus"],
  ["Architecture", "REST APIs · Microservices · API gateway", "nexus"],
];
const portrait = optimizedImage("images/portrait-paper.png");
publicAssets.add(portrait);
const hero = `<section id="top" class="hero">
    <div class="hero-copy">
      <div class="hero-profile">
        <img src="${portrait}" alt="" width="64" height="64">
        <p class="hero-name">Aditya Kumar</p>
      </div>
      <h1><span>Building scalable</span><em>systems in motion.</em></h1>
      <p class="identity">Software Developer · Backend Engineering · Applied ML</p>
      <p class="lede">Computer Science undergraduate at BIT Mesra with hands-on experience building microservices, REST APIs, full-stack applications, and machine learning systems.</p>
      <div class="links">
        <a class="button" href="#projects">Explore my work <span aria-hidden="true">↘</span></a>
        ${contact("resume", "Download Resume", "button secondary")}
      </div>
      <div class="links social">
        ${contact("github", "GitHub")}${contact("linkedin", "LinkedIn")}${contact("email", "Email")}
      </div>
    </div>
    <figure class="core-panel">
      <div class="scene core-scene" data-scene="core" aria-hidden="true">
        <div class="scene-grid"></div>
        <div class="fallback-core" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <b></b>
        </div>
      </div>
      <figcaption><span>Engineering core</span><button class="utility" id="scene-toggle" type="button" aria-label="Interactive 3D" aria-pressed="false" hidden>3D off</button><span id="scene-status" class="sr-only" role="status"></span></figcaption>
    </figure>
  </section>`;
const internship = `<article class="experience">
    <header class="experience-heading">
      <p class="label"><time datetime="2026-08">August</time>–<time datetime="2026-10">October 2026</time></p>
      <h3>Software Development Intern</h3>
      <p class="subtitle">EasyToFind Edu Pvt. Ltd.</p>
    </header>
    <div class="experience-details">
      <ul class="highlights">
        <li>Developed a hostel discovery, booking, and management platform.</li>
        <li>Implemented nearby hostel search and worked on bookings and reviews.</li>
        <li>Contributed owner and admin features, including listing approvals.</li>
      </ul>
      ${badges(["Node.js", "MongoDB", "REST APIs"])}
    </div>
    ${metrics([["50", "Internship REST endpoints"]])}
  </article>`;
const education = `<div class="education">
    <article>
      <p class="label">2024–2028 · Expected</p>
      <h3>Birla Institute of Technology, Mesra</h3>
      <p>B.Tech. in Computer Science and Engineering</p>
      <p><strong><span class="sr-only">9.45</span><span data-count="9.45" aria-hidden="true">9.45</span>/10</strong> CGPA</p>
      <p>Coursework: Data Structures &amp; Algorithms, Object-Oriented Programming, Data Analysis, and Computer Networks.</p>
      <h3>Delhi Public School, Lagma</h3>
      <p>Class XII, CBSE · 2023 · 92.2%</p>
    </article>
    <article>
      <h3>Achievements</h3>
      <ul class="highlights">
        <li><span class="sr-only">500</span><span data-count="500" aria-hidden="true">500</span>+ data structures and algorithms problems solved</li>
        <li>Participated in HackOn with Amazon 6.0 and Smart India Hackathon 2025.</li>
        <li>Took part in the college Athletic Meet and CPL in 2025 and 2026.</li>
      </ul>
    </article>
  </div>`;
const activity = `<ul class="activity-list" id="repository-list" data-github="${escape(config.github)}">
    ${projects.map((p) => `<li><a href="${escape(p.source)}">${escape(p.title)}</a><span>${escape(p.subtitle)}</span><span class="repository-date" hidden></span></li>`).join("\n")}
  </ul>
  <div class="links">
    <a href="${escape(config.github)}">View GitHub profile ↗</a>
    ${config.codingProfiles.map(({ name, url }) => `<a href="${escape(url)}">${escape(name)}</a>`).join("\n")}
    <button class="utility" id="load-updates" type="button" hidden>Check repository updates</button>
  </div>
  <p id="activity-status" role="status"></p>`;
const nexusMetrics = projects.find((project) => project.id === "nexus").metrics;
const homeContent =
  hero + "\n" +
  section(
    "highlights",
    "Engineering highlights",
    "The work in numbers",
    metrics(
      [
        ["9.45/10", "Academic CGPA"],
        ["50", "Internship REST endpoints"],
        [nexusMetrics[0][0], "Nexus services"],
        [nexusMetrics[1][0], "Nexus application endpoints"],
        [String(projects.length), "Selected projects"],
        ["2028", "Expected graduation"],
      ],
      "Engineering highlights",
    ),
  ) +
  section(
    "projects",
    "Backend, full stack &amp; applied ML",
    "Selected projects",
    `
      <div class="project-group">
        <h3 class="project-group-title">Major projects</h3>
        <div class="bento">
          ${projects.filter((project) => project.scope === "major").map(card).join("\n")}
        </div>
      </div>
      <div class="project-group">
        <h3 class="project-group-title">Minor projects</h3>
        <div class="bento">
          ${projects.filter((project) => project.scope === "minor").map(card).join("\n")}
        </div>
      </div>`,
  ) +
  section("nexus-flow", "Architecture explorer", "Inside Nexus", architecture) +
  section("experience", "Internship", "Professional experience", internship) +
  section(
    "skills",
    "Languages, frameworks &amp; tools",
    "Technical skills",
    `<div class="skills-exhibit">
        <div class="scene exhibit-scene" data-scene="skills" aria-hidden="true">
          <div class="scene-grid"></div>
          <div class="network-fallback">
            <span>Languages</span>
            <span>Architecture</span>
            <span>Machine learning</span>
            <span>Deployment</span>
          </div>
        </div>
        <div class="exhibit-controls links" data-exhibit-controls="skills" hidden>
          <button class="utility" type="button" data-choice="nexus" data-description="Nexus connects frontend, backend, databases, AI, deployment, and service architecture." aria-pressed="true">Nexus</button>
          <button class="utility" type="button" data-choice="report" data-description="Report Card connects Python, data science, regression, backend APIs, and databases." aria-pressed="false">Report Card</button>
          <button class="utility" type="button" data-choice="reel" data-description="Nearest Reel connects Python and JavaScript, frontend, backend APIs, and recommendation techniques." aria-pressed="false">Nearest Reel</button>
        </div>
        <p class="exhibit-summary" data-exhibit-summary role="status">Nexus connects frontend, backend, databases, AI, deployment, and service architecture.</p>
        <div class="skill-grid" data-skill-grid>
          ${skillGroups.map(([name, tools, id], index) => {
            const project = projects.find((item) => item.id === id);
            return `
              <article data-skill-index="${index}">
                <h3>${name}</h3>
                <p>${tools}</p>
                <a href="projects/${id}/index.html">${escape(project.title)} <span aria-hidden="true">↗</span></a>
              </article>`;
          }).join("\n")}
        </div>
      </div>`,
  ) +
  section("education", "Education & achievements", "At BIT Mesra", education) +
  section(
    "about",
    "About me",
    "How I approach a build",
    '<p class="lede">I’m a computer science undergraduate who enjoys working out how an application should store data, expose it through an API, and explain what it does to the person using it. My projects span commerce services, student score prediction, and movie recommendations.</p>',
  ) +
  section("activity", "Developer activity", "Selected repositories", activity) +
  section(
    "contact",
    "Contact",
    "Let’s talk software",
    `
      <p class="lede">I’m interested in software engineering internships and conversations about backend systems and applied machine learning.</p>
      <div class="links">
        ${contact("github", "GitHub", "button")}${contact("linkedin", "LinkedIn", "button secondary")}${contact("email", "Email", "button secondary")}${contact("resume", "Download Resume", "button secondary")}
      </div>`,
  );
save(
  "index.html",
  page({
    title:
      "Aditya Kumar — Software Developer | Backend Engineering & Applied AI",
    description:
      "Aditya Kumar’s engineering portfolio. Explore backend systems, full-stack projects, applied machine learning, and internship experience.",
    content: homeContent,
    home: true,
  }),
);
for (const project of projects) {
  const prefix = "../../";
  const gallery = project.images
    ? `<section class="section">
        <h2>Screenshots</h2>
        <div class="gallery">
          ${project.images.map((asset) => `<figure><a data-gallery href="${prefix}${optimizedImage(asset[0])}">${image(asset, prefix)}</a><figcaption>${escape(asset[1])}</figcaption></figure>`).join("\n")}
        </div>
        <dialog id="gallery-dialog" aria-label="Project screenshot viewer">
          <div class="dialog-head">
            <p id="gallery-position" role="status"></p>
            <form method="dialog">
              <button class="utility" aria-label="Close screenshot">×</button>
            </form>
          </div>
          <figure>
            <img id="gallery-image" src="${prefix}${optimizedImage(project.images[0][0])}" alt="" loading="lazy" hidden>
            <figcaption id="gallery-caption"></figcaption>
          </figure>
          <div class="links">
            <button class="utility" id="gallery-prev">Previous</button>
            <button class="utility" id="gallery-next">Next</button>
          </div>
        </dialog>
      </section>`
    : "";
  const visual =
    project.id === "report-card"
      ? modelFigure
      : project.id === "nearest-reel"
        ? `<figure class="model-figure">
            <figcaption>Illustrative example · Vector similarity</figcaption>
            <svg viewBox="0 0 260 130" role="img" aria-label="Two movie vectors. Movie A is closer in direction to the taste profile than Movie B.">
              <path d="M22 108H248M22 108V12" stroke="currentColor" fill="none" opacity=".3"/>
                <path d="M22 108L207 36" stroke="currentColor" stroke-width="3"/>
                  <path d="M22 108L209 62" stroke="currentColor" stroke-dasharray="4 3" stroke-width="3"/>
                    <path d="M22 108L78 23" stroke="currentColor" opacity=".5" stroke-width="3"/>
                      <g fill="currentColor" font-size="11">
                        <text x="147" y="28">Taste profile</text>
                        <text x="211" y="64">A</text>
                        <text x="82" y="23">B</text>
                      </g>
                    </svg>
                    <p>Movie A ranks higher in this illustration because its vector points closer to the taste profile. This example uses conceptual vectors.</p>
                  </figure>`
        : "";
  const exhibit =
    project.id === "report-card"
      ? `<section class="section exhibit" id="regression-exhibit" aria-labelledby="regression-title">
          <header class="section-title">
            <p class="label">Report Card · Illustrative example</p>
            <h2 id="regression-title">What a regression slope tells you</h2>
          </header>
          <p class="lede">Change the slope to see how predictions move relative to example observations. This illustration does not change or retrain the Report Card model.</p>
          <div class="regression-fallback">
            <p><strong>Predicted score = intercept + slope × feature value.</strong></p>
            <p>The slope describes how much the predicted score changes when the feature increases by one unit. A residual is the difference between the observed and predicted score.</p>
          </div>
          <canvas class="regression-canvas" hidden role="img" aria-label="Illustrative regression plot with nine sample observations and an adjustable fitted line."></canvas>
          <div class="regression-controls" hidden>
            <div class="regression-heading">
              <label for="regression-slope">Illustrative slope</label>
              <output for="regression-slope">6.8 points per unit</output>
            </div>
            <input id="regression-slope" type="range" min="2" max="10" step=".1" value="6.8">
            <label class="residuals"><input type="checkbox" checked> Show residuals</label>
          </div>
        </section>`
      : project.id === "nearest-reel"
        ? `<section class="section exhibit" aria-labelledby="reel-map-title">
            <header class="section-title">
              <p class="label">Nearest Reel · Illustrative example</p>
              <h2 id="reel-map-title">How a taste profile changes the ranking</h2>
            </header>
            <div class="scene exhibit-scene" data-scene="reel" aria-hidden="true">
              <div class="scene-grid"></div>
              <div class="network-fallback">
                <span>Example profile</span>
                <span>Film A</span>
                <span>Film B</span>
                <span>Film C</span>
              </div>
            </div>
            <div class="exhibit-controls links" data-exhibit-controls="reel" hidden>
              <button class="utility" id="scene-toggle" type="button" aria-label="Interactive 3D" aria-pressed="false" hidden>Enable 3D</button>
              <span id="scene-status" class="sr-only" role="status"></span>
              <button class="utility" type="button" data-choice="story" data-description="With genre and plot emphasized, Film A, Film B, and Film D are closer to this example profile." aria-pressed="true">Genre &amp; plot</button>
              <button class="utility" type="button" data-choice="people" data-description="With cast and director emphasized, Film B, Film C, and Film E are closer to this example profile." aria-pressed="false">Cast &amp; director</button>
            </div>
            <p class="exhibit-summary" data-exhibit-summary role="status">With genre and plot emphasized, Film A, Film B, and Film D are closer to this example profile.</p>
          </section>`
        : "";
  const breadcrumbs = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="../../index.html">Home</a>
      <span aria-hidden="true">/</span>
      <a href="../../index.html#projects">Work</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${escape(project.title)}</span>
    </nav>`;
  const cover = project.id === "nexus"
    ? `
      <figure class="case-cover">
        ${image(project.images[0], prefix)}
      </figure>
      ${metrics(project.metrics)}
      <div class="links">
        <a href="../../index.html#nexus-flow">Open the architecture explorer ?</a>
      </div>`
    : "";
  const sections = project.sections.map(([heading, copy]) => `
    <section>
      <h2>${escape(heading)}</h2>
      <p>${escape(copy)}</p>
    </section>`).join("\n");
  const apiReference =
    project.id === "report-card"
      ? `<section class="section">
  <h2>API reference</h2>
  <p>Documentation only. These examples describe the local FastAPI service. The site does not send API requests.</p>
<details>
  <summary><code>GET /api/health</code></summary>
  <p>Liveness check. No authentication, parameters, or request body.</p>
  <pre data-curl>curl http://localhost:8000/api/health</pre>
</details>
<details>
  <summary><code>GET /api/model-info</code></summary>
  <p>Returns evaluation metrics, coefficients, and feature ranges. No authentication or request body.</p>
  <pre data-curl>curl http://localhost:8000/api/model-info</pre>
</details>
<details>
  <summary><code>POST /api/predict</code></summary>
  <p>All seven feature values are required. A course ID is optional. Predicting requires no login. Saving requires a signed-in user who owns the course.</p>
  <h3>Example request</h3>
  <pre data-curl>curl http://localhost:8000/api/predict -H 'Content-Type: application/json' --data '{"hours_studied":5,"previous_score":75,"sample_papers_solved":3,"attendance_pct":90,"parental_support":2,"sleep_hours":7,"extracurricular":1}'</pre>
  <h3>Illustrative response</h3>
  <p>The values below illustrate the response shape.</p>
  <pre>{
  "predicted_score": 76.0,
  "grade": "B",
  "contribution_breakdown": {"hours_studied": 0.5},
  "recommendations": [],
  "saved": false
}</pre><a href="https://github.com/adikumar6625/student-performance-predictor">Read the API contract in the repository ↗</a></details></section>`
      : "";
  const content = `
    <article class="case">
      ${breadcrumbs}
      <header class="case-header">
        <p class="label">${escape(project.category)}</p>
        <h1>${escape(project.title)} <em>${escape(project.subtitle)}</em></h1>
        <p class="lede">${escape(project.intro)}</p>
        ${links(project)}
        ${project.demoNote ? `<p class="lede">${escape(project.demoNote)}</p>` : ""}
        ${badges(project.stack)}
      </header>
      ${cover}
      ${visual}
      ${exhibit}
      <div class="case-sections">
        ${sections}
      </div>
      ${apiReference}
      ${gallery}
    </article>`;

  save(
    `projects/${project.id}/index.html`,
    page({
      title: `${project.title} — ${project.subtitle} | Aditya Kumar`,
      description: project.intro,
      prefix,
      slug: `projects/${project.id}/`,
      content,
    }),
  );
}
if (config.siteUrl) {
  const base = config.siteUrl.replace(/\/?$/, "/");
  const urls = [
    "",
    ...projects.map((project) => `projects/${project.id}/`),
  ].map((slug) => `<url><loc>${escape(new URL(slug, base).href)}</loc></url>`);
  save(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("\n")}</urlset>\n`,
  );
  save(
    "robots.txt",
    `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", base).href}\n`,
  );
} else {
  fs.rmSync(path.join(output, "sitemap.xml"), { force: true });
  save("robots.txt", "User-agent: *\nAllow: /\n");
}
if (stage) {
  if (config.resume) publicAssets.add(config.resume);
  for (const font of fs.readdirSync(path.join(root, "fonts"))) {
    if (/\.(woff2|OFL\.txt)$/.test(font)) publicAssets.add("fonts/" + font);
  }
  for (const asset of publicAssets) {
    const source = path.resolve(root, asset);
    if (
      !source.startsWith(root + path.sep) ||
      !fs.lstatSync(source).isFile() ||
      !fs.realpathSync(source).startsWith(fs.realpathSync(root) + path.sep)
    ) {
      throw new Error("Invalid public asset: " + asset);
    }
    const destination = path.resolve(output, asset);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
  }
}
console.log(
  "Built portfolio and " +
    projects.length +
    " case studies" +
    (stage ? " in dist." : "."),
);
