import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { OverlayImage } from './AvatarButton';
import diancheUrl from './assets/dianche.png';

const DESIGN_WIDTH = 1200;
const DESIGN_HEIGHT = 780;
const OVERLAY_SIZE = 96;
const OVERLAY_A = { x: 246, y: 336 };
const OVERLAY_B = { x: 912, y: 122 };
const OVERLAY_CS = [
  { x: 652, y: 272 },
  { x: 748, y: 318 },
  { x: 844, y: 364 },
  { x: 940, y: 410 },
  { x: 1036, y: 456 },
];

interface DiancheCanvasProps {
  puller: OverlayImage | null;
  one: OverlayImage | null;
  five: (OverlayImage | null)[];
  quote: string;
}

const DiancheCanvas = forwardRef<HTMLCanvasElement, DiancheCanvasProps>(
  function DiancheCanvas({ puller, one, five, quote }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useImperativeHandle(ref, () => canvasRef.current as HTMLCanvasElement, []);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const bg = new Image();
      bg.src = diancheUrl;

      const draw = () => {
        if (!bg.naturalWidth || !puller || !one || five.some((o) => !o)) return;
        const dpr = window.devicePixelRatio || 1;
        const width = canvas.clientWidth;
        const height = Math.round(width * (DESIGN_HEIGHT / DESIGN_WIDTH));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        const k = (width * dpr) / DESIGN_WIDTH;
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.clearRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        ctx.drawImage(bg, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        ctx.drawImage(puller.canvas, OVERLAY_A.x, OVERLAY_A.y, OVERLAY_SIZE, OVERLAY_SIZE);
        ctx.drawImage(one.canvas, OVERLAY_B.x, OVERLAY_B.y, OVERLAY_SIZE, OVERLAY_SIZE);
        five.forEach((o, i) => {
          const p = OVERLAY_CS[i];
          if (o && p) ctx.drawImage(o.canvas, p.x, p.y, OVERLAY_SIZE, OVERLAY_SIZE);
        });

        ctx.font = '40px sans-serif';
        ctx.fillStyle = '#222';
        ctx.textAlign = 'center';
        ctx.fillText(`“${quote}”`, DESIGN_WIDTH / 2, 700);
      };

      bg.addEventListener('load', draw);
      window.addEventListener('resize', draw);
      return () => {
        bg.removeEventListener('load', draw);
        window.removeEventListener('resize', draw);
      };
    }, [puller, one, five, quote]);

    return <canvas ref={canvasRef} className="board" width={DESIGN_WIDTH} height={DESIGN_HEIGHT} />;
  },
);

export default DiancheCanvas;
