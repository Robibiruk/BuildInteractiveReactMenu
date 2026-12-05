#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="${1:-/home/robel/Documents/draft/qr}"
BRANCH="feat/admin-portal"

cd "$REPO_DIR"
git checkout -B "$BRANCH"

mkdir -p \
  backend/prisma \
  backend/scripts \
  backend/src/{config,lib,middleware,routes} \
  src/hooks \
  src/admin/{components,data,hooks,lib,pages,styles,utils}

# 1. netlify.toml (same-origin API proxy)
cat << 'EOF' > netlify.toml
[build]
  command = "pnpm build"
  publish = "dist"

[[redirects]]
  from = "/api/*"
  to = "https://YOUR-BACKEND.onrender.com/api/:splat"
  status = 200
  force = true

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
EOF

# 2. Prisma schema
cat << 'EOF' > backend/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model AdminUser {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  totpSecretEnc String
  recoveryCodes String[]
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  sessions      AdminSession[]
  auditLogs     AuditLog[]
}

model AdminSession {
  id          String    @id @default(cuid())
  tokenHash   String    @unique
  userId      String
  mfaVerified Boolean   @default(false)
  ipAddress   String?
  userAgent   String?
  lastSeenAt  DateTime  @default(now())
  expiresAt   DateTime
  createdAt   DateTime  @default(now())

  user        AdminUser @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, expiresAt])
}

model SiteContent {
  key       String   @id // "menu" | "hero" | "shop"
  data      Json
  updatedAt DateTime @updatedAt
}

model EncryptedSecret {
  key       String   @id
  value     String
  updatedAt DateTime @updatedAt
}

model AuditLog {
  id        String     @id @default(cuid())
  userId    String?
  action    String
  status    String
  ipAddress String?
  metadata  Json?
  createdAt DateTime   @default(now())

  user      AdminUser? @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([createdAt(sort: Desc)])
}
EOF

# 3. Backend env example
cat << 'EOF' > backend/.env.example
DATABASE_URL="postgresql://user:pass@ep-example.neon.tech/neondb?sslmode=require"
ENCRYPTION_KEY="64-hex-char-aes-256-key"
COOKIE_SECRET="random-long-secret"
ALLOWED_ORIGIN="https://yourdomain.com"
PORT=4000
EOF

# 4. Express app skeleton
cat << 'EOF' > backend/src/app.ts
import express from 'express';
import cookieParser from 'cookie-parser';
import { publicContentRouter } from './routes/publicContent.js';

export const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', publicContentRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
EOF

# 5. Public content route (ATI Coffee buckets)
cat << 'EOF' > backend/src/routes/publicContent.ts
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const publicContentRouter = Router();
const PUBLIC_KEYS = ['menu', 'hero', 'shop'] as const;

publicContentRouter.get('/content', async (_req, res, next) => {
  try {
    const rows = await prisma.siteContent.findMany({
      where: { key: { in: [...PUBLIC_KEYS] } },
    });
    const content: Record<string, unknown> = {};
    for (const row of rows) content[row.key] = row.data;
    res.json({ content });
  } catch (err) {
    next(err);
  }
});
EOF

# 6. Admin fetch wrapper
cat << 'EOF' > src/admin/lib/api.ts
export async function adminFetch(path: string, init: RequestInit = {}) {
  return fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
}
EOF

# 7. Typed defaults for ATI Coffee
cat << 'EOF' > src/admin/data/defaults.ts
export interface HeroConfig {
  headlineEn: string;
  headlineAm: string;
  tagline: string;
  heroImage: string;
  logoImage: string;
}

export interface ShopConfig {
  openTime: string;
  closeTime: string;
  phone: string;
  mapsUrl: string;
  wifiSsid: string;
  wifiPassword: string;
  tiktokUrl: string;
}

export interface SiteBundle {
  hero: HeroConfig;
  shop: ShopConfig;
  menu: unknown | null;
}

export const DEFAULT_HERO: HeroConfig = {
  headlineEn: 'THIS IS ATI',
  headlineAm: 'አቲ ቡና',
  tagline: 'From nature to your cup',
  heroImage: '/images/ati-ceremony-hero.webp',
  logoImage: '/assets/ati.png',
};

export const DEFAULT_SHOP: ShopConfig = {
  openTime: '08:00',
  closeTime: '21:00',
  phone: '0981005670',
  mapsUrl: '',
  wifiSsid: 'ATI Coffee Guest',
  wifiPassword: '',
  tiktokUrl: 'https://www.tiktok.com/@aticoffee27',
};

export const DEFAULT_SITE_BUNDLE: SiteBundle = {
  hero: DEFAULT_HERO,
  shop: DEFAULT_SHOP,
  menu: null,
};
EOF

# 8. Default-first public CMS hydration hook
cat << 'EOF' > src/hooks/useSiteContent.ts
import { useEffect, useState } from 'react';
import {
  DEFAULT_HERO,
  DEFAULT_SHOP,
  DEFAULT_SITE_BUNDLE,
  type SiteBundle,
} from '../admin/data/defaults';

export function useSiteContent(): SiteBundle {
  const [content, setContent] = useState<SiteBundle>(DEFAULT_SITE_BUNDLE);

  useEffect(() => {
    let active = true;
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.content) return;
        const c = data.content;
        setContent({
          hero: { ...DEFAULT_HERO, ...(c.hero || {}) },
          shop: { ...DEFAULT_SHOP, ...(c.shop || {}) },
          menu: c.menu ?? null,
        });
      })
      .catch(() => {
        // Keep typed defaults if API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return content;
}
EOF

# 9. High-DPI Canvas Crop Engine
cat << 'EOF' > src/admin/utils/cropImage.ts
export interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function renderCroppedWebp(
  imageSrc: string,
  crop: PixelCrop,
  outputWidth: number,
  outputHeight: number,
  quality = 0.86
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load image for cropping'));
    el.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    img,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    outputWidth,
    outputHeight
  );

  return canvas.toDataURL('image/webp', quality);
}
EOF

# 10. Interactive Image Cropper Modal
cat << 'EOF' > src/admin/components/ImageCropperModal.tsx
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
EOF

# 11. Reusable Admin Image Upload Field (drop-in for any section)
cat << 'EOF' > src/admin/components/ImageUploadField.tsx
import React, { useRef, useState } from 'react';
import { ATI_ASPECT_PRESETS, ImageCropperModal } from './ImageCropperModal';

interface Props {
  label: string;
  value?: string;
  preset: keyof typeof ATI_ASPECT_PRESETS;
  onChange: (webpDataUrl: string) => void;
  onRemove?: () => void;
}

export const ImageUploadField: React.FC<Props> = ({
  label,
  value,
  preset,
  onChange,
  onRemove,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#f6efe6]/80">{label}</label>
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#120c08] p-3">
        {value ? (
          <img src={value} alt={label} className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-white/15 text-[11px] text-[#f6efe6]/40">
            No photo
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-lg bg-[#e5a850]/15 px-3 py-1.5 text-xs font-medium text-[#e5a850] hover:bg-[#e5a850]/25"
          >
            {value ? 'Replace & Crop' : 'Upload & Crop'}
          </button>
          {value && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#f6efe6]/60 hover:bg-white/5"
            >
              Remove
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {pendingFile && (
        <ImageCropperModal
          file={pendingFile}
          defaultPreset={preset}
          onCancel={() => setPendingFile(null)}
          onApply={(dataUrl) => {
            onChange(dataUrl);
            setPendingFile(null);
          }}
        />
      )}
    </div>
  );
};
EOF

echo "Phase 1 & Phase 2 scaffold created on branch '$BRANCH' in $REPO_DIR"
