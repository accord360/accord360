import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const source = "../../brand/accord360";
const output = "public/brand";
mkdirSync(output, { recursive: true });
for (const file of ["apple-touch-icon.png", "site.webmanifest", "icon-192.png", "icon-512.png", "maskable.png"]) {
  copyFileSync(`${source}/Web/${file}`, `${output}/${file}`);
}
for (const variant of ["color", "dark-background"]) {
  for (const product of ["auth360", "relay360", "agent360"]) {
    copyFileSync(
      `${source}/subbrands/${product}/Logos/${variant}-symbol.svg`,
      `${output}/${product}-${variant}-symbol.svg`,
    );
  }
  const file = variant + "-horizontal.svg";
  const logo = readFileSync(`${source}/Logos/${file}`, "utf8");
  writeFileSync(`${output}/${file}`, logo);

  // The first group is the 320 × 279 symbol. Center it on a transparent square.
  const paths = logo.match(/<g transform="[^"]+">([\s\S]*?)<\/g>/)?.[1];
  if (!paths) throw new Error("Missing symbol in " + file);
  writeFileSync(
    `${output}/${variant}-favicon.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -20.5 320 320" width="64" height="64">${paths}</svg>`,
  );
}
copyFileSync(source + "/Brand/social-preview.png", output + "/social-preview.png");

// SVG images cannot load external resources. Embed the original symbol unchanged.
const symbol = readFileSync(source + "/Logos/white-symbol.svg").toString("base64");
const stack = readFileSync("src/stack.svg", "utf8");
writeFileSync(output + "/stack.svg", stack.replace("{{symbol}}", symbol));

// Use transparent brand artwork for browser tabs. Keep the padded app icons for installation.

const png = readFileSync(source + "/Logos/transparent-32.png");
writeFileSync(output + "/favicon.png", png);

// ICO supports embedding a PNG unchanged after its header and directory entry.
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); // icon
header.writeUInt16LE(1, 4); // one image
header[6] = header[7] = 32;
header.writeUInt16LE(1, 10); // planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(header.length, 18);
writeFileSync("public/favicon.ico", Buffer.concat([header, png]));
