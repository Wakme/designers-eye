#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const ENV_LOCAL = path.join(ROOT_DIR, '.env.local');

const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const CUSTOM_CARDS_FILE = path.join(DATA_DIR, 'custom-cards.json');

function loadEnvLocal() {
  if (!fs.existsSync(ENV_LOCAL)) return;
  const lines = fs.readFileSync(ENV_LOCAL, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function materializeCustomCardImages(customCards) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  let extracted = 0;
  const hydrated = customCards.map((card) => {
    const m = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(
      String(card?.imageUrl || '')
    );
    if (!m) return card;
    const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
    const safeId = String(card.id || 'custom').replace(/[^a-zA-Z0-9_-]/g, '');
    const filename = `${safeId}.${ext}`;
    const fullPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(fullPath, Buffer.from(m[2], 'base64'));
    extracted += 1;
    return {
      ...card,
      imagePath: `data/uploads/${filename}`,
    };
  });
  return { hydrated, extracted };
}

async function apiRequest(baseUrl, apiKey, subPath, opts = {}) {
  const url = `${baseUrl.replace(/\/+$/, '')}/api${subPath}`;
  const res = await fetch(url, {
    ...opts,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`HTTP ${res.status} (non-JSON): ${text.slice(0, 160)}`);
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${data.error || text.slice(0, 160)}`);
  }
  return data;
}

function syncPendingMd() {
  execFileSync(process.execPath, [path.join(ROOT_DIR, 'server.mjs'), '--sync-only'], {
    cwd: ROOT_DIR,
    stdio: 'pipe',
  });
}

async function main() {
  loadEnvLocal();
  const cmd = (process.argv[2] || 'pull').toLowerCase();
  const baseUrl = (process.env.DESIGNERS_EYE_API_URL || '').trim();
  const apiKey = (process.env.DESIGNERS_EYE_API_KEY || '').trim();

  if (!baseUrl || !apiKey) {
    console.error('Missing DESIGNERS_EYE_API_URL or DESIGNERS_EYE_API_KEY in .env.local');
    process.exit(1);
  }

  if (cmd === 'status') {
    const state = await apiRequest(baseUrl, apiKey, '/state');
    const subs = Array.isArray(state.submissions) ? state.submissions : [];
    const revs = state.reviews && typeof state.reviews === 'object' ? state.reviews : {};
    const cards = Array.isArray(state.customCards) ? state.customCards : [];
    const pending = subs.filter((s) => !revs[s.id]);
    console.log(
      `Cloud D1 (${baseUrl}): submissions=${subs.length}, reviews=${Object.keys(revs).length}, customCards=${cards.length}, pending=${pending.length}`
    );
    for (const p of pending) {
      console.log(`  - [PENDING] ${p.id} (${p.cardCode} ${p.cardTitle})`);
    }
    return;
  }

  if (cmd === 'pull') {
    const state = await apiRequest(baseUrl, apiKey, '/state');
    const subs = Array.isArray(state.submissions) ? state.submissions : [];
    const revs = state.reviews && typeof state.reviews === 'object' ? state.reviews : {};
    const rawCards = Array.isArray(state.customCards) ? state.customCards : [];
    const { hydrated, extracted } = materializeCustomCardImages(rawCards);

    writeJsonAtomic(SUBMISSIONS_FILE, subs);
    writeJsonAtomic(REVIEWS_FILE, revs);
    writeJsonAtomic(CUSTOM_CARDS_FILE, hydrated);
    syncPendingMd();

    const pendingCount = subs.filter((s) => !revs[s.id]).length;
    console.log(
      `Pulled from cloud D1: submissions=${subs.length}, reviews=${Object.keys(revs).length}, customCards=${hydrated.length} (images extracted=${extracted}), pending=${pendingCount}`
    );
    console.log(`Updated: ${path.join(DATA_DIR, 'PENDING_REVIEW.md')}`);
    return;
  }

  if (cmd === 'push') {
    const allReviews = readJsonSafe(REVIEWS_FILE, {});
    const filterIds = process.argv.slice(3).filter(Boolean);
    const payload = {};
    if (filterIds.length > 0) {
      for (const id of filterIds) {
        if (!allReviews[id]) {
          console.error(`Review not found in data/reviews.json: ${id}`);
          process.exit(1);
        }
        payload[id] = allReviews[id];
      }
    } else {
      Object.assign(payload, allReviews);
    }

    const keys = Object.keys(payload);
    if (keys.length === 0) {
      console.log('No reviews in data/reviews.json to push.');
      return;
    }

    const res = await apiRequest(baseUrl, apiKey, '/reviews', {
      method: 'POST',
      body: JSON.stringify({ reviews: payload }),
    });
    syncPendingMd();
    console.log(`Pushed ${res.count ?? keys.length} review(s) to cloud D1 (${baseUrl}).`);
    return;
  }

  console.error(`Unknown command: ${cmd}. Usage: node scripts/cloud-sync.mjs [pull|push|status]`);
  process.exit(1);
}

main().catch((err) => {
  console.error(`[cloud-sync] ${err.message}`);
  process.exit(1);
});
