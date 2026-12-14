// After `next build` (static export): the client asks for prefetch segments as
// "<route>/__next.a.b.__PAGE__.txt", but the export writes them as nested folders
// "<route>/__next.a/b/__PAGE__.txt". Static hosts (Cloudflare Pages) can't map one to
// the other, so copy each nested file to the flat name the client requests.
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
let copied = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) flatten(dir, p);
    else walk(p);
  }
}

function flatten(base, segDir) {
  const stack = [segDir];
  while (stack.length) {
    const d = stack.pop();
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) stack.push(p);
      else {
        const flat = join(base, relative(base, p).split(sep).join("."));
        if (!existsSync(flat)) {
          copyFileSync(p, flat);
          copied++;
        }
      }
    }
  }
}

if (existsSync(OUT)) walk(OUT);
console.log(`flatten-segments: ${copied} file(s) copied`);
