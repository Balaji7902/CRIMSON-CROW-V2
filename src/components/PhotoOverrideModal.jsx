import React, { useState, useEffect } from 'react';
import { X, ImagePlus, Trash2 } from 'lucide-react';

export default function PhotoOverrideModal({ item, currentUrl, onSave, onClose }) {
  const [url, setUrl] = useState(currentUrl || '');

  useEffect(() => {
    setUrl(currentUrl || '');
  }, [currentUrl, item?.id]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="cc-modal w-full max-w-md rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-rose-200/15 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImagePlus className="w-4 h-4 text-rose-300" />
            <h3 className="text-sm font-black text-white">Custom Component Photo</h3>
          </div>
          <button onClick={onClose} className="cc-btn-ghost p-1.5 rounded-xl text-rose-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(item.id, url.trim());
            onClose();
          }}
          className="p-5 space-y-4"
        >
          <div>
            <p className="text-xs font-bold text-white">{item.name}</p>
            <p className="text-[11px] text-rose-200/70 mt-0.5">
              Paste a direct PNG/WebP/JPG URL to override this component&apos;s artwork.
            </p>
          </div>

          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/hardware-photo.png"
            className="cc-input w-full px-3.5 py-2.5 rounded-xl text-xs text-white"
          />

          <div className="flex items-center justify-between gap-2 pt-1">
            {currentUrl ? (
              <button
                type="button"
                onClick={() => {
                  onSave(item.id, '');
                  onClose();
                }}
                className="cc-btn-ghost px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cc-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-100"
              >
                Cancel
              </button>
              <button type="submit" className="cc-btn-primary px-4 py-2 rounded-xl text-xs font-bold text-white">
                Save Photo
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
