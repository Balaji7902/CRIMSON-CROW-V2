import React from 'react';
import {
  Plus,
  RefreshCw,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Download,
  BookmarkPlus,
  Wind,
  Zap,
  Sparkles,
  Wifi
} from 'lucide-react';
import HardwareArtwork from '../components/HardwareArtwork';
import {
  AVAILABILITY_META,
  COMPONENT_SLOTS,
  formatPriceInr,
  normalizeAvailability
} from '../data/componentsCatalog';

export default function BuilderPage({
  build,
  buildName,
  setBuildName,
  onOpenPicker,
  onRemovePart,
  issues,
  totalWatts,
  totalInr,
  unpricedCount,
  onSaveBuild,
  onExportPdf,
  onOpenVisualizer,
  photoOverrides
}) {
  const selectedCount = COMPONENT_SLOTS.filter((s) => Boolean(build[s.key])).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Crimson Crow build header */}
      <div className="cc-panel rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 cc-pill px-3 py-1 rounded-full text-[11px] font-bold text-rose-200">
            <Sparkles className="w-3.5 h-3.5 text-rose-300" />
            <span>PC BUILD CONFIGURATION • {selectedCount}/{COMPONENT_SLOTS.length} COMPONENTS</span>
          </div>
          <input
            type="text"
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            placeholder="Name your custom PC build..."
            aria-label="Build name"
            spellCheck={false}
            className="cc-build-name-input text-2xl sm:text-3xl font-black tracking-tight focus:outline-none placeholder:text-slate-500"
          />
          <p className="text-xs sm:text-sm text-rose-200/75">
            Choose your components, compare key specifications and review compatibility before finalising your PC build.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenVisualizer}
            className="cc-btn-ice px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white flex items-center gap-2"
          >
            <Wind className="w-4 h-4" />
            <span>2D Build View</span>
          </button>
          <button
            onClick={onSaveBuild}
            className="cc-btn-ghost px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-rose-100 flex items-center gap-2"
          >
            <BookmarkPlus className="w-4 h-4 text-rose-300" />
            <span>Save Build</span>
          </button>
          <button
            onClick={onExportPdf}
            className="cc-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Metric Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="cc-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-200/70">Estimated Build Cost</p>
            <p className="text-2xl font-black text-white font-mono-tech mt-0.5">
              {totalInr > 0 ? formatPriceInr(totalInr) : 'N/A'}
            </p>
            {unpricedCount > 0 && (
              <p className="text-[11px] text-rose-300/80 mt-0.5">
                + {unpricedCount} unpriced / N/A part{unpricedCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
          <div className="w-11 h-11 rounded-2xl cc-pill flex items-center justify-center text-rose-300 font-black">
            ₹
          </div>
        </div>

        <div className="cc-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-200/70">Estimated Power Draw</p>
            <p className="text-2xl font-black text-white font-mono-tech mt-0.5">{totalWatts} W</p>
            <p className="text-[11px] text-rose-200/65 mt-0.5">
              {build.psu?.wattage
                ? `PSU Capacity: ${build.psu.wattage}W (${Math.round((totalWatts / build.psu.wattage) * 100)}% load)`
                : 'Select a PSU to check headroom'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl cc-pill flex items-center justify-center text-amber-300">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="cc-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-200/70">Compatibility Engine</p>
            <p className={`text-lg font-black mt-1 ${issues.length === 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
              {issues.length === 0 ? 'All Checks Passed' : `${issues.length} Advisory Alert${issues.length > 1 ? 's' : ''}`}
            </p>
            <p className="text-[11px] text-rose-200/65 mt-0.5">Socket • DDR • GPU Fit • PSU • Wi-Fi</p>
          </div>
          <div className="w-11 h-11 rounded-2xl cc-pill flex items-center justify-center">
            {issues.length === 0 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-300" />
            )}
          </div>
        </div>
      </div>

      {/* Compatibility Warnings Banner */}
      {issues.length > 0 && (
        <div className="cc-panel rounded-2xl p-4 border-amber-400/35 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Compatibility &amp; Hardware Advisories
          </div>
          <ul className="space-y-1.5">
            {issues.map((issue, idx) => (
              <li key={idx} className="text-xs text-rose-100/90 flex items-start gap-2">
                <span className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${issue.level === 'error' ? 'bg-rose-400' : 'bg-amber-300'}`} />
                <span>{issue.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 12 Component Slots */}
      <div className="space-y-3">
        {COMPONENT_SLOTS.map((slot) => {
          const part = build[slot.key];
          const status = part ? normalizeAvailability(part) : null;
          const statusMeta = status ? AVAILABILITY_META[status] : null;

          return (
            <div
              key={slot.key}
              className="cc-card cc-card-hover rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <HardwareArtwork item={part} category={slot.key} overrides={photoOverrides} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300/90">
                      {slot.label}
                    </span>
                    {slot.required && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-400/10 text-rose-200/80 border border-rose-300/20">
                        Core
                      </span>
                    )}
                    {statusMeta && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}>
                        {statusMeta.short}
                      </span>
                    )}
                    {slot.key === 'motherboard' && part && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full cc-pill text-rose-200 inline-flex items-center gap-1">
                        <Wifi className="w-2.5 h-2.5" />
                        {part.hasWifi ? 'Built-in Wi-Fi' : 'Wired LAN'}
                      </span>
                    )}
                  </div>

                  {part ? (
                    <>
                      <h3 className="text-sm sm:text-base font-bold text-white mt-1 truncate">{part.name}</h3>
                      <p className="text-xs text-rose-200/70 truncate mt-0.5">
                        {part.brand} {part.specs ? `• ${part.specs}` : ''}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-rose-200/45 mt-1">No {slot.shortLabel} selected yet</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                {part && (
                  <div className="text-right mr-1">
                    <div className="text-base font-black font-mono-tech text-white">
                      {formatPriceInr(part.priceInr)}
                    </div>
                    {part.tdp > 0 && (
                      <div className="text-[11px] font-mono-tech text-rose-200/60">{part.tdp}W TDP</div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenPicker(slot)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                      part ? 'cc-btn-ice text-white' : 'cc-btn-primary text-white'
                    }`}
                  >
                    {part ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Change</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Choose {slot.shortLabel}</span>
                      </>
                    )}
                  </button>

                  {part && (
                    <button
                      onClick={() => onRemovePart(slot.key)}
                      title={`Remove ${slot.shortLabel}`}
                      className="cc-btn-ghost p-2 rounded-xl text-rose-200/70 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
