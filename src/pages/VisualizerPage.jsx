import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Fan,
  Gauge,
  Layers,
  Thermometer,
  Wind,
  Zap
} from 'lucide-react';

const WORKLOADS = {
  quiet: { label: 'Quiet', factor: 0.62, rpm: 720, fanSpeed: '5.5s' },
  gaming: { label: 'Gaming', factor: 0.82, rpm: 1_350, fanSpeed: '3.2s' },
  heavy: { label: 'Heavy load', factor: 1, rpm: 1_850, fanSpeed: '2.2s' }
};

function FanUnit({ x, y, radius = 34, speed = '3.2s' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={radius + 4} fill="#15171c" stroke="#69707b" strokeWidth="2" />
      <circle r={radius - 2} fill="#0b0d11" stroke="#e0445e" strokeOpacity="0.75" strokeWidth="1.8" />
      <g className="cc-fan-blades" style={{ '--fan-speed': speed }}>
        {[0, 90, 180, 270].map((angle) => (
          <path
            key={angle}
            d={`M 0 -5 C 8 -${radius * 0.2} ${radius * 0.22} -${radius * 0.76} ${radius * 0.54} -${radius * 0.64} C ${radius * 0.56} -${radius * 0.18} ${radius * 0.25} 0 0 3 Z`}
            fill="#59616d"
            stroke="#9ca3af"
            strokeOpacity="0.55"
            strokeWidth="1"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
      <circle r="6" fill="#1f232b" stroke="#e0445e" strokeWidth="1.5" />
    </g>
  );
}

function PartSummary({ label, part, fallback }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/8 py-2.5 last:border-0">
      <span className="text-xs font-semibold text-slate-400 shrink-0">{label}</span>
      <span className="text-xs text-right font-semibold text-slate-100 leading-5">{part?.name || fallback || 'Not selected'}</span>
    </div>
  );
}

export default function VisualizerPage({ build, totalWatts, onBackToBuilder }) {
  const [workload, setWorkload] = useState('gaming');
  const [showAirflow, setShowAirflow] = useState(true);
  const profile = WORKLOADS[workload];

  const gpuLength = build.gpu?.lengthMm || 320;
  const gpuWidth = Math.min(365, Math.max(270, Math.round((gpuLength / 400) * 365)));
  const coolerName = build.cooler?.name || 'CPU cooler not selected';

  const estimates = useMemo(() => {
    const cpuTdp = Number(build.cpu?.tdp || 105);
    const gpuTdp = Number(build.gpu?.tdp || 250);
    const coolerBonus = build.cooler?.coolerType === 'AIO' ? 7 : build.cooler ? 3 : 0;
    const cpu = Math.round(34 + (cpuTdp / 170) * 27 * profile.factor - coolerBonus);
    const gpu = Math.round(32 + (gpuTdp / 575) * 34 * profile.factor);
    return { cpu: Math.max(30, cpu), gpu: Math.max(30, gpu) };
  }, [build, profile.factor]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <section className="cc-panel rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <button
            onClick={onBackToBuilder}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 hover:text-rose-200 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to PC Builder
          </button>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-rose-400 shrink-0" />
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">2D PC Build View</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            A clean side-view layout of your selected components, with a simple airflow guide.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">Workload</span>
          {Object.entries(WORKLOADS).map(([key, option]) => (
            <button
              key={key}
              type="button"
              onClick={() => setWorkload(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                workload === key ? 'cc-btn-primary text-white' : 'cc-btn-ghost text-slate-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-8 cc-panel rounded-2xl p-3 sm:p-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
            <div>
              <p className="text-sm font-bold text-white">Component layout</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Illustrative 2D reference — not a scale drawing</p>
            </div>
            <span className="text-[11px] font-semibold text-slate-300 cc-pill px-3 py-1.5 rounded-full">
              {build.case?.name || 'Standard ATX case'}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0a0c10] overflow-hidden">
            <svg viewBox="0 0 900 560" role="img" aria-label="2D side-view diagram of a PC build showing motherboard, CPU, RAM, graphics card, power supply, cooling fans and airflow" className="w-full h-auto block">
              <defs>
                <marker id="cc-air-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0 0 L6 3 L0 6 Z" fill="#e35a70" />
                </marker>
                <linearGradient id="cc-case-metal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#343943" />
                  <stop offset="1" stopColor="#15181e" />
                </linearGradient>
              </defs>

              <rect width="900" height="560" fill="#0b0d11" />
              <path d="M0 500 H900" stroke="#22262e" strokeWidth="2" />
              <rect x="82" y="34" width="736" height="476" rx="20" fill="url(#cc-case-metal)" stroke="#858b96" strokeWidth="3" />
              <rect x="104" y="56" width="692" height="432" rx="12" fill="#0c0f14" stroke="#424852" strokeWidth="2" />
              <rect x="118" y="70" width="664" height="404" rx="8" fill="#10141a" stroke="#292f38" />

              {/* Rear and top fans */}
              <FanUnit x={150} y={180} radius={42} speed={profile.fanSpeed} />
              <FanUnit x={365} y={96} radius={28} speed={profile.fanSpeed} />
              <FanUnit x={455} y={96} radius={28} speed={profile.fanSpeed} />

              {/* Motherboard and CPU */}
              <rect x="226" y="135" width="370" height="286" rx="10" fill="#17202a" stroke="#68717e" strokeWidth="2" />
              <rect x="244" y="151" width="46" height="116" rx="5" fill="#232d38" stroke="#68717e" />
              <text x="267" y="210" textAnchor="middle" fill="#d6dbe2" fontSize="10" fontWeight="700" transform="rotate(-90 267 210)">I/O</text>
              <rect x="318" y="177" width="105" height="88" rx="7" fill="#252d38" stroke="#c34a60" strokeWidth="2" />
              <rect x="330" y="189" width="81" height="64" rx="4" fill="#11161d" stroke="#8e394b" />
              <text x="370" y="222" textAnchor="middle" fill="#f1d8de" fontSize="13" fontWeight="800">CPU</text>
              <text x="370" y="239" textAnchor="middle" fill="#9ca3af" fontSize="9">{build.cpu?.brand || 'PROCESSOR'}</text>

              {/* RAM */}
              {[445, 463, 481, 499].map((x, index) => (
                <g key={x}>
                  <rect x={x} y="170" width="11" height="132" rx="3" fill="#202934" stroke="#87909d" />
                  <rect x={x + 2} y="176" width="7" height="119" rx="2" fill={index % 2 === 0 ? '#b83d56' : '#747d8a'} />
                </g>
              ))}
              <text x="472" y="319" textAnchor="middle" fill="#aeb6c1" fontSize="10" fontWeight="700">MEMORY</text>

              {/* M.2 and board detail */}
              <rect x="330" y="284" width="84" height="15" rx="3" fill="#29323d" stroke="#66707d" />
              <rect x="330" y="307" width="84" height="15" rx="3" fill="#29323d" stroke="#66707d" />
              <circle cx="555" cy="170" r="8" fill="#313a46" />
              <circle cx="555" cy="386" r="8" fill="#313a46" />

              {/* Graphics card */}
              <rect x="254" y="348" width={gpuWidth} height="67" rx="8" fill="#252c35" stroke="#d34b63" strokeWidth="2" />
              <rect x="266" y="359" width={gpuWidth - 24} height="44" rx="5" fill="#171c23" stroke="#626c78" />
              {[0, 1, 2].map((n) => (
                <g key={n}>
                  <circle cx={300 + n * 82} cy="381" r="15" fill="#0c1015" stroke="#858e9a" strokeWidth="1.5" />
                  <circle cx={300 + n * 82} cy="381" r="4" fill="#c94a61" />
                  <path d={`M ${300 + n * 82} 367 L ${300 + n * 82 + 4} 377 L ${300 + n * 82} 395 L ${300 + n * 82 - 4} 377 Z`} fill="#596270" />
                </g>
              ))}
              <text x="460" y="408" textAnchor="middle" fill="#f1d8de" fontSize="10" fontWeight="800">GRAPHICS CARD</text>

              {/* PSU shroud */}
              <rect x="126" y="432" width="642" height="32" rx="5" fill="#20252d" stroke="#4b535f" />
              <text x="447" y="453" textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="700" letterSpacing="2">POWER SUPPLY / CABLE CHAMBER</text>

              {/* Front intake fans */}
              <FanUnit x={744} y={169} radius={36} speed={profile.fanSpeed} />
              <FanUnit x={744} y={270} radius={36} speed={profile.fanSpeed} />
              <FanUnit x={744} y={371} radius={36} speed={profile.fanSpeed} />

              {/* Gentle airflow guide */}
              {showAirflow && (
                <g fill="none" stroke="#e35a70" strokeWidth="3" strokeLinecap="round" markerEnd="url(#cc-air-arrow)" opacity="0.85">
                  <path d="M 705 169 C 640 165 605 185 570 205" className="cc-airflow-line" />
                  <path d="M 705 270 C 630 270 590 280 555 300" className="cc-airflow-line" />
                  <path d="M 705 371 C 635 372 590 365 548 350" className="cc-airflow-line" />
                  <path d="M 330 155 C 310 130 280 116 250 110" className="cc-airflow-line" />
                </g>
              )}

              <text x="748" y="432" textAnchor="middle" fill="#9ca3af" fontSize="9" fontWeight="700">INTAKE</text>
              <text x="150" y="240" textAnchor="middle" fill="#9ca3af" fontSize="9" fontWeight="700">EXHAUST</text>
              <text x="410" y="82" textAnchor="middle" fill="#9ca3af" fontSize="9" fontWeight="700">TOP EXHAUST</text>
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Airflow direction</span>
              <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Hardware layout</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAirflow((value) => !value)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 ${showAirflow ? 'cc-btn-ice text-white' : 'cc-btn-ghost text-slate-300'}`}
            >
              <Wind className="w-3.5 h-3.5" /> {showAirflow ? 'Hide airflow' : 'Show airflow'}
            </button>
          </div>
        </section>

        <aside className="xl:col-span-4 space-y-4">
          <section className="cc-panel rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-black text-white flex items-center gap-2"><Gauge className="w-4 h-4 text-rose-400" /> Estimated build profile</h2>
              <p className="text-[11px] text-slate-400 mt-1">Illustrative estimates based on selected component power ratings.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400"><Thermometer className="w-3.5 h-3.5 text-rose-400" /> CPU estimate</div>
                <p className="text-2xl font-black text-white mt-1">{estimates.cpu}°C</p>
              </div>
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400"><Thermometer className="w-3.5 h-3.5 text-amber-400" /> GPU estimate</div>
                <p className="text-2xl font-black text-white mt-1">{estimates.gpu}°C</p>
              </div>
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400"><Fan className="w-3.5 h-3.5 text-rose-400" /> Fan profile</div>
                <p className="text-xl font-black text-white mt-1">{profile.rpm.toLocaleString('en-IN')} RPM</p>
              </div>
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400"><Zap className="w-3.5 h-3.5 text-amber-400" /> Estimated draw</div>
                <p className="text-xl font-black text-white mt-1">{totalWatts || 0} W</p>
              </div>
            </div>
            <p className="text-[10px] leading-4 text-slate-500">These are planning estimates, not live readings from your PC. Actual temperatures and fan speeds depend on the case, room temperature, cooling setup and workload.</p>
          </section>

          <section className="cc-panel rounded-2xl p-5">
            <h2 className="text-sm font-black text-white mb-2 flex items-center gap-2"><Layers className="w-4 h-4 text-rose-400" /> Selected components</h2>
            <PartSummary label="CPU" part={build.cpu} />
            <PartSummary label="Motherboard" part={build.motherboard} />
            <PartSummary label="Graphics card" part={build.gpu} />
            <PartSummary label="Memory" part={build.ram} />
            <PartSummary label="Cooler" part={build.cooler} fallback="Not selected" />
            <PartSummary label="Case" part={build.case} />
            <PartSummary label="GPU length" part={null} fallback={`${gpuLength} mm`} />
            <PartSummary label="Cooling" part={null} fallback={coolerName} />
          </section>
        </aside>
      </div>
    </div>
  );
}
