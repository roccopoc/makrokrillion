import React, { useEffect, useMemo, useState } from 'react';
import rawKetQuestions from '../data/ket_questions.json';
import { shuffleArray } from '../utils/quizHelpers';
import { sound } from '../utils/sound';
import '../styles/ket-arcade.css';

interface KetQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
  image?: string;
}

interface KetRecord {
  question: KetQuestion;
  selectedIndices: number[];
  isCorrect: boolean;
}

interface KetArcadeGameProps {
  onBackToDesktop: () => void;
}

const KET_QUESTIONS = rawKetQuestions as KetQuestion[];

const PixelRoadCar = () => (
  <svg width="34" height="20" viewBox="0 0 17 10" style={{ imageRendering: 'pixelated' }}>
    <rect x="4" y="1" width="8" height="3" fill="#ff3b6b" />
    <rect x="5" y="2" width="3" height="2" fill="#00e5ff" />
    <rect x="9" y="2" width="2" height="2" fill="#00e5ff" />
    <rect x="1" y="4" width="15" height="4" fill="#ff3b6b" />
    <rect x="14" y="5" width="2" height="1" fill="#ffd93d" />
    <rect x="3" y="7" width="3" height="3" fill="#111" />
    <rect x="4" y="8" width="1" height="1" fill="#cbd5e1" />
    <rect x="11" y="7" width="3" height="3" fill="#111" />
    <rect x="12" y="8" width="1" height="1" fill="#cbd5e1" />
  </svg>
);

export const KetArcadeGame: React.FC<KetArcadeGameProps> = ({ onBackToDesktop }) => {
  const [unlocked, setUnlocked] = useState<boolean>(
    () => localStorage.getItem('ket_unlocked') === '1'
  );
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState(false);

  const [stage, setStage] = useState<'menu' | 'play' | 'results'>('menu');
  const [deck, setDeck] = useState<KetQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [records, setRecords] = useState<KetRecord[]>([]);

  const [bestScore, setBestScore] = useState<number>(() =>
    Number(localStorage.getItem('ket_best_score') || '0')
  );
  const [mistakeIds, setMistakeIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ket_mistake_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const current = deck[index];

  const startRun = (pool: KetQuestion[], count = 0) => {
    if (pool.length === 0) return;
    const shuffled = shuffleArray(pool);
    const sliced = count > 0 ? shuffled.slice(0, count) : shuffled;
    setDeck(sliced);
    setIndex(0);
    setSelected([]);
    setRevealed(false);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setRecords([]);
    sound.diveStart();
    setStage('play');
  };

  const toggleOption = (optIdx: number) => {
    if (revealed) return;
    sound.click();
    setSelected((prev) =>
      prev.includes(optIdx) ? prev.filter((i) => i !== optIdx) : [...prev, optIdx]
    );
  };

  const checkAnswer = () => {
    if (!current || revealed || selected.length === 0) return;
    const expectedSet = new Set(current.correctIndices);
    const selectedSet = new Set(selected);
    const isCorrect =
      expectedSet.size === selectedSet.size &&
      [...expectedSet].every((i) => selectedSet.has(i));

    const nextCombo = isCorrect ? combo + 1 : 0;
    const pts = isCorrect ? 100 + Math.min(combo, 5) * 20 : 0;

    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    setScore((s) => s + pts);
    setRevealed(true);
    setRecords((prev) => [...prev, { question: current, selectedIndices: selected, isCorrect }]);

    if (isCorrect) sound.correct(nextCombo);
    else sound.wrong();
  };

  const nextQuestion = () => {
    sound.click();
    if (index + 1 >= deck.length) {
      sound.complete();
      const nextBest = Math.max(bestScore, score);
      setBestScore(nextBest);
      localStorage.setItem('ket_best_score', String(nextBest));

      const nextMistakes = new Set(mistakeIds);
      records.forEach((r) => {
        if (r.isCorrect) nextMistakes.delete(r.question.id);
        else nextMistakes.add(r.question.id);
      });
      const arr = Array.from(nextMistakes);
      setMistakeIds(arr);
      localStorage.setItem('ket_mistake_ids', JSON.stringify(arr));

      setStage('results');
    } else {
      setIndex((i) => i + 1);
      setSelected([]);
      setRevealed(false);
    }
  };

  // Keyboard shortcuts: 1-4 toggle options, Enter checks or advances
  useEffect(() => {
    if (stage !== 'play' || !current) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!revealed && selected.length > 0) checkAnswer();
        else if (revealed) nextQuestion();
        return;
      }
      const num = parseInt(e.key, 10);
      if (!revealed && num >= 1 && num <= current.options.length) {
        e.preventDefault();
        toggleOption(num - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, current, revealed, selected, index, records, score, combo]);

  const progressPct = useMemo(() => {
    if (deck.length === 0) return 6;
    return Math.min(92, Math.max(6, Math.round(((index + (revealed ? 1 : 0)) / deck.length) * 86) + 6));
  }, [index, deck.length, revealed]);

  const correctCount = records.filter((r) => r.isCorrect).length;
  const accuracy = records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;

  return (
    <div className="ket-arcade-root">
      <div className="ket-container">
        {/* Top Arcade HUD */}
        <div className="ket-hud">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="ket-btn ket-btn-dark"
              style={{ padding: '6px 10px', fontSize: '11px' }}
              onClick={() => {
                sound.click();
                onBackToDesktop();
              }}
            >
              ← DESKTOP
            </button>
            <span style={{ color: '#ffd93d', fontWeight: 700, fontSize: '13px' }}>
              KET RACER 8-BIT
            </span>
          </div>

          <div className="ket-hud-stats">
            {stage === 'play' && (
              <>
                <span className="ket-stat-pill" style={{ color: '#00e5ff' }}>
                  {index + 1}/{deck.length}
                </span>
                <span className="ket-stat-pill" style={{ color: '#2ee66b' }}>
                  {score} PTS
                </span>
                {combo > 1 && (
                  <span className="ket-stat-pill" style={{ color: '#ffd93d' }}>
                    COMBO x{combo}
                  </span>
                )}
              </>
            )}
            {stage !== 'play' && (
              <span className="ket-stat-pill" style={{ color: '#ffd93d' }}>
                HI-SCORE: {bestScore}
              </span>
            )}
          </div>
        </div>

        {/* PASSWORD GATE */}
        {!unlocked && (
          <form
            className="ket-card"
            style={{ textAlign: 'center', padding: '32px 22px', maxWidth: '460px', margin: '24px auto 0', width: '100%' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (pwInput.trim() === 'pocius') {
                sound.diveStart();
                localStorage.setItem('ket_unlocked', '1');
                setUnlocked(true);
                setPwError(false);
              } else {
                sound.wrong();
                setPwError(true);
              }
            }}
          >
            <h1 className="ket-pixel-title" style={{ fontSize: '20px', margin: '0 0 10px' }}>
              KET ACCESS LOCKED
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '12.5px', margin: '0 0 18px' }}>
              Įveskite slaptažodį, kad pradėtumėte KET egzaminą
            </p>
            <input
              type="password"
              autoFocus
              value={pwInput}
              onChange={(e) => {
                setPwInput(e.target.value);
                setPwError(false);
              }}
              placeholder="Slaptažodis..."
              style={{
                width: '100%',
                padding: '11px 14px',
                background: '#0e1024',
                border: `3px solid ${pwError ? '#ff3b6b' : '#00e5ff'}`,
                color: '#ffffff',
                fontFamily: 'Space Mono, monospace',
                fontSize: '14px',
                outline: 'none',
                marginBottom: '12px',
                textAlign: 'center',
              }}
            />
            {pwError && (
              <p style={{ color: '#ff3b6b', fontSize: '12px', margin: '0 0 12px', fontWeight: 700 }}>
                ✕ Neteisingas slaptažodis
              </p>
            )}
            <button type="submit" className="ket-btn" style={{ width: '100%' }}>
              ▶ ATRAKINTI KET
            </button>
          </form>
        )}

        {/* STAGE 1: ARCADE MENU */}
        {unlocked && stage === 'menu' && (
          <div className="ket-card" style={{ textAlign: 'center', padding: '28px 22px' }}>
            <h1 className="ket-pixel-title" style={{ fontSize: 'clamp(22px, 4vw, 34px)', margin: '0 0 12px' }}>
              KET EGZAMINAS
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '13px', margin: '0 0 20px' }}>
              Lietuvos kelių eismo taisyklių arkadinis testas · {KET_QUESTIONS.length} klausimai su iliustracijomis
            </p>

            {/* Animated road preview */}
            <div className="ket-road-strip" style={{ marginBottom: '24px' }}>
              <div className="ket-road-dashes" />
              <div className="ket-road-car" style={{ left: '50%' }}>
                <PixelRoadCar />
              </div>
              <span className="ket-road-flag">🏁</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
              <button
                type="button"
                className="ket-btn"
                onClick={() => startRun(KET_QUESTIONS, 30)}
              >
                ▶ EGZAMINAS (30 KL.)
              </button>
              <button
                type="button"
                className="ket-btn ket-btn-cyan"
                onClick={() => startRun(KET_QUESTIONS, 10)}
              >
                ⚡ SPRINTAS (10 KL.)
              </button>
              {mistakeIds.length > 0 && (
                <button
                  type="button"
                  className="ket-btn ket-btn-pink"
                  onClick={() => {
                    const set = new Set(mistakeIds);
                    startRun(KET_QUESTIONS.filter((q) => set.has(q.id)));
                  }}
                >
                  ↺ KLAIDOS ({mistakeIds.length})
                </button>
              )}
            </div>
          </div>
        )}

        {/* STAGE 2: QUIZ GAMEPLAY */}
        {unlocked && stage === 'play' && current && (
          <>
            <div className="ket-road-strip">
              <div className="ket-road-dashes" />
              <div className="ket-road-car" style={{ left: `${progressPct}%` }}>
                <PixelRoadCar />
              </div>
              <span className="ket-road-flag">🏁</span>
            </div>

            <div className="ket-card">
              <p className="ket-question-text">{current.prompt}</p>
              {current.image && (
                <div className="ket-image-frame">
                  <img src={current.image} alt="KET eismo situacija" />
                </div>
              )}
            </div>

            <div className="ket-options-grid">
              {current.options.map((opt, idx) => {
                const isSelected = selected.includes(idx);
                const isCorrectOpt = current.correctIndices.includes(idx);

                let cls = 'ket-option-btn';
                if (revealed) {
                  if (isCorrectOpt && isSelected) cls += ' correct';
                  else if (isCorrectOpt && !isSelected) cls += ' missed';
                  else if (!isCorrectOpt && isSelected) cls += ' wrong';
                } else if (isSelected) {
                  cls += ' selected';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={revealed}
                    className={cls}
                    onClick={() => toggleOption(idx)}
                  >
                    <span
                      className="ket-checkbox-box"
                      style={{
                        color: revealed
                          ? isCorrectOpt
                            ? '#2ee66b'
                            : isSelected
                            ? '#ff3b6b'
                            : '#64748b'
                          : isSelected
                          ? '#ffd93d'
                          : '#00e5ff',
                      }}
                    >
                      {revealed ? (isCorrectOpt ? '✓' : isSelected ? '✕' : '') : isSelected ? '✓' : idx + 1}
                    </span>
                    <span style={{ flex: 1 }}>{opt}</span>
                  </button>
                );
              })}
            </div>

            {!revealed && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  Gali būti keli teisingi atsakymai · Spausk [1-4] ir [ENTER]
                </span>
                <button
                  type="button"
                  className="ket-btn"
                  disabled={selected.length === 0}
                  onClick={checkAnswer}
                >
                  PATIKRINTI
                </button>
              </div>
            )}

            {revealed && (
              <div
                className={`ket-feedback-box ${
                  records[records.length - 1]?.isCorrect ? '' : 'is-wrong'
                }`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <strong
                    style={{
                      color: records[records.length - 1]?.isCorrect ? '#2ee66b' : '#ff3b6b',
                      fontSize: '14px',
                    }}
                  >
                    {records[records.length - 1]?.isCorrect
                      ? '✓ TEISINGAI!'
                      : '✕ NETEISINGAI — ŽIŪRĖK ŽALIAS VARNELES'}
                  </strong>
                  <button type="button" className="ket-btn ket-btn-cyan" onClick={nextQuestion}>
                    {index + 1 >= deck.length ? 'REZULTATAI →' : 'TOLIAU [ENTER] →'}
                  </button>
                </div>
                {current.explanation && (
                  <p style={{ margin: 0, fontFamily: 'Inter, sans-serif', fontSize: '13.5px', lineHeight: 1.5, color: '#e2e8f0' }}>
                    <strong style={{ color: '#ffd93d' }}>KET:</strong> {current.explanation}
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {/* STAGE 3: RESULTS */}
        {unlocked && stage === 'results' && (
          <div className="ket-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ textAlign: 'center' }}>
              <h2 className="ket-pixel-title" style={{ fontSize: 'clamp(18px, 3.5vw, 26px)', margin: '0 0 8px' }}>
                {accuracy >= 80 ? 'EGZAMINAS IŠLAIKYTAS!' : 'NEIŠLAIKYTA — BANDYK DAR!'}
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1' }}>
                Rezultatas: <strong>{correctCount}/{records.length}</strong> ({accuracy}%) · Taškai: <strong>{score}</strong> · Max Combo: <strong>x{maxCombo}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
              <button type="button" className="ket-btn" onClick={() => setStage('menu')}>
                ▶ NAUJAS TESTAS
              </button>
              <button type="button" className="ket-btn ket-btn-dark" onClick={onBackToDesktop}>
                ← GRĮŽTI Į DESKTOP
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
              {records.map((r, i) => (
                <div
                  key={`${r.question.id}-${i}`}
                  style={{
                    padding: '10px 12px',
                    background: '#0e1024',
                    borderLeft: `4px solid ${r.isCorrect ? '#2ee66b' : '#ff3b6b'}`,
                  }}
                >
                  <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '13.5px', fontWeight: 600, color: '#fff' }}>
                    {i + 1}. {r.question.prompt}
                  </div>
                  <div style={{ fontSize: '12px', color: '#2ee66b', marginTop: '4px' }}>
                    ✓ Teisingi: {r.question.correctIndices.map((ci) => r.question.options[ci]).join(' | ')}
                  </div>
                  {!r.isCorrect && r.question.explanation && (
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                      {r.question.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
