import React from 'react';
import { X, Trash2, FolderOpen, Clock, Cpu } from 'lucide-react';
import { formatPriceInr } from '../data/componentsCatalog';

export default function SavedBuildsModal({ isOpen, onClose, savedBuilds, onLoadBuild, onDeleteBuild }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
      <div className="cc-modal w-full max-w-2xl max-h-[82vh] rounded-3xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-rose-200/15 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-white">Saved PC Builds</h2>
            <p className="text-xs text-rose-200/70">Stored locally in your browser for instant recall.</p>
          </div>
          <button onClick={onClose} className="cc-btn-ghost p-2 rounded-xl text-rose-200 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {savedBuilds.length === 0 ? (
            <div className="cc-card rounded-2xl p-8 text-center">
              <Cpu className="w-8 h-8 text-rose-300/60 mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">No saved builds yet</p>
              <p className="text-xs text-rose-200/65 mt-1">
                Configure your rig on the Builder page and click &ldquo;Save Build&rdquo; to store it here.
              </p>
            </div>
          ) : (
            savedBuilds.map((entry) => (
              <div
                key={entry.id}
                className="cc-card cc-card-hover rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">{entry.name}</h3>
                  <p className="text-xs text-rose-200/70 mt-1 truncate">
                    {entry.build?.cpu?.name || 'No CPU'} • {entry.build?.gpu?.name || 'No GPU'}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-rose-200/60 font-mono-tech">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(entry.savedAt).toLocaleDateString('en-IN')}
                    </span>
                    <span className="text-rose-200 font-bold">{formatPriceInr(entry.totalInr)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      onLoadBuild(entry);
                      onClose();
                    }}
                    className="cc-btn-ice px-3.5 py-2 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Load</span>
                  </button>
                  <button
                    onClick={() => onDeleteBuild(entry.id)}
                    className="cc-btn-ghost p-2 rounded-xl text-rose-300 hover:text-rose-200"
                    title="Delete build"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
