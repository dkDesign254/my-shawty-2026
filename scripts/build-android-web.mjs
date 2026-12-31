import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const webDir = join(root, "www");
await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });

for (const directory of ["assets", "css", "data", "js"]) {
  await cp(join(root, directory), join(webDir, directory), { recursive: true });
}
for (const file of ["index.html", "manifest.webmanifest", "sw.js"]) {
  await cp(join(root, file), join(webDir, file));
}
for (const file of await readdir(root)) {
  if (/^IMG-.*\.(?:jpe?g|png|webp)$/i.test(file)) {
    await cp(join(root, file), join(webDir, file));
  }
}
console.log("Prepared the My Shawty Android web bundle in ./www");
