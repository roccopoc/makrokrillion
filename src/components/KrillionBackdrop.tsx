import React from 'react';

interface KrillionBackdropProps {
  /** 0 = surface/home screen (boat visible), 0.1..1.0 = submerged quiz depth */
  depthProgress?: number;
  depthMeters?: number;
}

export const KrillionBackdrop: React.FC<KrillionBackdropProps> = ({
  depthProgress = 0,
  depthMeters = 0,
}) => {
  // On home screen (depthProgress === 0), waterline is around 45vh.
  // As you dive deeper, waterline rises off-screen so you're fully submerged.
  const waterlineVh = Math.max(-15, 44 - depthProgress * 65);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: 'linear-gradient(180deg, #0d2236 0%, #071422 45%, #020810 100%)',
      }}
    >
      {/* Sky section above waterline */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: `${Math.max(0, waterlineVh)}vh`,
          background: 'linear-gradient(180deg, #9acae0 0%, #c6e2ee 55%, #e4f2f6 100%)',
          transition: 'height 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          overflow: 'hidden',
        }}
      >
        {/* Pixel sun in top-right */}
        <div
          style={{
            position: 'absolute',
            top: '-18px',
            right: '8%',
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,214,102,0.55) 0%, rgba(255,214,102,0) 70%)',
          }}
        />
        <svg
          width="88"
          height="64"
          viewBox="0 0 22 16"
          style={{
            position: 'absolute',
            top: 0,
            right: '10%',
            imageRendering: 'pixelated',
            opacity: 0.78,
          }}
        >
          <rect x="4" y="0" width="14" height="4" fill="#f7d36a" />
          <rect x="2" y="4" width="18" height="4" fill="#f7d36a" />
          <rect x="4" y="8" width="14" height="3" fill="#f7d36a" />
          <rect x="7" y="11" width="8" height="2" fill="#f7d36a" />
        </svg>

        {/* Pixel clouds */}
        <svg
          width="240"
          height="52"
          viewBox="0 0 60 13"
          style={{
            position: 'absolute',
            top: '6%',
            left: '14%',
            imageRendering: 'pixelated',
            opacity: 0.9,
          }}
        >
          <rect x="14" y="2" width="18" height="3" fill="#ffffff" />
          <rect x="8" y="5" width="32" height="3" fill="#ffffff" />
          <rect x="2" y="8" width="48" height="3" fill="#eef6fa" />
          <rect x="10" y="11" width="34" height="2" fill="#dcecf3" />
        </svg>

        <svg
          width="190"
          height="46"
          viewBox="0 0 48 12"
          style={{
            position: 'absolute',
            top: '28%',
            left: '36%',
            imageRendering: 'pixelated',
            opacity: 0.88,
          }}
        >
          <rect x="16" y="1" width="14" height="3" fill="#ffffff" />
          <rect x="10" y="4" width="26" height="3" fill="#ffffff" />
          <rect x="4" y="7" width="38" height="3" fill="#eef6fa" />
          <rect x="12" y="10" width="24" height="2" fill="#dcecf3" />
        </svg>

        <svg
          width="160"
          height="40"
          viewBox="0 0 40 10"
          style={{
            position: 'absolute',
            top: '36%',
            right: '3%',
            imageRendering: 'pixelated',
            opacity: 0.72,
          }}
        >
          <rect x="12" y="1" width="14" height="3" fill="#ffffff" />
          <rect x="6" y="4" width="26" height="3" fill="#ffffff" />
          <rect x="2" y="7" width="36" height="3" fill="#e5f2f7" />
        </svg>
      </div>

      {/* Pixel boat sitting on the waterline */}
      {waterlineVh > 4 && (
        <div
          className="animate-bob"
          style={{
            position: 'absolute',
            top: `calc(${waterlineVh}vh - 46px)`,
            left: '23%',
            transition: 'top 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            zIndex: 2,
          }}
        >
          <svg
            width="92"
            height="52"
            viewBox="0 0 23 13"
            style={{ imageRendering: 'pixelated' }}
          >
            {/* Pink flag */}
            <rect x="7" y="1" width="5" height="2" fill="#ff4b72" />
            <rect x="8" y="3" width="4" height="1" fill="#ff4b72" />
            {/* Mast */}
            <rect x="12" y="1" width="1" height="5" fill="#0d1b2a" />
            {/* Cabin */}
            <rect x="10" y="6" width="5" height="3" fill="#0d1b2a" />
            <rect x="11" y="7" width="2" height="1" fill="#6395b8" />
            <rect x="15" y="7" width="1" height="2" fill="#0d1b2a" />
            {/* Hull */}
            <rect x="4" y="9" width="16" height="2" fill="#0a1622" />
            <rect x="5" y="11" width="13" height="2" fill="#071019" />
            <rect x="2" y="8" width="2" height="1" fill="#0a1622" />
          </svg>
        </div>
      )}

      {/* Subtle horizon wave line */}
      {waterlineVh > 0 && (
        <div
          style={{
            position: 'absolute',
            top: `${waterlineVh}vh`,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, rgba(56,217,245,0.22) 0%, rgba(16,42,66,0.9) 50%, rgba(56,217,245,0.22) 100%)',
            transition: 'top 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      )}

      {/* Soft veil to keep UI readable */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(3,10,18,0.18) 0%, rgba(3,10,18,0.08) 35%, rgba(3,10,18,0.28) 100%)',
        }}
      />

      {/* Ambient deep-sea pixel fish silhouettes */}
      <svg
        width="36"
        height="18"
        viewBox="0 0 12 6"
        style={{
          position: 'absolute',
          bottom: '22%',
          left: '14%',
          opacity: 0.14,
          imageRendering: 'pixelated',
        }}
      >
        <rect x="3" y="1" width="5" height="4" fill="#38d9f5" />
        <rect x="2" y="2" width="8" height="2" fill="#38d9f5" />
        <rect x="0" y="1" width="2" height="1" fill="#38d9f5" />
        <rect x="0" y="4" width="2" height="1" fill="#38d9f5" />
      </svg>

      <svg
        width="28"
        height="14"
        viewBox="0 0 10 5"
        style={{
          position: 'absolute',
          bottom: '34%',
          right: '24%',
          opacity: 0.12,
          imageRendering: 'pixelated',
        }}
      >
        <rect x="2" y="1" width="5" height="3" fill="#ff4b72" />
        <rect x="0" y="2" width="9" height="1" fill="#ff4b72" />
        <rect x="8" y="0" width="2" height="1" fill="#ff4b72" />
        <rect x="8" y="4" width="2" height="1" fill="#ff4b72" />
      </svg>

      {/* Right-side Depth Gauge Ruler (just like Krillion) */}
      <div
        style={{
          position: 'absolute',
          top: `${Math.max(8, waterlineVh + 1)}vh`,
          right: '6%',
          bottom: '6%',
          width: '48px',
          borderRight: '1px solid rgba(138, 164, 184, 0.18)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          paddingRight: '8px',
          transition: 'top 700ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {[0, 50, 100, 150, 200].map((offset) => {
          const val = depthMeters + offset;
          return (
            <div
              key={offset}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'rgba(138, 164, 184, 0.42)',
              }}
            >
              <span>{val}m</span>
              <span
                style={{
                  width: offset % 100 === 0 ? '10px' : '5px',
                  height: '1px',
                  background: 'rgba(138, 164, 184, 0.25)',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
