import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const CUSTOM_CARDS_FILE = path.join(DATA_DIR, 'custom-cards.json');
const PENDING_MD_FILE = path.join(DATA_DIR, 'PENDING_REVIEW.md');

const EXPLICIT_HOST = process.env.HOST || '';
const BASE_PORT = Number(process.env.PORT || 4173);
const MAX_BODY_BYTES = 16 * 1024 * 1024; // 16 MB for screenshot uploads

function isTailscaleIPv4(addr) {
  const parts = addr.split('.').map(Number);
  return parts.length === 4 && parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}

function isTailscaleIPv6(addr) {
  return addr.toLowerCase().startsWith('fd7a:115c:a1e0:');
}

function getBindHosts() {
  if (EXPLICIT_HOST) return [EXPLICIT_HOST];
  // Bind IPv4 0.0.0.0 so localhost, LAN/subnet-router, and Tailscale IPv4 work immediately
  // without exposing the server on global ISP IPv6 addresses.
  const hosts = new Set(['0.0.0.0', '::1']);
  const ifaces = os.networkInterfaces();
  for (const entries of Object.values(ifaces)) {
    for (const entry of entries || []) {
      if (entry.internal) continue;
      if (entry.family === 'IPv6' && isTailscaleIPv6(entry.address)) {
        hosts.add(entry.address);
      }
    }
  }
  return [...hosts];
}

function getPrintableUrls(boundHosts, port) {
  const urls = new Set();
  const ifaces = os.networkInterfaces();
  for (const host of boundHosts) {
    if (host === '0.0.0.0') {
      urls.add(`http://127.0.0.1:${port}`);
      for (const entries of Object.values(ifaces)) {
        for (const entry of entries || []) {
          if (!entry.internal && entry.family === 'IPv4' && (isTailscaleIPv4(entry.address) || entry.address.startsWith('192.168.') || entry.address.startsWith('10.'))) {
            urls.add(`http://${entry.address}:${port}`);
          }
        }
      }
    } else if (host.includes(':')) {
      urls.add(`http://[${host}]:${port}`);
    } else {
      urls.add(`http://${host}:${port}`);
    }
  }
  return [...urls];
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

const PRINCIPLE_LABELS = {
  P: '亲密性 (Proximity)',
  A: '对齐 (Alignment)',
  R: '重复 (Repetition)',
  C: '对比 (Contrast)',
  T: '字体 (Typography)',
  K: '色彩 (Color)',
};

function ensureStorage() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(SUBMISSIONS_FILE)) {
    fs.writeFileSync(SUBMISSIONS_FILE, '[]\n', 'utf8');
  }
  if (!fs.existsSync(REVIEWS_FILE)) {
    fs.writeFileSync(REVIEWS_FILE, '{}\n', 'utf8');
  }
  if (!fs.existsSync(CUSTOM_CARDS_FILE)) {
    fs.writeFileSync(CUSTOM_CARDS_FILE, '[]\n', 'utf8');
  }
}

function readJsonSafe(filePath, fallback) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[storage] Failed to parse ${path.basename(filePath)}:`, err.message);
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function formatDate(iso) {
  if (!iso) return '未知时间';
  try {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', { hour12: false });
  } catch {
    return iso;
  }
}

function syncPendingMarkdown() {
  ensureStorage();
  const submissions = readJsonSafe(SUBMISSIONS_FILE, []);
  const reviews = readJsonSafe(REVIEWS_FILE, {});
  const customCards = readJsonSafe(CUSTOM_CARDS_FILE, []);
  const customMap = new Map(customCards.map((c) => [c.id, c]));

  const pending = submissions
    .filter((s) => !reviews[s.id])
    .sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));

  const lines = [
    '# 待评分训练记录（PENDING_REVIEW）',
    '',
    `> 自动生成于：${formatDate(new Date().toISOString())}`,
    `> 待评分：**${pending.length}** 份 ｜ 总提交：**${submissions.length}** 份 ｜ 已评分：**${Object.keys(reviews).length}** 份`,
    `> 评分规范与回写格式见：[GRADING_GUIDE.md](../GRADING_GUIDE.md)`,
    `> 评分回写目标：\`data/reviews.json\`（以 \`submissionId\` 为 key）`,
    '',
  ];

  if (pending.length === 0) {
    lines.push('当前没有待评分的作答。去网站抽一张新卡开始训练吧！');
  } else {
    pending.forEach((sub, idx) => {
      const principles = (sub.principles || [])
        .map((code) => PRINCIPLE_LABELS[code] || code)
        .join('、') || '未选择';
      const custom = customMap.get(sub.cardId);

      lines.push(`## ${idx + 1}. [${sub.cardCode || sub.cardId}] ${sub.cardTitle || '未命名卡片'}`);
      lines.push('');
      lines.push(`- **Submission ID**: \`${sub.id}\``);
      lines.push(`- **卡片 ID**: \`${sub.cardId}\`（${sub.cardType === 'custom' ? '用户上传截图' : '内置训练卡'} · ${sub.categoryLabel || '未分类'} · ${sub.difficulty || '标准'}）`);
      lines.push(`- **提交时间**: ${formatDate(sub.submittedAt)}${sub.durationSec ? `（观察用时 ${sub.durationSec} 秒）` : ''}`);
      if (sub.usedSquint) lines.push('- **辅助观察**: 使用了眯眼模糊模式');
      if (sub.usedGuides) lines.push('- **辅助观察**: 使用了对齐参考线');
      if (sub.usedHint) lines.push('- **提示**: 查看了观察提示');
      if (custom && custom.imagePath) {
        lines.push(`- **截图绝对路径**: \`${path.join(__dirname, custom.imagePath)}\`（请用 \`read_file\` 查看原图）`);
      }
      if (sub.cardContext) {
        lines.push(`- **卡片背景/任务**: ${sub.cardContext}`);
      }
      lines.push('');
      lines.push('### 用户作答');
      lines.push(`- **视线停顿次数**: ${sub.visualStops || '未填'}`);
      lines.push(`- **第一眼落点**: ${sub.firstFocus || '未填'}`);
      lines.push(`- **判断违背的原则**: ${principles}`);
      lines.push('');

      if (Array.isArray(sub.pins) && sub.pins.length > 0) {
        lines.push('**红笔标注点（坐标相对设计稿左上角 0–100%）**:');
        sub.pins.forEach((pin, pIdx) => {
          const x = typeof pin.x === 'number' ? pin.x.toFixed(1) : pin.x;
          const y = typeof pin.y === 'number' ? pin.y.toFixed(1) : pin.y;
          lines.push(`${pIdx + 1}. \`(${x}%, ${y}%)\` — ${pin.note?.trim() || '（仅打点，未写说明）'}`);
        });
        lines.push('');
      } else {
        lines.push('**红笔标注点**: 无');
        lines.push('');
      }

      lines.push('**问题诊断（哪里不对劲 / 为什么）**:');
      lines.push(sub.diagnosis?.trim() ? sub.diagnosis.trim() : '（未填写）');
      lines.push('');
      lines.push('**改稿方案（如果由你来改）**:');
      lines.push(sub.redesignPlan?.trim() ? sub.redesignPlan.trim() : '（未填写）');
      lines.push('');

      if (sub.rubricSnapshot) {
        lines.push('### 内置参考要点（仅供评分对照，请结合用户真实洞察灵活给分）');
        if (sub.rubricSnapshot.idealStops) {
          lines.push(`- **参考视线停顿**: ${sub.rubricSnapshot.idealStops}`);
        }
        if (Array.isArray(sub.rubricSnapshot.keyPrinciples)) {
          lines.push(`- **核心原则**: ${sub.rubricSnapshot.keyPrinciples.map((k) => PRINCIPLE_LABELS[k] || k).join('、')}`);
        }
        if (Array.isArray(sub.rubricSnapshot.keyIssues)) {
          lines.push('- **主要缺陷与参考区域**:');
          sub.rubricSnapshot.keyIssues.forEach((item, iIdx) => {
            const loc = item.pos ? ` \`(${item.pos.x}%, ${item.pos.y}%)\`` : '';
            lines.push(`  ${iIdx + 1}. **${item.title}**${loc}：${item.detail}`);
          });
        }
        if (sub.rubricSnapshot.bonusInsight) {
          lines.push(`- **加分洞察**: ${sub.rubricSnapshot.bonusInsight}`);
        }
        lines.push('');
      }
    });
  }

  const tmpPath = `${PENDING_MD_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, lines.join('\n') + '\n', 'utf8');
  fs.renameSync(tmpPath, PENDING_MD_FILE);
}

let lastReviewsMtime = 0;
function maybeSyncIfReviewsChanged() {
  try {
    const stat = fs.statSync(REVIEWS_FILE);
    if (stat.mtimeMs !== lastReviewsMtime) {
      lastReviewsMtime = stat.mtimeMs;
      syncPendingMarkdown();
    }
  } catch {
    ensureStorage();
    syncPendingMarkdown();
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('请求体过大（上限 16MB）'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('无效的 JSON 请求体'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, baseDir, relPath, headOnly = false) {
  const decoded = decodeURIComponent(relPath.split('?')[0]);
  const normalized = path.normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(baseDir, normalized);
  if (!fullPath.startsWith(baseDir + path.sep) && fullPath !== baseDir) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(headOnly ? undefined : 'Forbidden');
    return;
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(headOnly ? undefined : 'Not Found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  const noStore = ext === '.html' || ext === '.js' || ext === '.css' || ext === '.mjs';
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': noStore ? 'no-store, no-cache, must-revalidate' : 'public, max-age=3600',
  });
  if (headOnly) {
    res.end();
    return;
  }
  fs.createReadStream(fullPath).pipe(res);
}

function sanitizePins(pins) {
  if (!Array.isArray(pins)) return [];
  return pins.slice(0, 20).map((p, i) => ({
    id: String(p.id || `pin-${i + 1}`),
    x: Math.max(0, Math.min(100, Number(p.x) || 0)),
    y: Math.max(0, Math.min(100, Number(p.y) || 0)),
    note: String(p.note || '').slice(0, 500),
  }));
}

function makeId(prefix) {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  const rand = crypto.randomBytes(2).toString('hex');
  return `${prefix}-${stamp}-${rand}`;
}

function saveImageDataUrl(dataUrl, id) {
  const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!match) {
    throw Object.assign(new Error('仅支持 PNG / JPG / WebP / GIF 图片'), { statusCode: 400 });
  }
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 10 * 1024 * 1024) {
    throw Object.assign(new Error('单张图片不能超过 10MB'), { statusCode: 413 });
  }
  const filename = `${id}.${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(fullPath, buffer);
  return { filename, relPath: `data/uploads/${filename}`, url: `/uploads/${filename}` };
}

async function handleRequest(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  const { pathname } = url;
  const method = req.method || 'GET';

  try {
    if (pathname === '/api/state' && method === 'GET') {
      maybeSyncIfReviewsChanged();
      const submissions = readJsonSafe(SUBMISSIONS_FILE, []);
      const reviews = readJsonSafe(REVIEWS_FILE, {});
      const customCards = readJsonSafe(CUSTOM_CARDS_FILE, []);
      return sendJson(res, 200, {
        submissions,
        reviews,
        customCards,
        meta: {
          pendingPath: PENDING_MD_FILE,
          reviewsPath: REVIEWS_FILE,
          submissionsPath: SUBMISSIONS_FILE,
          pendingCount: submissions.filter((s) => !reviews[s.id]).length,
          reviewedCount: submissions.filter((s) => Boolean(reviews[s.id])).length,
        },
      });
    }

    if (pathname === '/api/submissions' && method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.cardId) {
        return sendJson(res, 400, { error: '缺少 cardId' });
      }
      const hasContent =
        (body.diagnosis && String(body.diagnosis).trim()) ||
        (body.redesignPlan && String(body.redesignPlan).trim()) ||
        (Array.isArray(body.pins) && body.pins.length > 0) ||
        (Array.isArray(body.principles) && body.principles.length > 0);
      if (!hasContent) {
        return sendJson(res, 400, { error: '请至少选择原则、打一个标注点或写下一点观察' });
      }

      const submissions = readJsonSafe(SUBMISSIONS_FILE, []);
      const record = {
        id: makeId('sub'),
        cardId: String(body.cardId),
        cardCode: String(body.cardCode || body.cardId).slice(0, 32),
        cardTitle: String(body.cardTitle || '未命名卡片').slice(0, 120),
        cardType: body.cardType === 'custom' ? 'custom' : 'builtin',
        category: String(body.category || 'mixed').slice(0, 32),
        categoryLabel: String(body.categoryLabel || '').slice(0, 40),
        difficulty: String(body.difficulty || '入门').slice(0, 20),
        cardContext: String(body.cardContext || '').slice(0, 400),
        visualStops: String(body.visualStops || '').slice(0, 30),
        firstFocus: String(body.firstFocus || '').slice(0, 200),
        principles: Array.isArray(body.principles)
          ? [...new Set(body.principles.map((x) => String(x)).filter((x) => PRINCIPLE_LABELS[x]))]
          : [],
        pins: sanitizePins(body.pins),
        diagnosis: String(body.diagnosis || '').slice(0, 5000),
        redesignPlan: String(body.redesignPlan || '').slice(0, 5000),
        durationSec: Math.max(0, Math.min(86400, Math.round(Number(body.durationSec) || 0))),
        usedSquint: Boolean(body.usedSquint),
        usedGuides: Boolean(body.usedGuides),
        usedHint: Boolean(body.usedHint),
        rubricSnapshot: body.rubricSnapshot && typeof body.rubricSnapshot === 'object' ? body.rubricSnapshot : null,
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      submissions.unshift(record);
      writeJsonAtomic(SUBMISSIONS_FILE, submissions);
      syncPendingMarkdown();
      return sendJson(res, 201, { submission: record, pendingPath: PENDING_MD_FILE });
    }

    if (pathname.startsWith('/api/submissions/') && method === 'PUT') {
      const id = decodeURIComponent(pathname.slice('/api/submissions/'.length));
      const body = await readJsonBody(req);
      const submissions = readJsonSafe(SUBMISSIONS_FILE, []);
      const idx = submissions.findIndex((s) => s.id === id);
      if (idx === -1) return sendJson(res, 404, { error: '找不到该作答记录' });

      const cur = submissions[idx];
      submissions[idx] = {
        ...cur,
        visualStops: body.visualStops !== undefined ? String(body.visualStops).slice(0, 30) : cur.visualStops,
        firstFocus: body.firstFocus !== undefined ? String(body.firstFocus).slice(0, 200) : cur.firstFocus,
        principles: Array.isArray(body.principles)
          ? [...new Set(body.principles.map((x) => String(x)).filter((x) => PRINCIPLE_LABELS[x]))]
          : cur.principles,
        pins: body.pins !== undefined ? sanitizePins(body.pins) : cur.pins,
        diagnosis: body.diagnosis !== undefined ? String(body.diagnosis).slice(0, 5000) : cur.diagnosis,
        redesignPlan: body.redesignPlan !== undefined ? String(body.redesignPlan).slice(0, 5000) : cur.redesignPlan,
        updatedAt: new Date().toISOString(),
      };

      writeJsonAtomic(SUBMISSIONS_FILE, submissions);
      syncPendingMarkdown();
      return sendJson(res, 200, { submission: submissions[idx] });
    }

    if (pathname.startsWith('/api/submissions/') && method === 'DELETE') {
      const id = decodeURIComponent(pathname.slice('/api/submissions/'.length));
      const submissions = readJsonSafe(SUBMISSIONS_FILE, []);
      const next = submissions.filter((s) => s.id !== id);
      if (next.length === submissions.length) {
        return sendJson(res, 404, { error: '找不到该作答记录' });
      }
      writeJsonAtomic(SUBMISSIONS_FILE, next);
      const reviews = readJsonSafe(REVIEWS_FILE, {});
      if (reviews[id]) {
        delete reviews[id];
        writeJsonAtomic(REVIEWS_FILE, reviews);
      }
      syncPendingMarkdown();
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/custom-cards' && method === 'POST') {
      const body = await readJsonBody(req);
      const title = String(body.title || '').trim().slice(0, 80);
      if (!title) return sendJson(res, 400, { error: '请给这张截图卡片起个标题' });
      if (!body.imageDataUrl) return sendJson(res, 400, { error: '请上传一张图片' });

      const id = makeId('custom');
      const saved = saveImageDataUrl(body.imageDataUrl, id);
      const customCards = readJsonSafe(CUSTOM_CARDS_FILE, []);
      const cardCode = `U-${String(customCards.length + 1).padStart(2, '0')}`;

      const card = {
        id,
        code: cardCode,
        type: 'custom',
        title,
        subtitle: String(body.subtitle || '日常捕获的设计样本').slice(0, 120),
        category: String(body.category || 'mixed').slice(0, 32),
        difficulty: String(body.difficulty || '实战').slice(0, 20),
        prompt: String(body.prompt || '眯眼看 3 秒：你的视线停顿了几次？用红笔标出最影响阅读或美感的地方，并写出改稿思路。').slice(0, 300),
        imageUrl: saved.url,
        imagePath: saved.relPath,
        createdAt: new Date().toISOString(),
      };

      customCards.unshift(card);
      writeJsonAtomic(CUSTOM_CARDS_FILE, customCards);
      return sendJson(res, 201, { card });
    }

    if (pathname.startsWith('/api/custom-cards/') && method === 'DELETE') {
      const id = decodeURIComponent(pathname.slice('/api/custom-cards/'.length));
      const customCards = readJsonSafe(CUSTOM_CARDS_FILE, []);
      const target = customCards.find((c) => c.id === id);
      if (!target) return sendJson(res, 404, { error: '找不到该自定义卡片' });

      const next = customCards.filter((c) => c.id !== id);
      writeJsonAtomic(CUSTOM_CARDS_FILE, next);
      if (target.imagePath) {
        const full = path.join(__dirname, target.imagePath);
        if (full.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(full)) {
          fs.unlinkSync(full);
        }
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/reviews' && method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.submissionId) return sendJson(res, 400, { error: '缺少 submissionId' });
      const reviews = readJsonSafe(REVIEWS_FILE, {});
      reviews[body.submissionId] = {
        ...body,
        reviewedAt: body.reviewedAt || new Date().toISOString(),
      };
      writeJsonAtomic(REVIEWS_FILE, reviews);
      syncPendingMarkdown();
      return sendJson(res, 200, { review: reviews[body.submissionId] });
    }

    if (pathname === '/api/sync' && method === 'POST') {
      syncPendingMarkdown();
      return sendJson(res, 200, { ok: true, pendingPath: PENDING_MD_FILE });
    }

    if (pathname.startsWith('/uploads/') && (method === 'GET' || method === 'HEAD')) {
      const filename = pathname.slice('/uploads/'.length);
      return serveStaticFile(res, UPLOADS_DIR, filename, method === 'HEAD');
    }

    if (method === 'GET' || method === 'HEAD') {
      const target = pathname === '/' ? '/index.html' : pathname;
      return serveStaticFile(res, PUBLIC_DIR, target, method === 'HEAD');
    }

    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
  } catch (err) {
    const code = err.statusCode || 500;
    console.error(`[server] ${method} ${pathname} -> ${code}:`, err.message);
    sendJson(res, code, { error: err.message || '服务器内部错误' });
  }
}

ensureStorage();
syncPendingMarkdown();

if (process.argv.includes('--sync-only')) {
  console.log(`Synced ${PENDING_MD_FILE}`);
  process.exit(0);
}

function listenOnHost(host, port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      handleRequest(req, res);
    });
    server.once('error', reject);
    server.listen({ port, host, ipv6Only: host.includes(':') }, () => {
      server.removeListener('error', reject);
      resolve({ host, server });
    });
  });
}

async function startServer(port, attemptsLeft = 5) {
  const hosts = getBindHosts();
  const started = [];
  try {
    for (const host of hosts) {
      const bound = await listenOnHost(host, port);
      started.push(bound);
    }
  } catch (err) {
    await Promise.all(started.map(({ server }) => new Promise((r) => server.close(r))));
    if (err.code === 'EADDRINUSE' && attemptsLeft > 0) {
      console.warn(`Port ${port} is busy, trying ${port + 1}...`);
      return startServer(port + 1, attemptsLeft - 1);
    }
    console.error('Failed to start server:', err);
    process.exit(1);
  }

  console.log(`Designer's Eye Trainer running on port ${port}:`);
  for (const url of getPrintableUrls(started.map((s) => s.host), port)) {
    console.log(`  -> ${url}`);
  }
  console.log(`Pending reviews digest: ${PENDING_MD_FILE}`);
}

startServer(BASE_PORT);
