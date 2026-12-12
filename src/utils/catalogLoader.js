import { BASELINE_CATALOG, normalizeAvailability } from '../data/componentsCatalog';

const CUSTOM_PARTS_KEY = 'crimson_crow_custom_parts_v2';

export function loadCustomParts() {
  try {
    const raw = localStorage.getItem(CUSTOM_PARTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomPart(categoryKey, part) {
  const existing = loadCustomParts();
  const list = Array.isArray(existing[categoryKey]) ? existing[categoryKey] : [];
  const next = {
    ...existing,
    [categoryKey]: [part, ...list.filter((item) => item.id !== part.id)]
  };
  try {
    localStorage.setItem(CUSTOM_PARTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export async function loadHardwareCatalog() {
  const merged = {};
  const customParts = loadCustomParts();

  for (const [key, list] of Object.entries(BASELINE_CATALOG)) {
    const extras = Array.isArray(customParts[key]) ? customParts[key] : [];
    merged[key] = [...extras, ...list].map((item) => ({
      ...item,
      availability: normalizeAvailability(item)
    }));
  }

  const meta = {
    source: 'Built-In Multi-Gen Hardware Archive (496+ Curated Models)',
    generatedAt: null,
    liveSynced: false,
    totalModels: Object.values(merged).reduce((sum, arr) => sum + arr.length, 0)
  };

  try {
    const res = await fetch('/hardware-catalog.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.catalog && typeof data.catalog === 'object') {
        for (const [key, syncedList] of Object.entries(data.catalog)) {
          if (!Array.isArray(syncedList)) continue;
          const existing = merged[key] || [];
          const seenNames = new Set(existing.map((it) => it.name.toLowerCase()));
          const additions = syncedList
            .filter((it) => it?.name && !seenNames.has(it.name.toLowerCase()))
            .map((it) => ({ ...it, availability: normalizeAvailability(it) }));
          merged[key] = [...existing, ...additions];
        }
        meta.source = data.source || 'Live Open-DB Sync + Built-In Archive';
        meta.generatedAt = data.generatedAt || null;
        meta.liveSynced = true;
        meta.totalModels = Object.values(merged).reduce((sum, arr) => sum + arr.length, 0);
      }
    }
  } catch {
    // fallback gracefully to built-in catalog
  }

  return { catalog: merged, meta };
}
