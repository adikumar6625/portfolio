import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { skillTracks } from "./data.js";

const scenesURL = document.currentScript.dataset.scenes;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pointer = matchMedia("(hover: hover) and (pointer: fine)");
const get = (selector) => document.querySelector(selector);
gsap.registerPlugin(ScrollTrigger);

function enhanceGraphics() {
  const hosts = [...document.querySelectorAll("[data-scene]")];
  if (!hosts.length) return;
  const toggle = get("#scene-toggle");
  const status = get("#scene-status");
  const instances = new Map();
  const choices = new Map([
    ["skills", "nexus"],
    ["reel", "story"],
  ]);
  let requested = !matchMedia("(max-width: 620px)").matches;
  try {
    const saved = localStorage.getItem("portfolio-3d");
    if (saved !== null) requested = saved === "on";
  } catch {}
  const eligible = () => !reduced.matches && !navigator.connection?.saveData;
  let allowed = requested && eligible();
  let promise;
  const capable = typeof WebGL2RenderingContext !== "undefined";
  const attempted = new WeakSet();
  function load() {
    if (!promise)
      promise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = scenesURL;
        script.onload = () => resolve(window.PortfolioScenes);
        script.onerror = reject;
        document.head.append(script);
      }).catch((error) => {
        promise = null;
        throw error;
      });
    return promise;
  }
  function updateToggle() {
    if (!toggle || !capable) return;
    toggle.hidden = !eligible();
    toggle.setAttribute("aria-pressed", String(allowed));
    toggle.textContent = allowed ? "3D on" : "Enable 3D";
  }
  function updateFlow() {
    const path = get("#flow-path");
    const host = hosts.find((item) => item.dataset.scene === "nexus");
    const scene = instances.get(host);
    if (!path || !scene) return;
    const buttons = [...path.querySelectorAll("[data-service]")];
    scene.route(
      buttons.map((button) => ({
        key: button.dataset.service,
        title: button.textContent,
      })),
      buttons.findIndex(
        (button) => button.getAttribute("aria-pressed") === "true",
      ),
      path.querySelectorAll("li.active").length,
      path.dataset.replaying === "true",
    );
  }
  function setChoice(kind, value) {
    choices.set(kind, value);
    instances
      .get(hosts.find((host) => host.dataset.scene === kind))
      ?.select(value);
  }
  for (const box of document.querySelectorAll("[data-exhibit-controls]")) {
    const choicesInBox = [...box.querySelectorAll("[data-choice]")];
    const skills = box.parentElement.querySelector("[data-skill-grid]");
    function markSkills(selection) {
      if (!skills) return;
      for (const item of skills.querySelectorAll("[data-skill-index]")) {
        item.classList.toggle(
          "skill-related",
          skillTracks[selection].includes(Number(item.dataset.skillIndex)),
        );
      }
    }
    if (skills) markSkills("nexus");
    box.hidden = false;
    box.addEventListener("click", (event) => {
      const button = event.target.closest("[data-choice]");
      if (!button) return;
      const kind = box.dataset.exhibitControls;
      const selection = button.dataset.choice;
      choicesInBox.forEach((choice) =>
        choice.setAttribute("aria-pressed", String(choice === button)),
      );
      setChoice(kind, selection);
      const summary = box.parentElement.querySelector("[data-exhibit-summary]");
      if (summary) summary.textContent = button.dataset.description;
      markSkills(selection);
    });
  }
  if (get("#flow-path")) {
    const watch = new MutationObserver(updateFlow);
    watch.observe(get("#flow-path"), {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "aria-pressed", "data-replaying"],
    });
  }
  async function activate(host) {
    if (!allowed || !capable || instances.has(host) || attempted.has(host))
      return;
    attempted.add(host);
    try {
      const graphics = await load();
      if (!allowed) {
        attempted.delete(host);
        return;
      }
      const instance = graphics.mount(
        host,
        host.dataset.scene === "nexus"
          ? {
              onPick(key) {
                [...document.querySelectorAll("#flow-path [data-service]")]
                  .find((button) => button.dataset.service === key)
                  ?.click();
              },
            }
          : {},
      );
      if (!instance) {
        if (host.dataset.scene === "core" && toggle) toggle.hidden = true;
        if (status)
          status.textContent =
            "3D is unavailable. The static illustrations and controls still work.";
        return;
      }
      instances.set(host, instance);
      if (host.dataset.scene === "nexus") updateFlow();
      else if (choices.has(host.dataset.scene))
        instance.select(choices.get(host.dataset.scene));
    } catch {
      attempted.delete(host);
      if (status)
        status.textContent =
          "3D could not load. The static illustrations are still available.";
    }
  }
  const visible = new Set();
  function idleActivate(host) {
    const run = () => {
      if (visible.has(host)) activate(host);
    };
    if (typeof requestIdleCallback === "function")
      requestIdleCallback(run, { timeout: 1000 });
    else setTimeout(run, 0);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) visible.delete(entry.target);
        else {
          visible.add(entry.target);
          if (
            entry.target.dataset.scene === "core" &&
            document.readyState !== "complete"
          ) {
            window.addEventListener("load", () => idleActivate(entry.target), {
              once: true,
            });
          } else idleActivate(entry.target);
        }
      }
    },
    { rootMargin: "65px 0px" },
  );
  hosts.forEach((host) => observer.observe(host));
  function change(next) {
    allowed = next;
    updateToggle();
    if (allowed) visible.forEach(activate);
    else
      for (const [host, instance] of instances) {
        instance.dispose();
        instances.delete(host);
        attempted.delete(host);
      }
  }
  toggle?.addEventListener("click", () => {
    requested = !allowed;
    try {
      localStorage.setItem("portfolio-3d", requested ? "on" : "off");
    } catch {}
    change(requested && eligible());
  });
  reduced.addEventListener("change", () => change(requested && eligible()));
  updateToggle();
}

function setupRegression() {
  const box = get("#regression-exhibit");
  if (!box) return;
  const slider = box.querySelector("input[type=range]");
  const residuals = box.querySelector("input[type=checkbox]");
  const output = box.querySelector("output");
  const canvas = box.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const samples = [
    [1, 26],
    [2, 37],
    [3, 34],
    [4, 53],
    [5, 49],
    [6, 62],
    [7, 68],
    [8, 73],
    [9, 82],
  ];
  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    const colors = getComputedStyle(box);
    const padding = { left: 45, right: 20, top: 18, bottom: 36 };
    const x = (n) =>
      padding.left + (n / 10) * (width - padding.left - padding.right);
    const y = (n) =>
      height -
      padding.bottom -
      (n / 100) * (height - padding.bottom - padding.top);
    const slope = Number(slider.value);
    const predicted = (n) => 18 + slope * n;
    ctx.font = "11px monospace";
    for (const value of [0, 25, 50, 75, 100]) {
      ctx.strokeStyle = colors.getPropertyValue("--line").trim();
      ctx.beginPath();
      ctx.moveTo(x(0), y(value));
      ctx.lineTo(x(10), y(value));
      ctx.stroke();
      ctx.fillStyle = colors.getPropertyValue("--muted").trim();
      ctx.fillText(value, x(0) - 28, y(value) + 4);
    }
    ctx.fillText("Illustrative feature value", x(0), height - 10);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x(0), y(100), x(10) - x(0), y(0) - y(100));
    ctx.clip();
    if (residuals.checked) {
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = colors.getPropertyValue("--muted").trim();
      for (const [a, b] of samples) {
        ctx.beginPath();
        ctx.moveTo(x(a), y(b));
        ctx.lineTo(x(a), y(predicted(a)));
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.strokeStyle = colors.getPropertyValue("--accent").trim();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x(0), y(predicted(0)));
    ctx.lineTo(x(10), y(predicted(10)));
    ctx.stroke();
    ctx.fillStyle = colors.getPropertyValue("--accent").trim();
    for (const [a, b] of samples) {
      ctx.beginPath();
      ctx.arc(x(a), y(b), 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    output.value = slope.toFixed(1) + " points per unit";
  }
  box.querySelector(".regression-controls").hidden = false;
  canvas.hidden = false;
  box.dataset.ready = "true";
  slider.addEventListener("input", draw);
  residuals.addEventListener("change", draw);
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
  draw();
}

function setupMotion() {
  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const hero = get(".hero-copy h1");
    if (hero)
      gsap.fromTo(
        hero.children,
        { y: 10 },
        {
          y: 0,
          duration: 0.68,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    for (const card of document.querySelectorAll(".project-card")) {
      gsap.fromTo(
        card,
        { y: 12 },
        {
          y: 0,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: { trigger: card, start: "top 91%", once: true },
        },
      );
    }
    const timeline = get(".experience");
    if (timeline)
      gsap.to(timeline, {
        "--timeline-fill": 1,
        ease: "none",
        scrollTrigger: {
          trigger: timeline,
          start: "top 83%",
          end: "bottom 65%",
          scrub: true,
        },
      });
    for (const value of document.querySelectorAll("[data-count]")) {
      const original = value.textContent;
      const target = Number(value.dataset.count);
      const count = { value: target * 0.82 };
      const decimals = target % 1 ? 2 : 0;
      ScrollTrigger.create({
        trigger: value,
        start: "top 89%",
        once: true,
        onEnter() {
          gsap.to(count, {
            value: target,
            duration: 0.65,
            ease: "power2.out",
            onUpdate: () => {
              value.textContent = count.value.toFixed(decimals);
            },
            onComplete: () => {
              value.textContent = original;
            },
          });
        },
      });
    }
    const contact = get(".contact-mark");
    if (contact)
      gsap.fromTo(
        contact,
        { scale: 0.94, rotate: -5 },
        {
          scale: 1,
          rotate: 0,
          duration: 0.5,
          clearProps: "transform",
          scrollTrigger: { trigger: contact, start: "top 90%", once: true },
        },
      );
    const cleanups = [];
    for (const element of pointer.matches
      ? document.querySelectorAll(".project-shot, .hero .button, .contact-mark")
      : []) {
      const visual = element.closest(".project-shot")
        ? element.querySelector("img")
        : element;
      if (!visual) continue;
      const tilt = element.classList.contains("project-shot");
      const onMove = (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        gsap.to(
          visual,
          tilt
            ? {
                x: x * 5,
                y: y * 5,
                rotateY: x * 3,
                rotateX: -y * 3,
                duration: 0.32,
                overwrite: true,
              }
            : { x: x * 5, y: y * 4, duration: 0.28, overwrite: true },
        );
      };
      const onLeave = () =>
        gsap.to(visual, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          duration: 0.35,
          overwrite: true,
          clearProps: "transform",
        });
      element.addEventListener("pointermove", onMove);
      element.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        element.removeEventListener("pointermove", onMove);
        element.removeEventListener("pointerleave", onLeave);
        gsap.killTweensOf(visual);
        visual.style.removeProperty("transform");
      });
    }
    return () => {
      cleanups.forEach((clean) => clean());
      for (const value of document.querySelectorAll("[data-count]"))
        value.textContent = value.dataset.count;
    };
  });
}

enhanceGraphics();
setupRegression();
setupMotion();
