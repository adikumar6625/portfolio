const path = require("node:path");
const fs = require("node:fs");
const { build } = require("esbuild");
const root = path.resolve(__dirname, "..");
const generated = path.join(root, "visuals", "generated");

async function compile() {
  fs.mkdirSync(generated, { recursive: true });
  await Promise.all([
    build({
      absWorkingDir: root,
      entryPoints: [path.join(root, "visuals/motion.js")],
      outfile: path.join(generated, "motion.min.js"),
      bundle: true,
      minify: true,
      legalComments: "none",
      target: "es2022",
      format: "iife",
    }),
    build({
      absWorkingDir: root,
      entryPoints: [path.join(root, "visuals/scenes.js")],
      outfile: path.join(generated, "scenes.min.js"),
      bundle: true,
      minify: true,
      legalComments: "none",
      target: "es2022",
      format: "iife",
      globalName: "PortfolioScenes",
    }),
  ]);
  for (const [name, fallback] of [
    ["three", "LICENSE"],
    ["gsap", "LICENSE"],
  ]) {
    const directory = path.join(root, "node_modules", name);
    const license = fs
      .readdirSync(directory)
      .find((file) => /^license(?:\.|$)/i.test(file));
    const target = path.join(generated, name + "-" + fallback + ".txt");
    if (license) fs.copyFileSync(path.join(directory, license), target);
    else {
      const notice = fs
        .readFileSync(path.join(directory, "gsap-core.js"), "utf8")
        .match(/@license[^\r\n]+[\s\S]*?https:\/\/gsap\.com\/standard-license/);
      if (!notice) throw new Error("License notice not found for " + name);
      fs.writeFileSync(target, notice[0].replace(/\n\s*\* ?/g, "\n") + "\n");
    }
  }
}
compile().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
