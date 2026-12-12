const OVERRIDE_STORAGE_KEY = 'crimson_crow_photo_overrides_v2';

export function loadUserPhotoOverrides() {
  try {
    const raw = localStorage.getItem(OVERRIDE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUserPhotoOverride(itemId, imageUrl) {
  const current = loadUserPhotoOverrides();
  if (!imageUrl) {
    delete current[itemId];
  } else {
    current[itemId] = imageUrl;
  }
  try {
    localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore quota errors
  }
  return current;
}

export async function loadStaticPhotoOverrides() {
  try {
    const res = await fetch('/hardware-media/catalog-overrides.json', { cache: 'no-store' });
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

const LOCAL_PHOTO_HINTS = [
  { test: /9950x|9900x|9800x3d|ryzen/i, category: 'cpu', src: '/hardware-media/cpu-ryzen-9950x.png' },
  { test: /x870|x670|z890|z790|rog|hero|carbon|taichi/i, category: 'motherboard', src: '/hardware-media/mb-rog-x870e-hero.png' },
  { test: /5090|5080|4090|founders/i, category: 'gpu', src: '/hardware-media/gpu-rtx-5090-fe.png' },
  { test: /trident|dominator|vengeance|fury/i, category: 'ram', src: '/hardware-media/ram-trident-z5-rgb.png' },
  { test: /kraken|liquid|aio|360|420|ryujin|galahad/i, category: 'cooler', src: '/hardware-media/cooler-kraken-360.png' }
];

export function resolveComponentVisual(item, overrides = {}) {
  if (!item) return { src: null, isPhoto: false };
  const direct = overrides?.[item.id] || item.imageUrl;
  if (direct) return { src: direct, isPhoto: true };

  for (const hint of LOCAL_PHOTO_HINTS) {
    if (hint.category === item.category && hint.test.test(item.name || '')) {
      return { src: hint.src, isPhoto: true };
    }
  }
  return { src: null, isPhoto: false };
}

export function getBrandAccent(brand = '') {
  const b = brand.toLowerCase();
  if (b.includes('nvidia')) return '#22c55e';
  if (b.includes('amd') || b.includes('asus') || b.includes('msi') || b.includes('sapphire')) return '#f43f5e';
  if (b.includes('intel') || b.includes('corsair') || b.includes('g.skill') || b.includes('logitech')) return '#38bdf8';
  if (b.includes('nzxt') || b.includes('lian li') || b.includes('hyte')) return '#a78bfa';
  if (b.includes('noctua')) return '#d97706';
  return '#38bdf8';
}
