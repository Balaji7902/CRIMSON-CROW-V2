import fs from 'node:fs/promises';
import path from 'node:path';

const API_BASE = 'https://api.github.com/repos/buildcores/buildcores-open-db/git/trees/main?recursive=1';
const RAW_BASE = 'https://raw.githubusercontent.com/buildcores/buildcores-open-db/main/';
const USD_TO_INR = 87.5;
const CURRENT_YEAR = new Date().getFullYear();

// Uncapped by default so EVERY generation (including Out of Stock, Discontinued & N/A) is synced.
// Pass SYNC_LIMIT_PER_CATEGORY=500 in env if you want a smaller local test sync.
const MAX_PER_CATEGORY = Number(process.env.SYNC_LIMIT_PER_CATEGORY || 0); // 0 = uncapped
const CONCURRENCY = Number(process.env.SYNC_CONCURRENCY || 24);

const FOLDER_MAP = {
  CPU: { key: 'cpu', defaultTdp: 95 },
  Motherboard: { key: 'motherboard', defaultTdp: 35 },
  GPU: { key: 'gpu', defaultTdp: 240 },
  RAM: { key: 'ram', defaultTdp: 10 },
  Storage: { key: 'storage', defaultTdp: 7 },
  PSU: { key: 'psu', defaultTdp: 0 },
  PCCase: { key: 'case', defaultTdp: 10 },
  CPUCooler: { key: 'cooler', defaultTdp: 10 },
  WiFiCard: { key: 'wifi', defaultTdp: 4 },
  Monitor: { key: 'monitor', defaultTdp: 0 },
  Keyboard: { key: 'keyboard', defaultTdp: 0 },
  Mouse: { key: 'mouse', defaultTdp: 0 }
};

function sanitizeText(val) {
  return typeof val === 'string' ? val.trim() : '';
}

function extractNumber(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const m = val.match(/[\d.]+/);
    return m ? Number(m[0]) : null;
  }
  return null;
}

function getPriceInr(raw) {
  const candidates = [
    raw?.price,
    raw?.msrp,
    raw?.pricing?.usd,
    raw?.pricing?.price,
    raw?.general_product_information?.price,
    raw?.metadata?.price
  ];
  for (const c of candidates) {
    const n = extractNumber(c);
    if (n && n > 1 && n < 50000) return Math.round(n * USD_TO_INR);
  }
  return null;
}

function classifyAvailability(raw, priceInr, releaseYear) {
  const explicit = String(
    raw?.availability || raw?.status || raw?.metadata?.status || raw?.general_product_information?.status || ''
  ).toLowerCase();

  if (explicit.includes('discontinu') || explicit.includes('eol') || explicit.includes('legacy')) {
    return 'discontinued';
  }
  if (explicit.includes('out of stock') || explicit.includes('out_of_stock') || explicit.includes('oos')) {
    return 'out_of_stock';
  }
  if (explicit === 'na' || explicit === 'n/a' || explicit.includes('unavailable')) {
    return 'na';
  }
  if (raw?.in_stock === false || raw?.inStock === false) {
    return 'out_of_stock';
  }
  if (releaseYear && releaseYear <= CURRENT_YEAR - 5 && !priceInr) {
    return 'discontinued';
  }
  if (!priceInr) {
    return 'na';
  }
  return 'in_stock';
}

function inferImageUrl(raw) {
  const direct =
    raw?.image ||
    raw?.image_url ||
    raw?.imageUrl ||
    raw?.metadata?.image ||
    raw?.metadata?.image_url ||
    raw?.general_product_information?.image_url ||
    raw?.images?.[0];
  return typeof direct === 'string' && /^https?:\/\//i.test(direct) ? direct : null;
}

function normalizeEntry(folder, raw, idx) {
  const meta = FOLDER_MAP[folder];
  const name = sanitizeText(raw?.metadata?.name || raw?.name || raw?.title || `${folder} Model #${idx + 1}`);
  const brand = sanitizeText(raw?.metadata?.manufacturer || raw?.manufacturer || raw?.brand || name.split(' ')[0] || 'Custom');
  const releaseYear = Number(raw?.metadata?.releaseYear || raw?.release_year || 0) || null;
  const priceInr = getPriceInr(raw);
  const availability = classifyAvailability(raw, priceInr, releaseYear);

  const base = {
    id: `sync-${meta.key}-${sanitizeText(raw?.opendb_id || raw?.id || String(idx)).slice(0, 24)}`,
    category: meta.key,
    name,
    brand,
    tdp: extractNumber(raw?.tdp || raw?.specifications?.tdp) ?? meta.defaultTdp,
    priceInr,
    availability,
    releaseYear,
    isNewRelease: releaseYear ? releaseYear >= CURRENT_YEAR - 1 : false,
    imageUrl: inferImageUrl(raw),
    specs: ''
  };

  if (meta.key === 'cpu') {
    base.socket = sanitizeText(raw?.socket || raw?.specifications?.socket || (name.includes('Ryzen') ? 'AM5' : 'LGA1700'));
    const cores = raw?.core_count || raw?.cores?.total || raw?.specifications?.cores || '';
    const boost = raw?.boost_clock || raw?.clocks?.performance?.boost || '';
    base.specs = [base.socket, cores ? `${cores} Cores` : '', boost ? `${boost} GHz` : '', `${base.tdp}W TDP`].filter(Boolean).join(' • ');
  } else if (meta.key === 'motherboard') {
    base.socket = sanitizeText(raw?.socket || 'AM5');
    base.ramType = sanitizeText(raw?.memory?.ram_type || raw?.memory_type || (name.includes('DDR4') ? 'DDR4' : 'DDR5')).toUpperCase();
    base.formFactor = sanitizeText(raw?.form_factor || 'ATX');
    const wifiStr = JSON.stringify(raw?.wireless_networking || raw?.wifi || name).toLowerCase();
    base.hasWifi = wifiStr.includes('wi-fi') || wifiStr.includes('wifi') || wifiStr.includes('ax') || wifiStr.includes('be');
    base.specs = `${base.socket} • ${base.ramType} • ${base.formFactor} • ${base.hasWifi ? 'Built-in Wi-Fi' : 'Wired LAN'}`;
  } else if (meta.key === 'gpu') {
    base.lengthMm = extractNumber(raw?.length || raw?.length_mm) || 305;
    base.fanCount = extractNumber(raw?.fans) || (base.lengthMm >= 295 ? 3 : 2);
    const vram = raw?.memory || raw?.vram || '';
    base.specs = [vram ? `${vram}GB VRAM` : '', `${base.tdp}W TDP`, `${base.lengthMm}mm`].filter(Boolean).join(' • ');
  } else if (meta.key === 'ram') {
    base.ramType = sanitizeText(raw?.ram_type || (name.includes('DDR4') ? 'DDR4' : name.includes('DDR3') ? 'DDR3' : 'DDR5')).toUpperCase();
    const speed = extractNumber(raw?.speed);
    base.specs = [base.ramType, speed ? `${speed} MT/s` : '', sanitizeText(raw?.modules || '')].filter(Boolean).join(' • ');
  } else if (meta.key === 'psu') {
    base.wattage = extractNumber(raw?.wattage) || 750;
    const eff = sanitizeText(raw?.efficiency_rating || '80+ Gold');
    base.specs = `${base.wattage}W • ${eff} • ${sanitizeText(raw?.modular || 'Modular')}`;
  } else if (meta.key === 'case') {
    base.formFactor = sanitizeText(raw?.form_factor || 'ATX Mid-Tower');
    base.maxGpuLengthMm = extractNumber(raw?.max_video_card_length || raw?.max_gpu_length) || 400;
    base.includedFans = extractNumber(raw?.included_fans) || 3;
    base.specs = `${base.formFactor} • Max GPU ${base.maxGpuLengthMm}mm`;
  } else if (meta.key === 'cooler') {
    const isAio = Boolean(raw?.water_cooled) || /aio|liquid|kraken|freezer|hydro|ryujin|galahad|h150|h100|360|280|240/i.test(name);
    base.coolerType = isAio ? 'AIO' : 'AIR';
    base.radiatorMm = isAio ? (extractNumber(raw?.radiator_size) || (name.includes('420') ? 420 : name.includes('280') ? 280 : name.includes('240') ? 240 : 360)) : 0;
    base.specs = isAio ? `${base.radiatorMm}mm Liquid AIO Cooler` : 'Tower Air CPU Cooler';
  } else {
    base.specs = sanitizeText(raw?.metadata?.part_numbers?.[0] || raw?.interface || raw?.resolution || `${brand} Hardware`);
  }

  return base;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'crimson-crow-catalog-sync' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function runPool(items, worker, concurrency) {
  const results = [];
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const i = cursor++;
      try {
        const val = await worker(items[i], i);
        if (val) results.push(val);
      } catch {
        // skip malformed upstream entry
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, next));
  return results;
}

async function main() {
  console.log('Fetching BuildCores Open-DB repository tree...');
  const tree = await fetchJson(API_BASE);
  const byFolder = {};
  for (const folder of Object.keys(FOLDER_MAP)) byFolder[folder] = [];

  for (const node of tree.tree || []) {
    if (node.type !== 'blob' || !node.path.endsWith('.json')) continue;
    const m = node.path.match(/^open-db\/([^/]+)\/.+\.json$/);
    if (m && byFolder[m[1]]) {
      byFolder[m[1]].push(node.path);
    }
  }

  const output = {
    generatedAt: new Date().toISOString(),
    source: 'buildcores/buildcores-open-db (Uncapped Full Multi-Gen Sync)',
    totals: {},
    catalog: {}
  };

  let grandTotal = 0;
  for (const [folder, paths] of Object.entries(byFolder)) {
    const targetPaths = MAX_PER_CATEGORY > 0 ? paths.slice(0, MAX_PER_CATEGORY) : paths;
    const catKey = FOLDER_MAP[folder].key;
    console.log(`Syncing ${folder} (${targetPaths.length} files)...`);
    const parsed = await runPool(
      targetPaths,
      async (relPath, idx) => {
        const raw = await fetchJson(RAW_BASE + relPath);
        return normalizeEntry(folder, raw, idx);
      },
      CONCURRENCY
    );
    output.catalog[catKey] = parsed;
    output.totals[catKey] = parsed.length;
    grandTotal += parsed.length;
  }

  output.grandTotal = grandTotal;
  const outPath = path.resolve(process.cwd(), 'public', 'hardware-catalog.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(output));
  console.log(`Done! Wrote ${grandTotal} components to ${outPath}`);
}

main().catch((err) => {
  console.error('Catalog sync failed:', err);
  process.exit(1);
});
