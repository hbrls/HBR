import { useEffect, useRef, useState } from 'react';

export interface OverlayImage {
  canvas: HTMLCanvasElement;
  url: string;
}

interface AvatarButtonProps {
  label?: string;
  defaultUrl: string;
  onOverlay: (overlay: OverlayImage | null) => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function processImage(src: string): Promise<OverlayImage> {
  const img = await loadImage(src);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const buf = document.createElement('canvas');
  buf.width = 480;
  buf.height = 480;
  buf.getContext('2d')!.drawImage(img, sx, sy, side, side, 0, 0, 480, 480);
  return { canvas: buf, url: buf.toDataURL('image/jpeg') };
}

export default function AvatarButton({ label, defaultUrl, onOverlay }: AvatarButtonProps) {
  const [overlay, setOverlay] = useState<OverlayImage | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    processImage(defaultUrl).then(setOverlay);
  }, [defaultUrl]);

  useEffect(() => {
    onOverlay(overlay);
  }, [overlay, onOverlay]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    try {
      setOverlay(await processImage(objectUrl));
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  return (
    <>
      {label && <span className="label">{label}</span>}
      <button
        className="avatar-btn"
        type="button"
        onClick={() => inputRef.current?.click()}
      >
        {overlay && <img src={overlay.url} alt={label ?? ''} />}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
    </>
  );
}
