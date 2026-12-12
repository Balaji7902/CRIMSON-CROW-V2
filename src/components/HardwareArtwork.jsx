import React, { useState } from 'react';
import { getBrandAccent, resolveComponentVisual } from '../utils/hardwareVisuals';

function MiniIllustration({ category, accent, name = '' }) {
  switch (category) {
    case 'cpu':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="10" y="10" width="44" height="44" rx="7" fill="#0b1628" stroke={accent} strokeWidth="2" />
          <rect x="18" y="18" width="28" height="28" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="24" y="24" width="16" height="16" rx="2" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1" />
          {[18, 26, 34, 42].map((p) => (
            <g key={p} stroke="#64748b" strokeWidth="1.5">
              <line x1={p} y1="5" x2={p} y2="10" />
              <line x1={p} y1="54" x2={p} y2="59" />
              <line x1="5" y1={p} x2="10" y2={p} />
              <line x1="54" y1={p} x2="59" y2={p} />
            </g>
          ))}
        </svg>
      );
    case 'gpu':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="6" y="18" width="52" height="28" rx="6" fill="#0c1729" stroke={accent} strokeWidth="1.8" />
          <line x1="10" y1="22" x2="54" y2="22" stroke={accent} strokeWidth="1.6" strokeOpacity="0.85" />
          {[20, 34, 48].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="34" r="7" fill="#09111f" stroke="#475569" strokeWidth="1.2" />
              <circle cx={cx} cy="34" r="2.2" fill={accent} />
            </g>
          ))}
        </svg>
      );
    case 'motherboard':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="10" y="8" width="44" height="48" rx="5" fill="#0b1526" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.6" />
          <rect x="14" y="13" width="10" height="20" rx="2" fill="#1e293b" stroke={accent} strokeWidth="1" />
          <rect x="27" y="16" width="12" height="12" rx="2" fill="#172554" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="44" y1="14" x2="44" y2="32" stroke={accent} strokeWidth="2.2" />
          <line x1="48" y1="14" x2="48" y2="32" stroke="#38bdf8" strokeWidth="2.2" />
          <rect x="16" y="40" width="32" height="4" rx="1" fill="#334155" />
          <rect x="16" y="47" width="24" height="3.5" rx="1" fill="#334155" />
        </svg>
      );
    case 'ram':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          {[19, 31, 43].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="10" width="7" height="44" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
              <rect x={x + 1.5} y="12" width="4" height="34" rx="1" fill={idx % 2 === 0 ? accent : '#38bdf8'} fillOpacity="0.85" />
            </g>
          ))}
        </svg>
      );
    case 'cooler':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="10" y="10" width="44" height="12" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
          <path d="M 22 22 C 20 34, 24 38, 28 40" stroke="#475569" strokeWidth="3" fill="none" />
          <path d="M 42 22 C 44 34, 40 38, 36 40" stroke="#475569" strokeWidth="3" fill="none" />
          <circle cx="32" cy="44" r="11" fill="#0b1526" stroke={accent} strokeWidth="2" />
          <circle cx="32" cy="44" r="5" fill={accent} fillOpacity="0.35" />
        </svg>
      );
    case 'case':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="13" y="8" width="38" height="48" rx="5" fill="#0b1628" stroke="#7dd3fc" strokeOpacity="0.5" strokeWidth="1.8" />
          <rect x="18" y="13" width="22" height="28" rx="2" fill="#0f1f38" stroke={accent} strokeOpacity="0.55" />
          <line x1="18" y1="45" x2="46" y2="45" stroke="#334155" strokeWidth="2" />
          {[18, 27, 36].map((y) => (
            <circle key={y} cx="45" cy={y} r="2.8" fill={accent} fillOpacity="0.8" />
          ))}
        </svg>
      );
    case 'psu':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="10" y="16" width="44" height="32" rx="5" fill="#0c1628" stroke="#64748b" strokeWidth="1.8" />
          <circle cx="28" cy="32" r="11" fill="#09111f" stroke={accent} strokeWidth="1.6" />
          <circle cx="28" cy="32" r="3" fill={accent} />
          <rect x="43" y="22" width="7" height="20" rx="2" fill="#1e293b" />
        </svg>
      );
    case 'storage':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="8" y="21" width="48" height="22" rx="4" fill="#0c172a" stroke={accent} strokeWidth="1.6" />
          <rect x="15" y="26" width="12" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
          <rect x="31" y="26" width="16" height="12" rx="2" fill="#1e293b" />
        </svg>
      );
    case 'monitor':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="7" y="11" width="50" height="32" rx="4" fill="#0c182e" stroke={accent} strokeWidth="1.8" />
          <rect x="11" y="15" width="42" height="24" rx="2" fill="#172554" fillOpacity="0.6" />
          <path d="M 27 43 L 37 43 L 40 53 L 24 53 Z" fill="#334155" />
          <line x1="20" y1="53" x2="44" y2="53" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="10" y="14" width="44" height="36" rx="7" fill="#0b1526" stroke={accent} strokeWidth="1.8" />
          <text
            x="32"
            y="36"
            textAnchor="middle"
            fill="#e0f2fe"
            fontSize="11"
            fontWeight="700"
          >
            {(name || category || 'HW').slice(0, 4).toUpperCase()}
          </text>
        </svg>
      );
  }
}

export default function HardwareArtwork({ item, category, overrides, size = 'md', preferIllustration = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = getBrandAccent(item?.brand);
  const visual = resolveComponentVisual(item, overrides);
  const showPhoto = !preferIllustration && visual.isPhoto && visual.src && !imgFailed;

  const boxSize =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl p-1.5'
      : size === 'lg'
        ? 'w-16 h-16 rounded-2xl p-2'
        : 'w-14 h-14 rounded-xl p-1.5';

  return (
    <div
      className={`${boxSize} relative shrink-0 flex items-center justify-center overflow-hidden border border-rose-200/20 bg-gradient-to-br from-rose-300/15 via-slate-900/75 to-slate-950/90 shadow-inner`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          background: `radial-gradient(circle at 25% 20%, ${accent}55, transparent 65%)`
        }}
      />
      {showPhoto ? (
        <img
          src={visual.src}
          alt={item?.name || category}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain relative z-10 drop-shadow"
        />
      ) : (
        <div className="w-full h-full relative z-10">
          <MiniIllustration category={category || item?.category} accent={accent} name={item?.brand} />
        </div>
      )}
    </div>
  );
}
