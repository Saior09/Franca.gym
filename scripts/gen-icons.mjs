import sharp from "sharp";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const svg = readFileSync(path.join(__dirname, "icon.svg"));

const targets = [
  { file: "public/apple-touch-icon.png", size: 180 },
  { file: "public/icon-192.png", size: 192 },
  { file: "public/icon-512.png", size: 512 },
  { file: "public/favicon-32.png", size: 32 },
];

for (const { file, size } of targets) {
  await sharp(svg, { density: 384 })
    .resize(size, size)
    .png()
    .toFile(path.join(root, file));
  console.log(`gerado ${file} (${size}x${size})`);
}

// maskable: mesmo desenho com margem de segurança (~20%) pro Android
await sharp({
  create: { width: 512, height: 512, channels: 4, background: "#0a0a0a" },
})
  .composite([
    {
      input: await sharp(svg, { density: 384 }).resize(320, 320).toBuffer(),
      left: 96,
      top: 96,
    },
  ])
  .png()
  .toFile(path.join(root, "public/icon-512-maskable.png"));
console.log("gerado public/icon-512-maskable.png (512x512, maskable)");
