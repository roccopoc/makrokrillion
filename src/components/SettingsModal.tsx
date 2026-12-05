import React from 'react';
import type { QuizSettings } from '../types/quiz';

interface SettingsModalProps {
  settings: QuizSettings;
  onChange: (next: QuizSettings) => void;
  onClearMistakes: () => void;
  mistakesCount: number;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onClearMistakes,
  mistakesCount,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        background: 'rgba(2, 8, 16, 0.85)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        className="krillion-box"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            className="font-mono"
            style={{ color: 'var(--cyan)', fontSize: '13px', fontWeight: 700, letterSpacing: '0.14em' }}
          >
            DIVE SETTINGS
          </span>
          <button className="krillion-pill" onClick={onClose}>
            DONE
          </button>
        </div>

        <div
          className="krillion-box-subtle"
          style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--text-muted)' }}
        >
          <span className="font-mono" style={{ color: 'var(--cyan)' }}>TIMER:</span> išjungtas (no time limit)
        </div>

        {/* Sprint Question Count */}
        <div>
          <div
            className="font-mono"
            style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}
          >
            SPRINT LENGTH
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[10, 15, 25, 40].map((cnt) => (
              <button
                key={cnt}
                className={`krillion-pill ${settings.questionCount === cnt ? 'active' : ''}`}
                onClick={() => onChange({ ...settings, questionCount: cnt })}
              >
                {cnt} Qs
              </button>
            ))}
          </div>
        </div>

        {/* Shuffle Toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label
            className="font-mono"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', cursor: 'pointer' }}
          >
            <input
              type="checkbox"
              checked={settings.shuffleQuestions}
              onChange={(e) => onChange({ ...settings, shuffleQuestions: e.target.checked })}
            />
            Shuffle question order
          </label>
          <label
            className="font-mono"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', cursor: 'pointer' }}
          >
            <input
              type="checkbox"
              checked={settings.shuffleOptions}
              onChange={(e) => onChange({ ...settings, shuffleOptions: e.target.checked })}
            />
            Shuffle MCQ answer choices
          </label>
        </div>

        {mistakesCount > 0 && (
          <button
            className="krillion-pill"
            onClick={onClearMistakes}
            style={{ borderColor: 'var(--pink-dim)', color: 'var(--pink)' }}
          >
            CLEAR MISTAKES LOG ({mistakesCount})
          </button>
        )}
      </div>
    </div>
  );
};
