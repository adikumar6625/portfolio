const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const stage = process.argv.includes("--stage");
const root = path.resolve(__dirname, stage ? "../dist" : "..");
const read = (file) => fs.readFileSync(file, "utf8");
const home = path.join(root, "index.html");
const homeHtml = read(home);
const cases = [
  ...homeHtml.matchAll(/href="(projects\/[^/]+\/index\.html)"/g),
].map((match) => path.join(root, match[1]));
const files = [...new Set([home, ...cases])];
let checked = 0;
if (stage) {
  for (const item of [
    ".git",
    "src/config.js",
    "README.md",
    "Microsoft",
    "documents/aditya-kumar-resume.pdf",
    "documents/aditya-kumar-resume-normalized.pdf",
  ]) {
    assert.ok(
      !fs.existsSync(path.join(root, item)),
      "Unexpected production artifact: " + item,
    );
  }
  assert.ok(fs.existsSync(path.join(root, ".nojekyll")));
}
for (const match of read(path.join(root, "src/style.css")).matchAll(
  /url\("([^"]+)"\)/g,
)) {
  assert.ok(
    fs.existsSync(path.resolve(root, "src", match[1])),
    "Missing stylesheet asset: " + match[1],
  );
  checked++;
}
for (const file of files) {
  const content = read(file);
  assert.match(content, /<title>[^<]+<\/title>/, file);
  assert.equal([...content.matchAll(/<h1[ >]/g)].length, 1, file);
  assert.ok(
    /<meta\b(?=[^>]*\bname="description")(?=[^>]*\bcontent="[^"]+")[^>]*>/i.test(
      content,
    ),
    "Missing description: " + file,
  );
  const json = content.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  );
  assert.ok(
    json && JSON.parse(json[1])["@graph"]?.length,
    "Missing structured data: " + file,
  );
  const ids = [...content.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, file + " duplicate IDs");
  for (const match of content.matchAll(/\b(?:href|src|srcset)="([^"]+)"/g)) {
    const raw = match[1];
    if (/^(https?:|mailto:|data:)/i.test(raw)) continue;
    const [href, fragment] = raw.split("#");
    const target = href
      ? path.resolve(path.dirname(file), decodeURIComponent(href))
      : file;
    assert.ok(
      target.startsWith(root + path.sep),
      file + " points outside the site: " + raw,
    );
    assert.ok(fs.existsSync(target), file + " points to missing " + raw);
    if (fragment && target.endsWith(".html"))
      assert.ok(
        read(target).includes('id="' + fragment + '"'),
        file + " points to missing " + raw,
      );
    checked++;
  }
}
assert.ok(
  files.length >= 4,
  "Expected homepage and at least three case studies",
);
console.log(
  "Validated " +
    checked +
    " internal links and assets across " +
    files.length +
    " pages.",
);
