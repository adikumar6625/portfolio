import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

import { skillTracks } from "./data.js";

const acid = 0xc6f582;
const metal = 0x416453;
const cool = 0x7baf9c;
const point = (x, y, z = 0) => new Vector3(x, y, z);
const line = (points, color, opacity = 1) =>
  new Line(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
  );
const mesh = (geometry, color, roughness = 0.34) =>
  new Mesh(
    geometry,
    new MeshStandardMaterial({ color, roughness, metalness: 0.36 }),
  );
function addWireframeEdges(model, color, opacity = 0.5) {
  model.add(
    new LineSegments(
      new EdgesGeometry(model.geometry),
      new LineBasicMaterial({ color, transparent: true, opacity }),
    ),
  );
  return model;
}
function dispose(group) {
  group.traverse((object) => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
}
function createFloorGrid(size, divisions) {
  const group = new Group();
  const marks = [];
  for (let i = 0; i <= divisions; i++) {
    const n = size * (i / divisions - 0.5);
    marks.push(
      n,
      0,
      -size / 2,
      n,
      0,
      size / 2,
      -size / 2,
      0,
      n,
      size / 2,
      0,
      n,
    );
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(marks, 3));
  group.add(
    new LineSegments(
      geometry,
      new LineBasicMaterial({
        color: cool,
        opacity: 0.19,
        transparent: true,
      }),
    ),
  );
  return group;
}

function createEngineeringCore(group) {
  const assembly = new Group();
  group.add(assembly);
  const base = createFloorGrid(8.5, 16);
  base.position.y = -1.46;
  group.add(base);
  for (const [i, radius] of [1.23, 1.59, 1.97].entries()) {
    const arc = mesh(
      new TorusGeometry(
        radius,
        i === 2 ? 0.035 : 0.06,
        8,
        104,
        Math.PI * (i === 1 ? 1.6 : 1.85),
      ),
      i === 1 ? acid : cool,
    );
    arc.rotation.set(i * 0.52 + 0.35, 0.55 + i * 0.7, i * 1.35);
    assembly.add(arc);
  }
  const cradle = addWireframeEdges(mesh(new OctahedronGeometry(1.12), metal), cool, 0.82);
  cradle.scale.set(1, 0.86, 1);
  assembly.add(cradle);
  const shader = new ShaderMaterial({
    uniforms: { tint: { value: new Color(acid) } },
    vertexShader: `varying vec3 local; varying vec3 normalDir;
      void main(){local=position;normalDir=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 tint; varying vec3 local; varying vec3 normalDir;
      void main(){float facing=abs(normalDir.z);
        float stripe=smoothstep(.59,.77,sin((local.y+local.z*.17)*46.));
        vec3 shade=mix(tint*.39,tint, (1.-facing)*.55+stripe*.36);
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
      }`,
  });
  const core = new Mesh(new BoxGeometry(0.97, 0.97, 0.97), shader);
  core.rotation.set(0.54, 0.54, 0.25);
  cradle.material.transparent = true;
  cradle.material.opacity = 0.22;
  cradle.material.depthWrite = false;
  assembly.add(core);
  for (let i = 0; i < 8; i++) {
    const theta = (i * Math.PI) / 4;
    const y = i % 2 ? -0.1 : 0.1;
    const tick = mesh(new BoxGeometry(0.13, 0.045, 0.06), i % 2 ? cool : acid);
    tick.position.set(Math.cos(theta) * 2.19, y, Math.sin(theta) * 2.19);
    tick.rotation.y = -theta;
    assembly.add(tick);
  }
  return {
    update(elapsed) {
      assembly.rotation.y = (1 - Math.exp(-elapsed * 2.5)) * 0.5;
      assembly.rotation.z = 0.09;
    },
  };
}

const skills = [
  ["Languages", "languages"],
  ["Frontend", "frontend"],
  ["Backend", "backend"],
  ["Databases", "databases"],
  ["Data science", "data-science"],
  ["Machine learning", "machine-learning"],
  ["AI & authentication", "ai"],
  ["Tools & DevOps", "devops"],
  ["Cloud deployment", "cloud"],
  ["Architecture", "architecture"],
];
const shortLabels = {
  languages: "Lang",
  frontend: "UI",
  backend: "APIs",
  databases: "DB",
  "data-science": "Data",
  "machine-learning": "ML",
  ai: "AI",
  devops: "DevOps",
  cloud: "Cloud",
  architecture: "Arch",
};
const recommendations = [
  ["Example profile", "seed"],
  ["Film A", "film-a"],
  ["Film B", "film-b"],
  ["Film C", "film-c"],
  ["Film D", "film-d"],
  ["Film E", "film-e"],
];
const recommendationTracks = { story: [1, 2, 4], people: [2, 3, 5] };

function createConstellation(group, options, labels) {
  const items = options === "skills" ? skills : recommendations;
  const tracks = options === "skills" ? skillTracks : recommendationTracks;
  const anchors = [];
  const hub = addWireframeEdges(mesh(new IcosahedronGeometry(0.34, 0), metal), acid);
  group.add(hub);
  const nodes = items.map(([text, key], index) => {
    const ringIndex = options === "reel" ? index - 1 : index;
    const angle =
      (ringIndex * Math.PI * 2) / (options === "reel" ? 5 : items.length);
    const radius = options === "skills" && index % 2 ? 2.0 : 2.55;
    const location =
      options === "reel" && !index
        ? point(0, 0, 0.08)
        : point(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius * 0.6,
            Math.sin(angle * 2) * 0.43,
          );
    const node = addWireframeEdges(
      mesh(
        new IcosahedronGeometry(
          index === 0 && options === "reel" ? 0.36 : 0.19,
          0,
        ),
        cool,
      ),
      cool,
    );
    node.position.copy(location);
    node.userData.key = key;
    group.add(node);
    const route = line([point(0, 0), location], cool, 0.5);
    group.add(route);
    anchors.push({ node, text });
    return { node, route };
  });
  const floor = createFloorGrid(8, 14);
  floor.position.y = -1.75;
  group.add(floor);
  labels(anchors);
  let selected = "";
  return {
    nodes: nodes.map(({ node }) => node),
    select(key) {
      if (selected === key) return;
      selected = key;
      nodes.forEach(({ node, route }, i) => {
        const active =
          tracks[key]?.includes(i) || (options === "reel" && i === 0);
        node.material.color.setHex(active ? acid : metal);
        node.scale.setScalar(active ? 1.19 : 0.85);
        route.material.color.setHex(active ? acid : cool);
        route.material.opacity = active ? 0.8 : 0.21;
      });
    },
    update(elapsed) {
      group.rotation.y = Math.sin(Math.min(elapsed, 2.2) * 0.95) * 0.17;
    },
  };
}

function createRequestFlow(group, labels) {
  const diagram = new Group();
  group.add(diagram);
  const base = createFloorGrid(9.2, 18);
  base.position.y = -1.32;
  group.add(base);
  let state = "";
  let nodes = [];
  let routes = [];
  let packets = [];
  let selected = -1;
  let active = 0;
  let replaying = false;
  function updateRequestFlow(steps, index, total, replay) {
    const next = steps.map((step) => step.key).join(" ");
    if (next !== state) {
      dispose(diagram);
      diagram.clear();
      state = next;
      const labelItems = [];
      nodes = steps.map(({ key, title }, i) => {
        const shapes = {
          storefront: () => new BoxGeometry(0.72, 0.42, 0.22),
          gateway: () => new OctahedronGeometry(0.46),
          order: () => new BoxGeometry(0.67, 0.56, 0.59),
          product: () => new BoxGeometry(0.67, 0.46, 0.63),
          support: () => new CylinderGeometry(0.33, 0.33, 0.46, 6),
          postgres: () => new CylinderGeometry(0.29, 0.29, 0.55, 16),
          gemini: () => new IcosahedronGeometry(0.39),
        };
        const geometry = shapes[key]();
        const node = addWireframeEdges(mesh(geometry, metal), cool, 0.84);
        const checkout = steps.some((step) => step.key === "product");
        const x = checkout
          ? [-2.3, -1.2, -0.1, 1.72, 1.72][i]
          : (i - (steps.length - 1) / 2) * 1.15;
        const y =
          checkout && i > 2 ? (i === 3 ? 0.68 : -0.58) : i % 2 ? 0.35 : -0.28;
        node.position.set(x, y, i % 2 ? -0.22 : 0.12);
        node.userData.key = key;
        diagram.add(node);
        labelItems.push({ node, text: title });
        return node;
      });
      labels(labelItems);
      routes = nodes.slice(1).map((node, i) => {
        const source =
          node.userData.key === "postgres" &&
          nodes[i].userData.key === "product"
            ? i - 1
            : i;
        const start = nodes[source].position;
        const end = node.position;
        const mid = point((start.x + end.x) / 2, end.y, start.z);
        const route = line([start, mid, end], cool, 0.48);
        diagram.add(route);
        return { route, start, mid, end };
      });
      packets = routes.map(() => {
        const token = new Mesh(
          new SphereGeometry(0.075, 9, 6),
          new MeshBasicMaterial({ color: acid }),
        );
        diagram.add(token);
        return token;
      });
    }
    selected = index;
    active = total;
    replaying = replay;
    nodes.forEach((node, i) =>
      node.material.color.setHex(
        i === selected ? acid : i < active ? cool : metal,
      ),
    );
    routes.forEach(({ route }, i) =>
      route.material.color.setHex(i + 1 < active ? acid : cool),
    );
  }
  return {
    get nodes() {
      return nodes;
    },
    updateRequestFlow,
    get focusX() {
      return nodes[selected]?.position.x || 0;
    },
    fit(aspect) {
      diagram.scale.x = aspect > 2.1 ? 1.46 : 1;
    },
    update(elapsed) {
      packets.forEach((packet, i) => {
        const progress = (elapsed * 1.3 - i * 0.19 + 4) % 1;
        packet.visible = replaying && i + 1 === Math.max(1, active - 1);
        const { start, mid, end } = routes[i];
        if (progress < 0.54)
          packet.position.lerpVectors(start, mid, progress / 0.54);
        else packet.position.lerpVectors(mid, end, (progress - 0.54) / 0.46);
      });
    },
  };
}

export function mount(host, { onPick } = {}) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: innerWidth > 600,
    powerPreference: "low-power",
  });
  if (!context) return null;

  const kind = host.dataset.scene;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(kind === "core" ? 34 : 36, 1, 0.1, 50);
  const world = new Group();
  const cameraTarget = point(0, kind === "core" ? 1.4 : 0.66, 8);
  const cursor = new Vector2();
  const pointer = new Vector2();
  const picker = new Raycaster();
  const labelRoot = document.createElement("div");
  let labelItems = [];
  let width = 1;
  let height = 1;
  let frame = 0;
  let until = 0;
  let started = performance.now();
  let visible = false;
  let ended = false;
  let pixelRatio = Math.min(
    devicePixelRatio || 1,
    innerWidth < 650 ? 1.15 : 1.5,
  );
  let slowFrames = 0;
  let lastTick = 0;
  const listeners = new AbortController();
  const listenerOptions = { signal: listeners.signal };
  function replaceNodeLabels(anchors) {
    labelRoot.replaceChildren();
    labelItems = anchors.map(({ node, text }) => {
      const label = document.createElement("span");
      label.textContent = text;
      if (kind === "skills")
        label.dataset.short = shortLabels[node.userData.key];
      if (onPick) {
        label.dataset.sceneNode = node.userData.key;
        label.addEventListener("click", () => onPick(node.userData.key));
      }
      labelRoot.append(label);
      return { node, label };
    });
  }

  scene.add(world, new AmbientLight(0xb9e4d5, 1.65));
  const key = new DirectionalLight(0xc9f6ad, 2.9);
  key.position.set(3, 5, 4);
  const rim = new DirectionalLight(0x82aea0, 1.8);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim);
  const model =
    kind === "core"
      ? createEngineeringCore(world)
      : kind === "nexus"
        ? createRequestFlow(world, replaceNodeLabels)
        : createConstellation(world, kind, replaceNodeLabels);

  canvas.className = "scene-canvas";
  canvas.setAttribute("aria-hidden", "true");
  labelRoot.className = "scene-labels";
  labelRoot.setAttribute("aria-hidden", "true");
  host.append(canvas, labelRoot);
  host.dataset.rendering = "3d";
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      if (ended) return;
      ended = true;
      delete host.dataset.rendering;
      canvas.hidden = labelRoot.hidden = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      listeners.abort();
    },
    { once: true },
  );

  function resizeRenderer() {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    camera.aspect = width / height;
    model.fit?.(camera.aspect);
    const fit = kind === "core" ? 4.6 : kind === "nexus" ? 5.95 : 6.2;
    cameraTarget.z = Math.max(
      kind === "core" ? 8 : 7.8,
      fit / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect),
    );
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    requestSceneFrames();
  }
  function requestSceneFrames(duration = 180) {
    until = Math.max(until, performance.now() + duration);
    if (!frame && visible && !ended && !document.hidden)
      frame = requestAnimationFrame(renderSceneFrame);
  }
  function renderSceneFrame(now) {
    frame = 0;
    if (!visible || ended || document.hidden) return;
    if (lastTick && now - lastTick > 24 && now - lastTick < 100) slowFrames++;
    else if (slowFrames) slowFrames--;
    lastTick = now;
    if (slowFrames > 10 && pixelRatio > 1) {
      pixelRatio = 1;
      slowFrames = 0;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    }
    camera.position.x +=
      (cursor.x * 0.34 + (model.focusX || 0) * 0.25 - camera.position.x) * 0.1;
    camera.position.y +=
      (cameraTarget.y + cursor.y * 0.17 - camera.position.y) * 0.12;
    camera.position.z += (cameraTarget.z - camera.position.z) * 0.23;
    camera.lookAt(0, 0, 0);
    model.update((now - started) / 1000);
    renderer.render(scene, camera);
    for (const { node, label } of labelItems) {
      const projection = node.getWorldPosition(point(0, 0));
      projection.y += kind === "nexus" ? 0.34 : 0.23;
      projection.project(camera);
      label.style.left = (projection.x + 1) * 50 + "%";
      label.style.top = (1 - projection.y) * 50 + "%";
    }
    if (now < until) frame = requestAnimationFrame(renderSceneFrame);
    else lastTick = 0;
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestSceneFrames(kind === "core" ? 1150 : 350);
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTick = 0;
    }
  });
  const resizeObserver = new ResizeObserver(resizeRenderer);
  observer.observe(host);
  resizeObserver.observe(host);
  camera.position.copy(cameraTarget);
  resizeRenderer();
  camera.position.copy(cameraTarget);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) requestSceneFrames();
    },
    listenerOptions,
  );
  host.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || ended) return;
      const rect = host.getBoundingClientRect();
      cursor.set(
        (event.clientX - rect.left) / rect.width - 0.5,
        0.5 - (event.clientY - rect.top) / rect.height,
      );
      requestSceneFrames(430);
    },
    listenerOptions,
  );
  host.addEventListener(
    "pointerleave",
    () => {
      cursor.set(0, 0);
      requestSceneFrames(450);
    },
    listenerOptions,
  );
  if (onPick)
    canvas.addEventListener(
      "click",
      (event) => {
        const box = canvas.getBoundingClientRect();
        pointer.set(
          ((event.clientX - box.left) / box.width) * 2 - 1,
          1 - ((event.clientY - box.top) / box.height) * 2,
        );
        picker.setFromCamera(pointer, camera);
        const hit = picker.intersectObjects(model.nodes || [], false)[0];
        if (hit) onPick(hit.object.userData.key);
      },
      listenerOptions,
    );
  return {
    route(steps, index, total, replay) {
      model.updateRequestFlow?.(steps, index, total, replay);
      requestSceneFrames(replay ? 630 : 1250);
    },
    select(selection) {
      model.select?.(selection);
      started = performance.now();
      requestSceneFrames(1350);
    },
    dispose() {
      ended = true;
      listeners.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      dispose(world);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      labelRoot.remove();
      delete host.dataset.rendering;
    },
  };
}
