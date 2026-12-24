// Sürümü yazar: index.html (EMS_BUILD + app/ dosya adresleri) ve version.json. Kullanım: node araclar/surum.js
// Writes the version and refreshes the ?v= hash of every app/ file so browsers never mix old and new files.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, ".."), page = path.join(root, "index.html");
const build = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Istanbul" }).slice(0, 16);
let html = fs.readFileSync(page, "utf8").replace(/^const EMS_BUILD = ".*";/m, () => `const EMS_BUILD = "${build}";`);
html = html.replace(/((?:src|href)="(app\/[^"?]+))(\?v=[0-9a-f]+)?"/g, (m, a, file) => {
  const text = fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
  return `${a}?v=${crypto.createHash("sha1").update(text).digest("hex").slice(0, 10)}"`;
});
fs.writeFileSync(page, html);
fs.writeFileSync(path.join(root, "version.json"), JSON.stringify({ build }).replace(":", ": ") + "\n");
console.log(build);
