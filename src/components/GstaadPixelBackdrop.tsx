import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  speed: number;
  drift: number;
  size: number;
  alpha: number;
}

/**
 * Animated 320x180 pixel-art winter scene of Gstaad Palace (Swiss Alps)
 * rendered on a pixelated canvas for an authentic retro GIF wallpaper feel.
 */
export const GstaadPixelBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 180;
    canvas.width = W;
    canvas.height = H;

    // Seed snowflakes
    const flakes: Snowflake[] = Array.from({ length: 95 }, (_, i) => ({
      x: (i * 37) % W,
      y: (i * 53) % H,
      speed: 0.16 + (i % 4) * 0.08,
      drift: ((i % 3) - 1) * 0.08,
      size: i % 5 === 0 ? 2 : 1,
      alpha: 0.45 + (i % 5) * 0.11,
    }));

    // Pre-draw static pixel scene onto an offscreen canvas so each frame only animates lights, flags, smoke & snow
    const staticCanvas = document.createElement('canvas');
    staticCanvas.width = W;
    staticCanvas.height = H;
    const s = staticCanvas.getContext('2d')!;

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      s.fillStyle = color;
      s.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    // 1. Twilight winter sky bands
    const skyColors = [
      '#183c6b',
      '#1e487c',
      '#27568e',
      '#3265a0',
      '#3e76b2',
      '#4f88c2',
      '#649bd1',
      '#7ab0de',
    ];
    skyColors.forEach((c, idx) => {
      px(0, idx * 16, W, 16, c);
    });

    // Subtle twilight stars
    [
      [24, 14], [58, 9], [92, 22], [190, 12], [238, 19], [288, 10], [305, 28],
    ].forEach(([sx, sy]) => {
      px(sx, sy, 1, 1, 'rgba(235, 246, 255, 0.7)');
    });

    // 2. Distant Swiss Alps peaks (right & center-left)
    const drawMountain = (peakX: number, peakY: number, halfW: number, baseColor: string, snowColor: string) => {
      for (let dy = 0; dy < H - peakY; dy++) {
        const span = Math.floor((dy / (H - peakY)) * halfW * 2);
        const startX = peakX - Math.floor(span / 2);
        px(startX, peakY + dy, span, 1, baseColor);
        // Snow on sunlit right/ridge side
        const snowSpan = Math.max(1, Math.floor(span * (dy < 26 ? 0.85 : 0.42)));
        px(peakX - Math.floor(snowSpan * 0.35), peakY + dy, snowSpan, 1, snowColor);
      }
    };

    drawMountain(255, 16, 130, '#4f7396', '#dcebf7');
    drawMountain(195, 38, 95, '#3b5c7d', '#c7deef');
    drawMountain(45, 42, 105, '#325170', '#bfd7eb');

    // 3. Midground snowy ridge & pine forest
    px(0, 92, W, 88, '#233f5b');
    for (let x = 0; x < W; x += 7) {
      const treeH = 12 + ((x * 13) % 14);
      const baseY = 98 + ((x * 7) % 10);
      for (let row = 0; row < treeH; row++) {
        const w = 1 + Math.floor((row / treeH) * 7);
        px(x - Math.floor(w / 2), baseY - treeH + row, w, 1, row % 3 === 0 ? '#a8c6df' : '#18334a');
      }
    }

    // 4. Distant village chalets on the right slope
    [
      [226, 76], [244, 80], [264, 74], [278, 84], [295, 79],
    ].forEach(([cx, cy]) => {
      px(cx, cy, 8, 5, '#4c3e3a');
      px(cx - 1, cy - 2, 10, 2, '#e3eff9');
      px(cx + 2, cy + 2, 2, 2, '#ffcf6e');
    });

    // 5. Gstaad Palace — Left Wing
    px(64, 88, 44, 34, '#c7d3de');
    px(62, 85, 48, 4, '#2f323b'); // dark slate roof
    px(63, 84, 46, 2, '#e5f0f9'); // snow on roof
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        px(68 + c * 7, 92 + r * 8, 3, 4, '#ffd782');
      }
    }

    // 6. Gstaad Palace — Main Tower & Turrets
    // Lower podium / grand hall
    px(104, 114, 72, 24, '#e5edf4');
    px(102, 112, 76, 3, '#b4c6d6');
    for (let c = 0; c < 7; c++) {
      px(110 + c * 9, 118, 4, 6, '#ffcf6b');
    }

    // Main central castle block
    px(112, 62, 48, 52, '#f2f6fa');
    px(112, 62, 5, 52, '#dce6ef'); // subtle left shading
    px(155, 62, 5, 52, '#ffffff'); // right highlight

    // Battlements / top cornice
    for (let x = 112; x < 160; x += 4) {
      px(x, 59, 2, 3, '#f2f6fa');
    }

    // Left turret + tall conical spire
    px(110, 48, 11, 66, '#eef3f8');
    px(109, 46, 13, 3, '#ffffff');
    // Conical spire
    for (let dy = 0; dy < 20; dy++) {
      const w = 1 + Math.floor((dy / 20) * 10);
      px(115 - Math.floor(w / 2), 26 + dy, w, 1, '#33292a');
    }
    px(115, 20, 1, 6, '#2b2426'); // spire finial

    // Right turret
    px(153, 52, 9, 62, '#eef3f8');
    px(152, 50, 11, 3, '#ffffff');
    px(157, 41, 1, 9, '#2b2426'); // flagpole

    // Palace main tower windows (grid)
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 5; col++) {
        const wx = 122 + col * 6;
        const wy = 68 + row * 7;
        px(wx, wy, 3, 4, (row + col) % 4 === 0 ? '#ffe5a3' : '#ffbf59');
      }
    }

    // 7. Foreground Pine Trees (left & center)
    const drawPine = (tx: number, ty: number, height: number) => {
      for (let row = 0; row < height; row++) {
        const w = 1 + Math.floor((row / height) * (height * 0.58));
        px(tx - Math.floor(w / 2), ty + row, w, 1, row % 4 === 0 ? '#cfe3f5' : '#12293d');
      }
    };
    drawPine(88, 116, 30);
    drawPine(100, 120, 26);
    drawPine(172, 112, 34);
    drawPine(188, 124, 24);
    drawPine(28, 118, 32);
    drawPine(232, 108, 28);

    // 8. Foreground Snow-Covered Chalets
    // Left chalet
    px(6, 132, 42, 24, '#4b3832');
    px(2, 128, 50, 5, '#e8f3fc');
    px(2, 133, 50, 1, '#ffb86c'); // warm roof trim lights
    px(16, 140, 5, 5, '#ffd478');
    px(28, 140, 5, 5, '#ffd478');

    // Bottom-right grand chalet roofs
    px(136, 146, 110, 34, '#3d2e2a');
    px(128, 140, 122, 7, '#e9f3fc');
    px(128, 147, 122, 1, '#ffaf59');
    px(154, 156, 8, 6, '#ffd478');
    px(178, 156, 8, 6, '#ffd478');
    px(208, 158, 10, 7, '#ffd478');

    px(248, 136, 72, 44, '#382a26');
    px(242, 130, 78, 7, '#e9f3fc');
    px(242, 137, 78, 1, '#ffaf59');

    // Snowy ground banks
    px(0, 164, 140, 16, '#cfe2f2');
    px(0, 170, 320, 10, '#bdd4e8');

    let animId = 0;
    let tick = 0;
    let lastTime = 0;

    const render = (time: number) => {
      animId = requestAnimationFrame(render);
      // ~18fps retro pixel-art GIF cadence
      if (time - lastTime < 55) return;
      lastTime = time;
      tick++;

      // Draw static base
      ctx.drawImage(staticCanvas, 0, 0);

      // Animated fluttering Swiss flags on Gstaad Palace turrets
      const flagWave = tick % 6 < 3 ? 0 : 1;
      ctx.fillStyle = '#e53935';
      ctx.fillRect(116, 21 + flagWave, 5, 3);
      ctx.fillRect(158, 42 + (1 - flagWave), 5, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(118, 22 + flagWave, 1, 1);
      ctx.fillRect(160, 43 + (1 - flagWave), 1, 1);

      // Subtle warm window twinkle on palace
      if (tick % 14 < 7) {
        ctx.fillStyle = '#fff2c2';
        ctx.fillRect(128, 75, 3, 4);
        ctx.fillRect(140, 89, 3, 4);
      }

      // Gentle chimney smoke puff
      const smokePhase = (tick >> 2) % 8;
      ctx.fillStyle = 'rgba(226, 240, 252, 0.35)';
      ctx.fillRect(82 + (smokePhase % 2), 82 - smokePhase, 2, 2);
      ctx.fillRect(84 - (smokePhase % 2), 79 - smokePhase, 2, 1);

      // Falling pixel snowflakes
      for (const f of flakes) {
        f.y += f.speed;
        f.x += f.drift + Math.sin((tick + f.y) * 0.04) * 0.08;
        if (f.y >= H) {
          f.y = -2;
          f.x = (f.x + 41) % W;
        }
        if (f.x < 0) f.x += W;
        if (f.x >= W) f.x -= W;

        ctx.fillStyle = `rgba(240, 248, 255, ${f.alpha})`;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        background: '#183c6b',
        pointerEvents: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          imageRendering: 'pixelated',
          display: 'block',
        }}
      />
      {/* Subtle vignette for icon label readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at center, rgba(10,25,48,0.06) 0%, rgba(7,16,32,0.28) 100%)',
        }}
      />
    </div>
  );
};
