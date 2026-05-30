#!/usr/bin/env node
/**
 * Compress hero banners, posters, and intro video for production.
 *
 * ffmpeg resolution (first match wins):
 *   1. FFMPEG_PATH env var
 *   2. ffmpeg-static (npm devDependency — works on Windows without global install)
 *   3. ffmpeg on PATH
 *
 * Usage (from senbsen-frontend):
 *   npm run optimize:media
 *   node scripts/optimize-media.mjs --storage=/var/www/senbsen_main/storage/uploads
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.join(__dirname, '..', 'src', 'assets');
const storageArg = process.argv.find((a) => a.startsWith('--storage='));
const storageDir = storageArg ? storageArg.split('=')[1] : null;

/** @type {string | null} */
let ffmpegPath = null;

async function resolveFfmpeg() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }

  try {
    const mod = await import('ffmpeg-static');
    const bundled = mod.default;
    if (bundled && fs.existsSync(bundled)) {
      return bundled;
    }
  } catch {
    /* ffmpeg-static optional until npm install */
  }

  return 'ffmpeg';
}

/** Suppress swscaler/libwebp info; real errors still print to stderr. */
const FFMPEG_LOG_FLAGS = ['-hide_banner', '-loglevel', 'error'];

function runFfmpeg(args, { silent = false } = {}) {
  return new Promise((resolve, reject) => {
    const bin = ffmpegPath ?? 'ffmpeg';
    const logFlags = silent
      ? ['-hide_banner', '-loglevel', 'quiet']
      : FFMPEG_LOG_FLAGS;
    const p = spawn(bin, [...logFlags, ...args], {
      stdio: silent ? 'ignore' : ['ignore', 'ignore', 'inherit'],
      shell: bin === 'ffmpeg' && process.platform === 'win32',
      windowsHide: true,
    });
    p.on('error', (err) => reject(err));
    p.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`${bin} exited ${code}`)),
    );
  });
}

async function verifyFfmpeg() {
  ffmpegPath = await resolveFfmpeg();
  try {
    await runFfmpeg(['-version'], { silent: true });
    console.log(`Using ffmpeg: ${ffmpegPath}\n`);
    return true;
  } catch {
    return false;
  }
}

async function toWebp(input, output, scale) {
  if (!fs.existsSync(input)) {
    console.warn(`skip (missing): ${input}`);
    return;
  }
  const vf = scale ? `scale=${scale}:-2` : undefined;
  const args = ['-y', '-i', input];
  if (vf) args.push('-vf', vf);
  args.push('-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', output);
  const inKb = (fs.statSync(input).size / 1024).toFixed(0);
  process.stdout.write(`→ ${path.basename(output)} … `);
  await runFfmpeg(args);
  const outKb = (fs.statSync(output).size / 1024).toFixed(0);
  console.log(`${inKb} KB → ${outKb} KB`);
}

async function toMp4(input, output) {
  if (!fs.existsSync(input)) {
    console.warn(`skip (missing): ${input}`);
    return;
  }
  const inKb = (fs.statSync(input).size / 1024).toFixed(0);
  process.stdout.write(`→ ${path.basename(output)} … `);
  await runFfmpeg([
    '-y',
    '-i',
    input,
    '-c:v',
    'libx264',
    '-crf',
    '28',
    '-preset',
    'slow',
    '-an',
    '-movflags',
    '+faststart',
    output,
  ]);
  const outKb = (fs.statSync(output).size / 1024).toFixed(0);
  console.log(`${inKb} KB → ${outKb} KB`);
}

const assetJobs = [
  { in: 'Banner 1.jpg', out: 'Banner 1.webp', scale: 1920 },
  { in: 'Banner 2.jpg', out: 'Banner 2.webp', scale: 1920 },
  { in: 'Banner 3.jpg', out: 'Banner 3.webp', scale: 1920 },
  { in: 'M Banner 1.jpg', out: 'M Banner 1.webp', scale: 828 },
  { in: 'M Banner 2.jpg', out: 'M Banner 2.webp', scale: 828 },
  { in: 'M Banner 3.jpg', out: 'M Banner 3.webp', scale: 828 },
  { in: 'Artboard 2.jpg', out: 'Artboard 2.webp', scale: 900 },
  { in: 'desktop_poster.jpg', out: 'desktop_poster.webp', scale: 1280 },
  { in: 'mobile_poster.jpg', out: 'mobile_poster.webp', scale: 828 },
];

const storageJobs = [
  { in: 'Banner 1.jpg', out: 'Banner 1.webp', scale: 1920 },
  { in: 'Banner 2.jpg', out: 'Banner 2.webp', scale: 1920 },
  { in: 'Banner 3.jpg', out: 'Banner 3.webp', scale: 1920 },
  { in: 'M Banner 1.jpg', out: 'M Banner 1.webp', scale: 828 },
  { in: 'M Banner 2.jpg', out: 'M Banner 2.webp', scale: 828 },
  { in: 'M Banner 3.jpg', out: 'M Banner 3.webp', scale: 828 },
  { in: 'Senbsen Logo intro.webm', out: 'Senbsen Logo intro.mp4', video: true },
  { in: 'Mobile Senbsen Logo intro.webm', out: 'Mobile Senbsen Logo intro.mp4', video: true },
];

async function main() {
  if (!(await verifyFfmpeg())) {
    console.error(
      'ffmpeg not found.\n' +
        '  Run: npm install   (installs ffmpeg-static for this project)\n' +
        '  Or: winget install Gyan.FFmpeg\n' +
        '  Or: set FFMPEG_PATH to your ffmpeg.exe',
    );
    process.exit(1);
  }

  for (const job of assetJobs) {
    await toWebp(path.join(assetsDir, job.in), path.join(assetsDir, job.out), job.scale);
  }

  if (storageDir) {
    for (const job of storageJobs) {
      const input = path.join(storageDir, job.in);
      const output = path.join(storageDir, job.out);
      if (job.video) await toMp4(input, output);
      else await toWebp(input, output, job.scale);
    }
  }

  console.log('\nDone. Update Admin hero slides to .webp / .mp4 URLs (new filenames = cache bust).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
