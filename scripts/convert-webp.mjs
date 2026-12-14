import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const tmpDir = path.join(root, '.tmp-captures');
const outDir = path.join(root, 'public', 'previews');

const files = (await fs.readdir(tmpDir)).filter((f) => f.endsWith('.png')).sort();

await fs.mkdir(outDir, { recursive: true });

for (const file of files) {
  const inputPath = path.join(tmpDir, file);
  const outName = file.replace(/\.png$/i, '.webp');
  const outputPath = path.join(outDir, outName);
  const isDesktop = file.includes('-desktop');

  const targetWidth = isDesktop ? 1440 : 540;
  const targetHeight = isDesktop ? 900 : 1168;

  await sharp(inputPath)
    .resize(targetWidth, targetHeight, {
      fit: 'cover',
      position: 'top',
      kernel: sharp.kernel.lanczos3,
    })
    .webp({ quality: 84, effort: 5 })
    .toFile(outputPath);

  const stat = await fs.stat(outputPath);
  console.log(`Optimized ${outName} (${targetWidth}x${targetHeight}, ${(stat.size / 1024).toFixed(1)} KB)`);
}
