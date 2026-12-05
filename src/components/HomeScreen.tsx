import React from 'react';
import type { QuizMode, QuizSettings } from '../types/quiz';

interface HomeScreenProps {
  totalQuestions: number;
  topics: { name: string; count: number }[];
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  selectedMode: QuizMode;
  onSelectMode: (mode: QuizMode) => void;
  mistakesCount: number;
  diveCount: number;
  bestStreak: number;
  bestScore: number;
  settings: QuizSettings;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenBank: () => void;
  onStartDive: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  totalQuestions,
  topics,
  selectedTopic,
  onSelectTopic,
  selectedMode,
  onSelectMode,
  mistakesCount,
  diveCount,
  bestStreak,
  bestScore,
  settings,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onOpenBank,
  onStartDive,
}) => {
  const activeCount =
    selectedMode === 'daily'
      ? Math.min(settings.questionCount || 10, totalQuestions)
      : selectedMode === 'mistakes'
      ? mistakesCount
      : selectedMode === 'topic'
      ? topics.find((t) => t.name === selectedTopic)?.count ?? 0
      : totalQuestions;

  const timerLabel = 'no timer';

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 24px 28px',
      }}
    >
      {/* Top corner controls (Krillion style) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          maxWidth: '1120px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <button
          className="krillion-icon-btn"
          onClick={onOpenBank}
          title="Klausimų bankas (Study Bank)"
          aria-label="Open Study Bank"
        >
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px', lineHeight: 1 }}>≡</span>
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <button
            className="krillion-icon-btn"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-label="Toggle sound"
          >
            <span style={{ fontSize: '13px' }}>{soundEnabled ? '🔊' : '🔇'}</span>
          </button>
          <button
            className="krillion-icon-btn"
            onClick={onOpenSettings}
            title="Quiz settings"
            aria-label="Open settings"
          >
            <span style={{ fontSize: '13px' }}>⚙</span>
          </button>
        </div>
      </div>

      {/* Hero Title above waterline */}
      <div
        style={{
          textAlign: 'center',
          marginTop: '-16px',
          marginBottom: 'auto',
          paddingTop: '16px',
        }}
      >
        <h1
          className="krillion-title"
          style={{
            fontSize: 'clamp(40px, 7vw, 68px)',
            margin: 0,
            lineHeight: 1.05,
          }}
        >
          MAKRO
        </h1>
        <p
          className="font-mono"
          style={{
            color: '#2596b8',
            fontWeight: 700,
            fontSize: '13px',
            letterSpacing: '0.28em',
            margin: '10px 0 6px',
            textTransform: 'uppercase',
          }}
        >
          THE DAILY DIVE
        </p>
        <p
          className="font-mono"
          style={{
            color: '#2b475c',
            fontSize: '12px',
            letterSpacing: '0.06em',
            margin: 0,
          }}
        >
          {activeCount} questions · {timerLabel} · faster answers sink deeper
        </p>
      </div>

      {/* Underwater Control Deck */}
      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          margin: '0 auto',
          paddingTop: '48px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        {/* Mode / Topic Status Card (like PUFFER PARTY card in Krillion) */}
        <div style={{ position: 'relative' }}>
          <div
            className="font-mono"
            style={{
              position: 'absolute',
              top: '-10px',
              left: '12px',
              background: 'var(--cyan)',
              color: '#04101c',
              fontSize: '9px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              padding: '2px 7px',
              textTransform: 'uppercase',
              zIndex: 2,
            }}
          >
            {selectedMode === 'daily'
              ? 'QUICK DIVE'
              : selectedMode === 'topic'
              ? 'TOPIC FILTER'
              : selectedMode === 'mistakes'
              ? 'REVIEW MODE'
              : 'ENDLESS BANK'}
          </div>

          <div
            className="krillion-box"
            style={{
              padding: '16px 18px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>🐡</span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#ffffff',
                  }}
                >
                  {selectedMode === 'daily'
                    ? 'MACRO SPRINT'
                    : selectedMode === 'topic'
                    ? 'BY TOPIC'
                    : selectedMode === 'mistakes'
                    ? 'MISTAKES LOG'
                    : 'ALL QUESTIONS'}
                </span>
              </div>
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  color: 'var(--cyan)',
                }}
              >
                ● {activeCount} ready
              </span>
            </div>

            {selectedMode === 'topic' && (
              <select
                value={selectedTopic}
                onChange={(e) => onSelectTopic(e.target.value)}
                className="font-mono"
                style={{
                  width: '100%',
                  background: '#071320',
                  color: 'var(--text-main)',
                  border: '1px solid rgba(56, 217, 245, 0.45)',
                  padding: '8px 10px',
                  fontSize: '12px',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {topics.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.count})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Main Begin Descent CTA */}
        <button
          className="krillion-btn animate-cyan-pulse"
          disabled={activeCount === 0}
          onClick={onStartDive}
          style={{
            width: '100%',
            padding: '17px 20px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
          }}
        >
          <span style={{ color: 'var(--cyan)', fontSize: '11px' }}>▼</span>
          <span>BEGIN DESCENT</span>
          <span style={{ color: 'var(--cyan)', fontSize: '11px' }}>▼</span>
        </button>

        {/* Bottom Stats + Mode Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            paddingTop: '4px',
          }}
        >
          <div
            className="font-mono"
            style={{
              fontSize: '10px',
              letterSpacing: '0.1em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
            }}
          >
            DIVE #{diveCount + 1} · BEST {bestScore} · STREAK {bestStreak}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <button
              className={`krillion-pill ${selectedMode === 'daily' ? 'active' : ''}`}
              onClick={() => onSelectMode('daily')}
            >
              SPRINT
            </button>
            <button
              className={`krillion-pill ${selectedMode === 'topic' ? 'active' : ''}`}
              onClick={() => onSelectMode('topic')}
            >
              TOPICS
            </button>
            <button
              className={`krillion-pill ${selectedMode === 'mistakes' ? 'active' : ''}`}
              onClick={() => onSelectMode('mistakes')}
            >
              MISTAKES
            </button>
            <button
              className={`krillion-pill ${selectedMode === 'all' ? 'active' : ''}`}
              onClick={() => onSelectMode('all')}
            >
              ALL
            </button>
            <button
              className={`krillion-pill ${selectedMode === 'all' ? 'active' : ''}`}
              onClick={() => onSelectMode('all')}
            >
              ALL ({totalQuestions})
            </button>
            <button
              className={`krillion-pill ${selectedMode === 'mistakes' ? 'active' : ''}`}
              onClick={() => onSelectMode('mistakes')}
              title="Practice questions you missed"
            >
              MISTAKES ({mistakesCount})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
