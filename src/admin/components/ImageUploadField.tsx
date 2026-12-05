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
  const [loadingCurrent, setLoadingCurrent] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = '';
  };

  const handleCropCurrent = async () => {
    if (!value) return;
    setLoadingCurrent(true);
    try {
      const res = await fetch(value);
      const blob = await res.blob();
      const ext = blob.type.split('/')[1] || 'png';
      const file = new File([blob], `current.${ext}`, { type: blob.type || 'image/png' });
      setPendingFile(file);
    } catch {
      alert('Could not load the current image for cropping.');
    } finally {
      setLoadingCurrent(false);
    }
  };

  const isWide = String(preset).toLowerCase().includes('hero') || String(preset).includes('16');

  return (
    <div className="adm-field">
      <label className="adm-label">{label}</label>
      <div className="adm-upload-box">
        {value ? (
          <img
            src={value}
            alt={label}
            className={`adm-upload-thumb ${isWide ? 'adm-upload-thumb--wide' : ''}`}
          />
        ) : (
          <div className="adm-upload-empty">No photo</div>
        )}

        <div className="adm-upload-actions">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="adm-btn adm-btn--ghost"
          >
            {value ? 'Replace' : 'Upload & Crop'}
          </button>

          {value && (
            <button
              type="button"
              disabled={loadingCurrent}
              onClick={handleCropCurrent}
              className="adm-btn adm-btn--ghost"
            >
              {loadingCurrent ? 'Loading…' : 'Crop'}
            </button>
          )}

          {value && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="adm-btn adm-btn--ghost adm-icon-btn--danger"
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
          style={{ display: 'none' }}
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
