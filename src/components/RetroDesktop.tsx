import React, { useEffect, useState } from 'react';
import { sound } from '../utils/sound';

interface RetroDesktopProps {
  onOpenQuiz: () => void;
  onLockSite: () => void;
}

type OpenWindowId = 'my-computer' | 'about-txt' | 'recycle-bin';

/* Crisp retro pixel-styled SVG icons */
const IconMyComputer = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" style={{ imageRendering: 'pixelated' }}>
    <rect x="2" y="3" width="20" height="14" fill="#d4d0c8" stroke="#000" strokeWidth="1" />
    <rect x="4" y="5" width="16" height="10" fill="#1e5bb8" />
    <rect x="5" y="6" width="6" height="2" fill="#63b3ed" />
    <rect x="8" y="17" width="8" height="2" fill="#808080" />
    <rect x="5" y="19" width="14" height="2" fill="#d4d0c8" stroke="#000" strokeWidth="0.7" />
  </svg>
);

const IconQuizApp = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" style={{ imageRendering: 'pixelated' }}>
    <rect x="2" y="2" width="20" height="20" fill="#0d2236" stroke="#38d9f5" strokeWidth="1.5" />
    <rect x="5" y="6" width="14" height="3" fill="#ff4b72" />
    <rect x="5" y="11" width="10" height="2" fill="#38d9f5" />
    <rect x="5" y="15" width="12" height="2" fill="#34d399" />
    <rect x="17" y="15" width="2" height="2" fill="#fbbf24" />
  </svg>
);

const IconNotepad = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" style={{ imageRendering: 'pixelated' }}>
    <rect x="4" y="2" width="16" height="20" fill="#ffffff" stroke="#000" strokeWidth="1" />
    <rect x="4" y="2" width="16" height="4" fill="#3a7bd5" />
    <rect x="7" y="9" width="10" height="1.5" fill="#444" />
    <rect x="7" y="12" width="8" height="1.5" fill="#444" />
    <rect x="7" y="15" width="10" height="1.5" fill="#444" />
    <rect x="7" y="18" width="6" height="1.5" fill="#444" />
  </svg>
);

const IconGitHub = () => (
  <svg width="36" height="36" viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="3" fill="#181717" stroke="#e2e8f0" strokeWidth="1" />
    <path
      fill="#ffffff"
      transform="translate(4,4) scale(0.67)"
      d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.7-3.88-1.54-3.88-1.54-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.72-1.52-2.56-.29-5.26-1.28-5.26-5.71 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18a10.8 10.8 0 0 1 2.9-.39c.98 0 1.97.13 2.9.39 2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.09 0 4.44-2.7 5.41-5.27 5.7.41.35.77 1.04.77 2.1 0 1.52-.01 2.75-.01 3.12 0 .3.2.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"
    />
  </svg>
);

const IconLinkedIn = () => (
  <svg width="36" height="36" viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="2" fill="#0a66c2" stroke="#dbeafe" strokeWidth="1" />
    <path
      fill="#ffffff"
      transform="translate(5,5) scale(0.58)"
      d="M4.98 3.5C4.98 4.88 3.86 6 2.48 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 23.5h4V7.5h-4v16zM8.5 7.5h3.8v2.2h.05c.53-1 1.82-2.2 3.75-2.2 4 0 4.74 2.63 4.74 6.05v10h-4v-8.87c0-2.12-.04-4.84-2.95-4.84-2.95 0-3.4 2.3-3.4 4.68v9.03h-4v-16z"
    />
  </svg>
);

const IconInstagram = () => (
  <svg width="36" height="36" viewBox="0 0 24 24">
    <defs>
      <linearGradient id="igGrad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#f58529" />
        <stop offset="50%" stopColor="#dd2a7b" />
        <stop offset="100%" stopColor="#8134af" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="4" fill="url(#igGrad)" stroke="#fce7f3" strokeWidth="1" />
    <rect x="6" y="6" width="12" height="12" rx="3" fill="none" stroke="#fff" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" strokeWidth="1.6" />
    <circle cx="15.7" cy="8.3" r="0.9" fill="#fff" />
  </svg>
);

const IconRecycleBin = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" style={{ imageRendering: 'pixelated' }}>
    <rect x="6" y="6" width="12" height="15" fill="#d4d0c8" stroke="#000" strokeWidth="1" />
    <rect x="4" y="4" width="16" height="3" fill="#a8b4c0" stroke="#000" strokeWidth="1" />
    <rect x="9" y="2" width="6" height="2" fill="#808080" />
    <rect x="9" y="9" width="1.5" height="9" fill="#5b7a99" />
    <rect x="11.5" y="9" width="1.5" height="9" fill="#5b7a99" />
    <rect x="14" y="9" width="1.5" height="9" fill="#5b7a99" />
  </svg>
);

const ShortcutBadge = () => (
  <span className="xp-shortcut-badge" aria-hidden="true">
    ↗
  </span>
);

export const RetroDesktop: React.FC<RetroDesktopProps> = ({ onOpenQuiz, onLockSite }) => {
  const [openWindows, setOpenWindows] = useState<OpenWindowId[]>(['my-computer']);
  const [activeWindow, setActiveWindow] = useState<OpenWindowId | null>('my-computer');
  const [startOpen, setStartOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const openWindow = (id: OpenWindowId) => {
    sound.click();
    setOpenWindows((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveWindow(id);
    setStartOpen(false);
  };

  const closeWindow = (id: OpenWindowId) => {
    sound.click();
    setOpenWindows((prev) => {
      const next = prev.filter((w) => w !== id);
      if (activeWindow === id) {
        setActiveWindow(next[next.length - 1] ?? null);
      }
      return next;
    });
  };

  return (
    <div
      className="xp-desktop-shell"
      onClick={() => {
        setSelectedIcon(null);
        if (startOpen) setStartOpen(false);
      }}
    >
      {/* Floating Desktop Shortcut Icons (Win98/XP style) */}
      <div className="xp-icons-flow" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`xp-shortcut ${selectedIcon === 'my-computer' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedIcon('my-computer');
            openWindow('my-computer');
          }}
        >
          <span className="xp-shortcut-icon">
            <IconMyComputer />
          </span>
          <span className="xp-shortcut-label">My Computer</span>
        </button>

        <button
          type="button"
          className={`xp-shortcut ${selectedIcon === 'quiz' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedIcon('quiz');
            sound.click();
            onOpenQuiz();
          }}
        >
          <span className="xp-shortcut-icon">
            <IconQuizApp />
            <ShortcutBadge />
          </span>
          <span className="xp-shortcut-label">Makro_Quiz.exe</span>
        </button>

        <button
          type="button"
          className={`xp-shortcut ${selectedIcon === 'about' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedIcon('about');
            openWindow('about-txt');
          }}
        >
          <span className="xp-shortcut-icon">
            <IconNotepad />
          </span>
          <span className="xp-shortcut-label">About_Me.txt</span>
        </button>

        <a
          className={`xp-shortcut ${selectedIcon === 'github' ? 'selected' : ''}`}
          href="https://github.com/roccopoc"
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            setSelectedIcon('github');
            sound.click();
          }}
        >
          <span className="xp-shortcut-icon">
            <IconGitHub />
            <ShortcutBadge />
          </span>
          <span className="xp-shortcut-label">GitHub</span>
        </a>

        <a
          className={`xp-shortcut ${selectedIcon === 'linkedin' ? 'selected' : ''}`}
          href="https://www.linkedin.com/in/rokas-pocius-5a6515298/"
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            setSelectedIcon('linkedin');
            sound.click();
          }}
        >
          <span className="xp-shortcut-icon">
            <IconLinkedIn />
            <ShortcutBadge />
          </span>
          <span className="xp-shortcut-label">LinkedIn</span>
        </a>

        <a
          className={`xp-shortcut ${selectedIcon === 'instagram' ? 'selected' : ''}`}
          href="https://instagram.com/p.ocius"
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            setSelectedIcon('instagram');
            sound.click();
          }}
        >
          <span className="xp-shortcut-icon">
            <IconInstagram />
            <ShortcutBadge />
          </span>
          <span className="xp-shortcut-label">@p.ocius</span>
        </a>
      </div>

      {/* Recycle Bin in bottom-right corner */}
      <div className="xp-recycle-corner" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`xp-shortcut ${selectedIcon === 'recycle' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedIcon('recycle');
            openWindow('recycle-bin');
          }}
        >
          <span className="xp-shortcut-icon">
            <IconRecycleBin />
          </span>
          <span className="xp-shortcut-label">Recycle Bin</span>
        </button>
      </div>

      {/* My Computer / Freelance Developer Explorer Window */}
      {openWindows.includes('my-computer') && (
        <section
          className={`xp-window xp-window-explorer ${
            activeWindow === 'my-computer' ? 'is-active' : ''
          }`}
          onClick={(e) => {
            e.stopPropagation();
            setActiveWindow('my-computer');
          }}
        >
          <div className="xp-titlebar">
            <div className="xp-titlebar-left">
              <span className="xp-title-dot" />
              <span>My Computer — Rokas Pocius (Freelance Developer)</span>
            </div>
            <div className="xp-titlebar-controls">
              <button
                type="button"
                className="xp-win-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  closeWindow('my-computer');
                }}
                aria-label="Minimize"
              >
                _
              </button>
              <button
                type="button"
                className="xp-win-btn xp-win-close"
                onClick={(e) => {
                  e.stopPropagation();
                  closeWindow('my-computer');
                }}
                aria-label="Close"
              >
                ×
              </button>
            </div>
          </div>

          <div className="xp-addressbar">
            <span className="xp-address-label">Address</span>
            <div className="xp-address-input">C:\Users\Rokas\pocius.fun</div>
          </div>

          <div className="xp-explorer-body">
            {/* Left XP Explorer Sidebar */}
            <aside className="xp-explorer-sidebar">
              <div className="xp-side-card">
                <div className="xp-side-card-head">Developer Tasks</div>
                <div className="xp-side-card-body">
                  <button
                    type="button"
                    className="xp-side-link"
                    onClick={() => openWindow('about-txt')}
                  >
                    📄 Read About_Me.txt
                  </button>
                  <button type="button" className="xp-side-link" onClick={onOpenQuiz}>
                    🎮 Launch Makro_Quiz.exe
                  </button>
                  <a
                    className="xp-side-link"
                    href="https://instagram.com/p.ocius"
                    target="_blank"
                    rel="noreferrer"
                  >
                    💬 DM @p.ocius
                  </a>
                </div>
              </div>

              <div className="xp-side-card">
                <div className="xp-side-card-head">Core Stack</div>
                <div className="xp-side-card-body xp-stack-list">
                  <span>TypeScript / React</span>
                  <span>Node.js / Next.js</span>
                  <span>Python / Automation</span>
                  <span>UI Systems &amp; Web Apps</span>
                </div>
              </div>
            </aside>

            {/* Right XP Explorer Content */}
            <div className="xp-explorer-main">
              <div className="xp-section-title">Available Services &amp; Builds</div>
              <div className="xp-drive-grid">
                <button
                  type="button"
                  className="xp-drive-item"
                  onClick={() => openWindow('about-txt')}
                >
                  <IconNotepad />
                  <div>
                    <div className="xp-drive-name">Full-Stack Web Apps</div>
                    <div className="xp-drive-meta">React, TypeScript, APIs</div>
                  </div>
                </button>

                <button type="button" className="xp-drive-item" onClick={onOpenQuiz}>
                  <IconQuizApp />
                  <div>
                    <div className="xp-drive-name">Makro_Quiz.exe</div>
                    <div className="xp-drive-meta">191 Qs · Interactive Study Tool</div>
                  </div>
                </button>
              </div>

              <div className="xp-section-title" style={{ marginTop: '14px' }}>
                Network Places (External Links)
              </div>
              <div className="xp-drive-grid">
                <a
                  className="xp-drive-item"
                  href="https://github.com/roccopoc"
                  target="_blank"
                  rel="noreferrer"
                >
                  <IconGitHub />
                  <div>
                    <div className="xp-drive-name">GitHub (roccopoc)</div>
                    <div className="xp-drive-meta">Open-source &amp; client code</div>
                  </div>
                </a>

                <a
                  className="xp-drive-item"
                  href="https://www.linkedin.com/in/rokas-pocius-5a6515298/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <IconLinkedIn />
                  <div>
                    <div className="xp-drive-name">LinkedIn Profile</div>
                    <div className="xp-drive-meta">Experience &amp; freelance inquiries</div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* About_Me.txt Notepad Window */}
      {openWindows.includes('about-txt') && (
        <section
          className={`xp-window xp-window-notepad ${
            activeWindow === 'about-txt' ? 'is-active' : ''
          }`}
          onClick={(e) => {
            e.stopPropagation();
            setActiveWindow('about-txt');
          }}
        >
          <div className="xp-titlebar">
            <div className="xp-titlebar-left">
              <span>About_Me.txt — Notepad</span>
            </div>
            <div className="xp-titlebar-controls">
              <button
                type="button"
                className="xp-win-btn xp-win-close"
                onClick={(e) => {
                  e.stopPropagation();
                  closeWindow('about-txt');
                }}
                aria-label="Close Notepad"
              >
                ×
              </button>
            </div>
          </div>
          <div className="xp-notepad-body">
            <pre className="xp-notepad-text">{`ROKAS POCIUS (@p.ocius)
Freelance Software & Web Developer
==================================

I design and build fast, minimal web applications,
interactive tools, and custom automation workflows.

Stack:
- Frontend: React, TypeScript, Vite, Next.js
- Backend:  Node.js, Python, REST/GraphQL, Firebase
- Design:   Pixel-crisp retro & minimal interfaces

Open for freelance projects & collaborations.
Ping me on IG (@p.ocius) or LinkedIn.`}</pre>
          </div>
        </section>
      )}

      {/* Recycle Bin Window */}
      {openWindows.includes('recycle-bin') && (
        <section
          className={`xp-window xp-window-dialog ${
            activeWindow === 'recycle-bin' ? 'is-active' : ''
          }`}
          onClick={(e) => {
            e.stopPropagation();
            setActiveWindow('recycle-bin');
          }}
        >
          <div className="xp-titlebar">
            <div className="xp-titlebar-left">
              <span>Recycle Bin</span>
            </div>
            <div className="xp-titlebar-controls">
              <button
                type="button"
                className="xp-win-btn xp-win-close"
                onClick={(e) => {
                  e.stopPropagation();
                  closeWindow('recycle-bin');
                }}
              >
                ×
              </button>
            </div>
          </div>
          <div className="xp-notepad-body" style={{ padding: '16px', textAlign: 'center' }}>
            <p style={{ margin: '0 0 10px', fontSize: '13px', color: '#111' }}>
              Recycle Bin is empty. Zero bad code left behind.
            </p>
            <button
              type="button"
              className="xp-classic-btn"
              onClick={() => closeWindow('recycle-bin')}
            >
              OK
            </button>
          </div>
        </section>
      )}

      {/* Windows XP Start Menu Popup */}
      {startOpen && (
        <div className="xp-start-menu" onClick={(e) => e.stopPropagation()}>
          <div className="xp-start-header">
            <div className="xp-start-avatar">RP</div>
            <div>
              <div className="xp-start-name">Rokas Pocius</div>
              <div className="xp-start-role">Freelance Developer</div>
            </div>
          </div>

          <div className="xp-start-cols">
            <div className="xp-start-left">
              <button type="button" className="xp-start-item" onClick={onOpenQuiz}>
                <IconQuizApp />
                <div>
                  <div className="xp-start-item-title">Makro_Quiz.exe</div>
                  <div className="xp-start-item-sub">191 Qs · Macroeconomics</div>
                </div>
              </button>
              <a
                className="xp-start-item"
                href="https://github.com/roccopoc"
                target="_blank"
                rel="noreferrer"
              >
                <IconGitHub />
                <div>
                  <div className="xp-start-item-title">GitHub</div>
                  <div className="xp-start-item-sub">github.com/roccopoc</div>
                </div>
              </a>
              <a
                className="xp-start-item"
                href="https://www.linkedin.com/in/rokas-pocius-5a6515298/"
                target="_blank"
                rel="noreferrer"
              >
                <IconLinkedIn />
                <div>
                  <div className="xp-start-item-title">LinkedIn</div>
                  <div className="xp-start-item-sub">Connect &amp; Hire</div>
                </div>
              </a>
              <a
                className="xp-start-item"
                href="https://instagram.com/p.ocius"
                target="_blank"
                rel="noreferrer"
              >
                <IconInstagram />
                <div>
                  <div className="xp-start-item-title">Instagram</div>
                  <div className="xp-start-item-sub">@p.ocius</div>
                </div>
              </a>
            </div>

            <div className="xp-start-right">
              <button
                type="button"
                className="xp-start-right-link"
                onClick={() => openWindow('my-computer')}
              >
                My Computer
              </button>
              <button
                type="button"
                className="xp-start-right-link"
                onClick={() => openWindow('about-txt')}
              >
                About_Me.txt
              </button>
              <button
                type="button"
                className="xp-start-right-link"
                onClick={() => openWindow('recycle-bin')}
              >
                Recycle Bin
              </button>
            </div>
          </div>

          <div className="xp-start-footer">
            <button
              type="button"
              className="xp-logoff-btn"
              onClick={() => {
                sound.click();
                setStartOpen(false);
                onLockSite();
              }}
            >
              Lock Session
            </button>
          </div>
        </div>
      )}

      {/* Windows XP Bottom Taskbar */}
      <footer className="xp-taskbar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`xp-start-button ${startOpen ? 'active' : ''}`}
          onClick={() => {
            sound.click();
            setStartOpen((v) => !v);
          }}
        >
          <span className="xp-win-flag" aria-hidden="true">
            <span style={{ background: '#f25022' }} />
            <span style={{ background: '#7fba00' }} />
            <span style={{ background: '#00a4ef' }} />
            <span style={{ background: '#ffb900' }} />
          </span>
          <span>start</span>
        </button>

        <div className="xp-taskbar-tasks">
          {openWindows.map((wId) => {
            const label =
              wId === 'my-computer'
                ? 'My Computer'
                : wId === 'about-txt'
                ? 'About_Me.txt'
                : 'Recycle Bin';
            return (
              <button
                key={wId}
                type="button"
                className={`xp-task-tab ${activeWindow === wId ? 'active' : ''}`}
                onClick={() => {
                  sound.click();
                  setActiveWindow(wId);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="xp-tray">
          <span className="xp-tray-tag">@p.ocius</span>
          <span className="xp-tray-clock">{clock}</span>
        </div>
      </footer>
    </div>
  );
};
