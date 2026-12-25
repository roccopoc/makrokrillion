import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/sound';
import '../styles/lecture-escape.css';

interface LectureEscapeGameProps {
  onBackToDesktop: () => void;
}

const BASE = import.meta.env.BASE_URL;
const GAME_URL = `${BASE}dont-get-called-on/index.html`;
const ICON_URL = `${BASE}dont-get-called-on/look/app-icon.png`;
const PASSWORD = 'Alpaca';
const UNLOCK_KEY = 'lecture_unlocked';

/* The Unity web build lives in public/dont-get-called-on. It runs in an iframe so that
   closing the window frees everything it was using. The game is only loaded after the password. */
export const LectureEscapeGame: React.FC<LectureEscapeGameProps> = ({ onBackToDesktop }) => {
  const windowRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [unlocked, setUnlocked] = useState<boolean>(() => localStorage.getItem(UNLOCK_KEY) === '1');
  const [password, setPassword] = useState('');
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    // QUIT in the game's pause menu
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      if (e.data === 'dont-get-called-on:quit') onBackToDesktop();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onBackToDesktop]);

  const focusGame = () => frameRef.current?.contentWindow?.focus();

  const toggleFullscreen = () => {
    sound.click();
    const change = document.fullscreenElement
      ? document.exitFullscreen()
      : windowRef.current?.requestFullscreen();
    change?.catch(() => {}).finally(focusGame);
  };

  const unlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() !== PASSWORD) {
      setWrong(true);
      return;
    }
    sound.click();
    localStorage.setItem(UNLOCK_KEY, '1');
    setWrong(false);
    setUnlocked(true);
  };

  return (
    <section className="lecture-game" ref={windowRef}>
      <div className="xp-titlebar">
        <div className="xp-titlebar-left">
          <span className="xp-title-dot" />
          <span>Class_Escape.exe</span>
        </div>
        <div className="xp-titlebar-controls">
          {unlocked && document.fullscreenEnabled && (
            <button type="button" className="xp-win-btn" onClick={toggleFullscreen} aria-label="Full screen">
              □
            </button>
          )}
          <button
            type="button"
            className="xp-win-btn xp-win-close"
            onClick={() => {
              sound.click();
              onBackToDesktop();
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      </div>

      {unlocked ? (
        <iframe
          ref={frameRef}
          className="lecture-game-frame"
          src={GAME_URL}
          title="Don't Get Called On!"
          allow="autoplay; fullscreen; gamepad"
          onLoad={focusGame}
        />
      ) : (
        <form className="lecture-gate" onSubmit={unlock}>
          <div className="lecture-gate-box">
            <div className="lecture-gate-head">
              <img src={ICON_URL} alt="" width={40} height={40} draggable={false} />
              <div>
                <p className="lecture-gate-title">Enter Password</p>
                <p className="lecture-gate-text">Type the password to get into the lecture hall.</p>
              </div>
            </div>
            <label className="lecture-gate-field">
              <span>Password:</span>
              <input
                type="password"
                autoFocus
                value={password}
                aria-invalid={wrong}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setWrong(false);
                }}
              />
            </label>
            {wrong && (
              <p className="lecture-gate-error" role="alert">
                Wrong password. Try again.
              </p>
            )}
            <div className="lecture-gate-buttons">
              <button type="submit" className="lecture-gate-btn lecture-gate-default">
                OK
              </button>
              <button
                type="button"
                className="lecture-gate-btn"
                onClick={() => {
                  sound.click();
                  onBackToDesktop();
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
};
