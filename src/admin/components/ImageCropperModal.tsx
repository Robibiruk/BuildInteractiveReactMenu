import React, { useEffect, useRef, useState } from 'react';
import { renderCroppedWebp, type PixelCrop } from '../utils/cropImage';

export interface AspectPreset {
  label: string;
  ratio: number;
  outputWidth: number;
  outputHeight: number;
}

export const ATI_ASPECT_PRESETS: Record<string, AspectPreset> = {
  hero: { label: 'Hero (16:9)', ratio: 16 / 9, outputWidth: 1600, outputHeight: 900 },
  featured: { label: 'Featured (4:3)', ratio: 4 / 3, outputWidth: 1200, outputHeight: 900 },
  menuItem: { label: 'Menu Item (4:5)', ratio: 4 / 5, outputWidth: 960, outputHeight: 1200 },
  square: { label: 'Square (1:1)', ratio: 1, outputWidth: 800, outputHeight: 800 },
};

interface Props {
  file: File;
  defaultPreset: keyof typeof ATI_ASPECT_PRESETS;
  allowPresetSwitch?: boolean;
  onCancel: () => void;
  onApply: (webpDataUrl: string) => void;
}

export const ImageCropperModal: React.FC<Props> = ({
  file,
  defaultPreset,
  allowPresetSwitch = true,
  onCancel,
  onApply,
}) => {
  const [src, setSrc] = useState('');
  const [imgNatural, setImgNatural] = useState({ w: 1, h: 1 });
  const [presetKey, setPresetKey] = useState<keyof typeof ATI_ASPECT_PRESETS>(defaultPreset);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [frameScale, setFrameScale] = useState(0.82);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const preset = ATI_ASPECT_PRESETS[presetKey];
  const STAGE_SIZE = 340;
  const frameW = preset.ratio >= 1 ? STAGE_SIZE * frameScale : STAGE_SIZE * frameScale * preset.ratio;
  const frameH = preset.ratio >= 1 ? (STAGE_SIZE * frameScale) / preset.ratio : STAGE_SIZE * frameScale;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const getPixelCrop = (): PixelCrop => {
    const baseScale = Math.max(frameW / imgNatural.w, frameH / imgNatural.h);
    const totalScale = baseScale * zoom;
    const dispW = imgNatural.w * totalScale;
    const dispH = imgNatural.h * totalScale;

    const imgLeft = (STAGE_SIZE - dispW) / 2 + offset.x;
    const imgTop = (STAGE_SIZE - dispH) / 2 + offset.y;
    const frameLeft = (STAGE_SIZE - frameW) / 2;
    const frameTop = (STAGE_SIZE - frameH) / 2;

    const x = Math.max(0, (frameLeft - imgLeft) / totalScale);
    const y = Math.max(0, (frameTop - imgTop) / totalScale);
    const width = Math.min(imgNatural.w - x, frameW / totalScale);
    const height = Math.min(imgNatural.h - y, frameH / totalScale);

    return { x, y, width, height };
  };

  useEffect(() => {
    if (!src || imgNatural.w <= 1) return;
    const timer = setTimeout(async () => {
      try {
        const preview = await renderCroppedWebp(
          src,
          getPixelCrop(),
          320,
          Math.round(320 / preset.ratio),
          0.72
        );
        setPreviewUrl(preview);
      } catch {
        // Ignore transient preview errors
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [src, imgNatural, zoom, offset, frameScale, presetKey]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: offset.x, origY: offset.y };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const handleApply = async () => {
    setSaving(true);
    try {
      const dataUrl = await renderCroppedWebp(
        src,
        getPixelCrop(),
        preset.outputWidth,
        preset.outputHeight,
        0.86
      );
      onApply(dataUrl);
    } finally {
      setSaving(false);
    }
  };

  const baseScale = Math.max(frameW / imgNatural.w, frameH / imgNatural.h);
  const displayW = imgNatural.w * baseScale * zoom;
  const displayH = imgNatural.h * baseScale * zoom;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop Image"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#e5a850]/25 bg-[#18110c] p-5 text-[#f6efe6] shadow-2xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg text-[#e5a850]">Crop &amp; Frame Image</h3>
          {allowPresetSwitch && (
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(ATI_ASPECT_PRESETS).map(([key, p]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setPresetKey(key as keyof typeof ATI_ASPECT_PRESETS);
                    setOffset({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className={`rounded-full px-2.5 py-1 text-xs transition ${
                    presetKey === key
                      ? 'bg-[#e5a850] font-medium text-[#120c08]'
                      : 'bg-white/5 text-[#f6efe6]/70 hover:bg-white/10'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-[340px_1fr]">
          {/* Interactive Crop Stage */}
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onWheel={(e) => setZoom((z) => Math.min(3, Math.max(1, z - e.deltaY * 0.0015)))}
            style={{ width: STAGE_SIZE, height: STAGE_SIZE }}
            className="relative mx-auto cursor-grab touch-none select-none overflow-hidden rounded-xl bg-[#0d0805] active:cursor-grabbing"
          >
            {src && (
              <img
                src={src}
                alt="Crop source"
                draggable={false}
                onLoad={(e) => {
                  const t = e.currentTarget;
                  setImgNatural({ w: t.naturalWidth, h: t.naturalHeight });
                }}
                style={{
                  width: displayW,
                  height: displayH,
                  transform: `translate(${(STAGE_SIZE - displayW) / 2 + offset.x}px, ${
                    (STAGE_SIZE - displayH) / 2 + offset.y
                  }px)`,
                }}
                className="pointer-events-none absolute top-0 left-0 max-w-none"
              />
            )}

            {/* Resizable Crop Frame */}
            <div
              style={{
                width: frameW,
                height: frameH,
                left: (STAGE_SIZE - frameW) / 2,
                top: (STAGE_SIZE - frameH) / 2,
                boxShadow: '0 0 0 9999px rgba(12, 8, 5, 0.68)',
              }}
              className="pointer-events-none absolute border-2 border-[#e5a850]"
            >
              <div className="grid h-full w-full grid-cols-3 grid-rows-3 opacity-30">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="border border-white/40" />
                ))}
              </div>
            </div>
          </div>

          {/* Controls & Live Website Preview */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#f6efe6]/70">
                  <span>Zoom</span>
                  <span>{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-[#e5a850]"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs text-[#f6efe6]/70">
                  <span>Crop Frame Size</span>
                  <span>{Math.round(frameScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.45}
                  max={0.95}
                  step={0.01}
                  value={frameScale}
                  onChange={(e) => setFrameScale(Number(e.target.value))}
                  className="w-full accent-[#e5a850]"
                />
              </div>

              <div>
                <p className="mb-1.5 text-xs text-[#f6efe6]/70">Live Website Preview</p>
                <div className="flex items-center justify-center rounded-xl border border-white/10 bg-[#120c08] p-3">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Live cropped preview"
                      className="max-h-36 rounded-lg object-cover shadow"
                    />
                  ) : (
                    <div className="h-24 w-24 animate-pulse rounded-lg bg-white/5" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm text-[#f6efe6]/80 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleApply}
                className="rounded-lg bg-[#e5a850] px-4 py-2 text-sm font-medium text-[#120c08] hover:bg-[#eab568] disabled:opacity-50"
              >
                {saving ? 'Applying...' : 'Apply Crop'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
