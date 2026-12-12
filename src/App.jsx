import React, { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import BuilderPage from './pages/BuilderPage';
import VisualizerPage from './pages/VisualizerPage';
import PartPickerModal from './components/PartPickerModal';
import SavedBuildsModal from './components/SavedBuildsModal';
import PhotoOverrideModal from './components/PhotoOverrideModal';
import { BASELINE_CATALOG, COMPONENT_SLOTS } from './data/componentsCatalog';
import { loadHardwareCatalog, saveCustomPart } from './utils/catalogLoader';
import {
  loadStaticPhotoOverrides,
  loadUserPhotoOverrides,
  saveUserPhotoOverride
} from './utils/hardwareVisuals';
import { exportBuildToPdf } from './utils/pdfExport';

const SAVED_BUILDS_KEY = 'crimson_crow_saved_builds_v2';

function getStarterBuild(catalog) {
  return {
    cpu: catalog.cpu?.[0] || null,
    motherboard: catalog.motherboard?.[0] || null,
    gpu: catalog.gpu?.[0] || null,
    ram: catalog.ram?.[0] || null,
    storage: catalog.storage?.[0] || null,
    psu: catalog.psu?.[1] || catalog.psu?.[0] || null,
    case: catalog.case?.[0] || null,
    cooler: catalog.cooler?.[0] || null,
    wifi: null,
    monitor: catalog.monitor?.[0] || null,
    keyboard: catalog.keyboard?.[0] || null,
    mouse: catalog.mouse?.[0] || null
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('builder');
  const [catalog, setCatalog] = useState(BASELINE_CATALOG);
  const [build, setBuild] = useState(() => getStarterBuild(BASELINE_CATALOG));
  const [buildName, setBuildName] = useState('My Crimson Crow Build');
  const [pickerSlot, setPickerSlot] = useState(null);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [photoEditItem, setPhotoEditItem] = useState(null);
  const [photoOverrides, setPhotoOverrides] = useState(() => loadUserPhotoOverrides());
  const [toast, setToast] = useState('');

  const [savedBuilds, setSavedBuilds] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_BUILDS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    loadHardwareCatalog().then(({ catalog: loaded }) => {
      setCatalog(loaded);
    });
    loadStaticPhotoOverrides().then((staticMap) => {
      setPhotoOverrides((prev) => ({ ...staticMap, ...prev }));
    });
  }, []);

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const { totalWatts, totalInr, unpricedCount, issues } = useMemo(() => {
    let watts = 0;
    let inr = 0;
    let unpriced = 0;

    COMPONENT_SLOTS.forEach(({ key }) => {
      const part = build[key];
      if (!part) return;
      watts += Number(part.tdp || 0);
      if (typeof part.priceInr === 'number' && Number.isFinite(part.priceInr) && part.priceInr > 0) {
        inr += part.priceInr;
      } else {
        unpriced += 1;
      }
    });

    const list = [];
    if (build.cpu?.socket && build.motherboard?.socket && build.cpu.socket.toUpperCase() !== build.motherboard.socket.toUpperCase()) {
      list.push({ level: 'error', message: `Socket mismatch: CPU (${build.cpu.socket}) does not match Motherboard (${build.motherboard.socket}).` });
    }
    if (build.motherboard?.ramType && build.ram?.ramType && build.motherboard.ramType.toUpperCase() !== build.ram.ramType.toUpperCase()) {
      list.push({ level: 'error', message: `Memory mismatch: Motherboard expects ${build.motherboard.ramType}, but selected RAM is ${build.ram.ramType}.` });
    }
    if (build.gpu?.lengthMm && build.case?.maxGpuLengthMm && build.gpu.lengthMm > build.case.maxGpuLengthMm) {
      list.push({ level: 'error', message: `GPU clearance issue: GPU (${build.gpu.lengthMm}mm) exceeds Case limit (${build.case.maxGpuLengthMm}mm).` });
    }
    if (build.psu?.wattage && watts > build.psu.wattage * 0.85) {
      list.push({ level: 'warn', message: `Power headroom warning: Estimated ${watts}W draw is above 85% of your ${build.psu.wattage}W PSU.` });
    }
    if (build.motherboard && build.motherboard.hasWifi === false && !build.wifi) {
      list.push({ level: 'warn', message: `Selected motherboard (${build.motherboard.name}) has no built-in Wi-Fi. Consider adding a Wi-Fi PCIe card.` });
    }

    return { totalWatts: watts, totalInr: inr, unpricedCount: unpriced, issues: list };
  }, [build]);

  const handleSelectPart = (slotKey, part) => {
    setBuild((prev) => ({ ...prev, [slotKey]: part }));
  };

  const handleRemovePart = (slotKey) => {
    setBuild((prev) => ({ ...prev, [slotKey]: null }));
  };

  const handleAddCustomPart = (slotKey, newPart) => {
    saveCustomPart(slotKey, newPart);
    setCatalog((prev) => ({
      ...prev,
      [slotKey]: [newPart, ...(prev[slotKey] || [])]
    }));
    flashToast(`Added "${newPart.name}" to catalog`);
  };

  const handleSaveBuild = () => {
    const entry = {
      id: `build-${Date.now()}`,
      name: buildName.trim() || 'Crimson Crow Custom Build',
      savedAt: new Date().toISOString(),
      totalInr,
      totalWatts,
      build
    };
    const next = [entry, ...savedBuilds];
    setSavedBuilds(next);
    localStorage.setItem(SAVED_BUILDS_KEY, JSON.stringify(next));
    flashToast('Build saved to local storage!');
  };

  const handleDeleteBuild = (id) => {
    const next = savedBuilds.filter((b) => b.id !== id);
    setSavedBuilds(next);
    localStorage.setItem(SAVED_BUILDS_KEY, JSON.stringify(next));
  };

  const handleSavePhotoOverride = (itemId, url) => {
    const updated = saveUserPhotoOverride(itemId, url);
    setPhotoOverrides((prev) => ({ ...prev, ...updated, [itemId]: url || undefined }));
    flashToast(url ? 'Custom hardware photo saved!' : 'Custom photo cleared');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedBuilds.length}
        onOpenSaved={() => setShowSavedModal(true)}
        onResetBuild={() => {
          setBuild(getStarterBuild(catalog));
          setBuildName('My Crimson Crow Build');
          flashToast('Build reset to the starter configuration');
        }}
      />

      <main className="flex-1 pb-12">
        {activeTab === 'builder' ? (
          <BuilderPage
            build={build}
            buildName={buildName}
            setBuildName={setBuildName}
            onOpenPicker={(slot) => setPickerSlot(slot)}
            onRemovePart={handleRemovePart}
            issues={issues}
            totalWatts={totalWatts}
            totalInr={totalInr}
            unpricedCount={unpricedCount}
            onSaveBuild={handleSaveBuild}
            onExportPdf={() => exportBuildToPdf({ build, buildName, totalWatts, totalInr, issues })}
            onOpenVisualizer={() => setActiveTab('visualizer')}
            photoOverrides={photoOverrides}
          />
        ) : (
          <VisualizerPage build={build} totalWatts={totalWatts} onBackToBuilder={() => setActiveTab('builder')} />
        )}
      </main>

      <PartPickerModal
        isOpen={Boolean(pickerSlot)}
        onClose={() => setPickerSlot(null)}
        slot={pickerSlot}
        items={pickerSlot ? catalog[pickerSlot.key] || [] : []}
        currentBuild={build}
        selectedPart={pickerSlot ? build[pickerSlot.key] : null}
        onSelect={handleSelectPart}
        onOpenPhotoOverride={(item) => setPhotoEditItem(item)}
        onAddCustomPart={handleAddCustomPart}
        photoOverrides={photoOverrides}
      />

      <SavedBuildsModal
        isOpen={showSavedModal}
        onClose={() => setShowSavedModal(false)}
        savedBuilds={savedBuilds}
        onLoadBuild={(entry) => {
          setBuild(entry.build);
          setBuildName(entry.name);
          flashToast(`Loaded "${entry.name}"`);
        }}
        onDeleteBuild={handleDeleteBuild}
      />


      <PhotoOverrideModal
        item={photoEditItem}
        currentUrl={photoEditItem ? photoOverrides[photoEditItem.id] : ''}
        onSave={handleSavePhotoOverride}
        onClose={() => setPhotoEditItem(null)}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] cc-modal px-4 py-2.5 rounded-2xl text-xs font-bold text-rose-100 border border-rose-300/40 shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
