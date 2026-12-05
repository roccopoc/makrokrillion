import React, { useEffect, useRef, useState } from 'react';
import type { AnswerRecord, QuizQuestion } from '../types/quiz';
import { calculateKahootPoints, isAnswerMatch } from '../utils/quizHelpers';
import { sound } from '../utils/sound';

interface QuizPlayProps {
  questions: QuizQuestion[];
  timerSeconds: number;
  onFinish: (records: AnswerRecord[], finalScore: number, maxStreak: number, depthReached: number) => void;
  onExit: () => void;
  onDepthChange: (progress: number, meters: number) => void;
}

const KAHOOT_SHAPES = [
  { symbol: '▲', color: '#38d9f5' }, // cyan
  { symbol: '◆', color: '#ff4b72' }, // coral pink
  { symbol: '●', color: '#fbbf24' }, // amber
  { symbol: '■', color: '#34d399' }, // emerald
];

export const QuizPlay: React.FC<QuizPlayProps> = ({
  questions,
  timerSeconds,
  onFinish,
  onExit,
  onDepthChange,
}) => {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [depth, setDepth] = useState(50);
  const [records, setRecords] = useState<AnswerRecord[]>([]);

  const [timeLeft, setTimeLeft] = useState(timerSeconds);
  const [revealed, setRevealed] = useState(false);
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [fillInput, setFillInput] = useState('');
  const [groupInputs, setGroupInputs] = useState<string[]>([]);
  const [lastPoints, setLastPoints] = useState(0);
  const [lastCorrect, setLastCorrect] = useState(false);

  const fillRef = useRef<HTMLInputElement>(null);
  const current = questions[index];

  // Reset per-question state
  useEffect(() => {
    setTimeLeft(timerSeconds);
    setRevealed(false);
    setSelectedMcq(null);
    setFillInput('');
    setLastPoints(0);
    setLastCorrect(false);
    if (current?.subQuestions) {
      setGroupInputs(current.subQuestions.map(() => ''));
    } else {
      setGroupInputs([]);
    }
    onDepthChange((index + 1) / Math.max(1, questions.length), depth);
    if (current?.type === 'fill_in') {
      setTimeout(() => fillRef.current?.focus(), 60);
    }
  }, [index, current, timerSeconds, questions.length]);

  // Countdown timer (disabled when timerSeconds is 0)
  useEffect(() => {
    if (timerSeconds <= 0 || revealed) return;
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 5) {
          sound.tick(true);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerSeconds, revealed, timeLeft]);

  const recordResult = (isCorrect: boolean, userAnswer: string) => {
    const newStreak = isCorrect ? streak + 1 : 0;
    const pts = calculateKahootPoints(isCorrect, timeLeft, timerSeconds, streak);
    const nextScore = score + pts;
    const nextMaxStreak = Math.max(maxStreak, newStreak);
    const depthGain = isCorrect ? 80 + Math.round((pts / 1000) * 60) : 25;
    const nextDepth = depth + depthGain;

    setStreak(newStreak);
    setMaxStreak(nextMaxStreak);
    setScore(nextScore);
    setDepth(nextDepth);
    setLastPoints(pts);
    setLastCorrect(isCorrect);
    setRevealed(true);

    if (isCorrect) {
      sound.correct(newStreak);
    } else {
      sound.wrong();
    }

    const rec: AnswerRecord = {
      questionId: current.id,
      isCorrect,
      pointsEarned: pts,
      timeSpent: timerSeconds > 0 ? timerSeconds - timeLeft : 0,
      userAnswer,
    };
    setRecords((prev) => [...prev, rec]);
  };

  const handleTimeout = () => {
    if (revealed) return;
    recordResult(false, 'Laikas baigėsi');
  };

  const handleMcqSelect = (optIdx: number) => {
    if (revealed || current.type !== 'mcq') return;
    setSelectedMcq(optIdx);
    const isCorrect = optIdx === current.correctIndex;
    const chosenText = current.options?.[optIdx]?.text ?? '';
    recordResult(isCorrect, chosenText);
  };

  const handleFillSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (revealed || current.type !== 'fill_in') return;
    const expected = current.answer ?? current.subQuestions?.[0]?.answer ?? '';
    const isCorrect = isAnswerMatch(fillInput, expected);
    recordResult(isCorrect, fillInput || '(tuščia)');
  };

  const handleGroupSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (revealed || current.type !== 'numeric_group' || !current.subQuestions) return;
    const allCorrect = current.subQuestions.every((sq, i) =>
      isAnswerMatch(groupInputs[i] ?? '', sq.answer)
    );
    const summary = current.subQuestions
      .map((sq, i) => `${sq.label}: ${groupInputs[i] || '—'}`)
      .join(' | ');
    recordResult(allCorrect, summary);
  };

  const handleNext = () => {
    sound.click();
    if (index + 1 >= questions.length) {
      sound.complete();
      onFinish(records, score, maxStreak, depth);
    } else {
      setIndex((i) => i + 1);
    }
  };

  // Keyboard shortcuts (1-4 for MCQ, Enter/Space for Next)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (revealed) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNext();
        }
        return;
      }
      if (current?.type === 'mcq' && current.options) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= current.options.length) {
          e.preventDefault();
          handleMcqSelect(num - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [revealed, current, index, records, score, maxStreak, depth]);

  if (!current) return null;

  const timerPct = timerSeconds > 0 ? Math.max(0, (timeLeft / timerSeconds) * 100) : 100;
  const timerColor =
    timerPct > 45 ? 'var(--cyan)' : timerPct > 20 ? 'var(--amber)' : 'var(--pink)';

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '18px 20px 28px',
        maxWidth: '880px',
        margin: '0 auto',
      }}
    >
      {/* Top HUD */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '10px',
          flexWrap: 'wrap',
          padding: '10px 12px',
          background: 'rgba(7, 19, 32, 0.72)',
          border: '1px solid rgba(56, 217, 245, 0.18)',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            className="krillion-pill"
            onClick={() => {
              sound.click();
              onExit();
            }}
            style={{ padding: '5px 10px' }}
          >
            ← SURFACE
          </button>
          <span
            className="font-mono"
            style={{ fontSize: '12px', color: 'var(--cyan)', fontWeight: 700 }}
          >
            {index + 1} / {questions.length}
          </span>
          <span
            className="font-mono"
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              borderLeft: '1px solid rgba(138,164,184,0.25)',
              paddingLeft: '10px',
            }}
          >
            {current.topic}
          </span>
        </div>

        <div
          className="font-mono"
          style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px' }}
        >
          <span style={{ color: 'var(--text-muted)' }}>
            DEPTH <strong style={{ color: '#fff' }}>{depth}m</strong>
          </span>
          {streak > 1 && (
            <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
              🔥 x{streak}
            </span>
          )}
          <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>
            {score.toLocaleString()} PTS
          </span>
        </div>
      </div>

      {/* Kahoot Countdown Bar */}
      {timerSeconds > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              flex: 1,
              height: '5px',
              background: 'rgba(255, 255, 255, 0.08)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${timerPct}%`,
                height: '100%',
                background: timerColor,
                transition: 'width 350ms linear, background-color 300ms ease',
              }}
            />
          </div>
          <span
            className="font-mono"
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: timerColor,
              minWidth: '28px',
              textAlign: 'right',
            }}
          >
            {timeLeft}s
          </span>
        </div>
      )}

      {/* Question Card */}
      <div
        className="krillion-box"
        style={{
          padding: '22px 24px',
          marginBottom: '18px',
        }}
      >
        <div
          style={{
            fontSize: 'clamp(15px, 2vw, 18px)',
            lineHeight: 1.55,
            color: '#ffffff',
            fontWeight: 500,
            whiteSpace: 'pre-line',
          }}
        >
          {current.prompt}
        </div>

        {/* Optional Data Table */}
        {current.table && (
          <div style={{ overflowX: 'auto', marginTop: '16px' }}>
            <table
              className="font-mono"
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '12px',
                border: '1px solid rgba(56, 217, 245, 0.3)',
              }}
            >
              <thead>
                <tr style={{ background: 'rgba(56, 217, 245, 0.08)' }}>
                  {current.table.headers.map((h, i) => (
                    <th
                      key={i}
                      style={{
                        textAlign: i === 0 ? 'left' : 'right',
                        padding: '8px 10px',
                        borderBottom: '1px solid rgba(56, 217, 245, 0.35)',
                        color: 'var(--cyan)',
                        fontWeight: 700,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {current.table.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    style={{
                      background: rIdx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                    }}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        style={{
                          textAlign: cIdx === 0 ? 'left' : 'right',
                          padding: '7px 10px',
                          borderBottom: '1px solid rgba(138, 164, 184, 0.14)',
                          color: 'var(--text-main)',
                        }}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Answer Area */}
      {current.type === 'mcq' && current.options && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '12px',
          }}
        >
          {current.options.map((opt, idx) => {
            const shape = KAHOOT_SHAPES[idx % KAHOOT_SHAPES.length];
            const isCorrectOpt = idx === current.correctIndex;
            const isSelected = idx === selectedMcq;

            let borderColor = 'rgba(56, 217, 245, 0.32)';
            let bg = 'rgba(11, 25, 41, 0.88)';
            let opacity = 1;

            if (revealed) {
              if (isCorrectOpt) {
                borderColor = 'var(--emerald)';
                bg = 'rgba(52, 211, 153, 0.14)';
              } else if (isSelected) {
                borderColor = 'var(--pink)';
                bg = 'rgba(255, 75, 114, 0.14)';
              } else {
                opacity = 0.42;
              }
            }

            return (
              <button
                key={idx}
                disabled={revealed}
                onClick={() => handleMcqSelect(idx)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  textAlign: 'left',
                  padding: '15px 16px',
                  background: bg,
                  border: `1.5px solid ${borderColor}`,
                  color: '#ffffff',
                  cursor: revealed ? 'default' : 'pointer',
                  opacity,
                  transition: 'all 140ms ease',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '14px',
                  lineHeight: 1.4,
                }}
              >
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px solid ${shape.color}`,
                    color: shape.color,
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {shape.symbol}
                </span>
                <span style={{ flex: 1 }}>{opt.text}</span>
                {!revealed && (
                  <span
                    className="font-mono"
                    style={{ fontSize: '10px', color: 'var(--text-dim)' }}
                  >
                    [{idx + 1}]
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {current.type === 'fill_in' && (
        <form
          onSubmit={handleFillSubmit}
          style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}
        >
          <input
            ref={fillRef}
            type="text"
            disabled={revealed}
            value={fillInput}
            onChange={(e) => setFillInput(e.target.value)}
            placeholder={current.subQuestions?.[0]?.label || 'Įveskite skaičių / atsakymą...'}
            className="font-mono"
            style={{
              flex: 1,
              minWidth: '220px',
              padding: '14px 16px',
              background: '#071320',
              border: `1.5px solid ${
                revealed
                  ? lastCorrect
                    ? 'var(--emerald)'
                    : 'var(--pink)'
                  : 'var(--cyan)'
              }`,
              color: '#ffffff',
              fontSize: '15px',
              outline: 'none',
            }}
          />
          {!revealed && (
            <button
              type="submit"
              className="krillion-btn"
              style={{
                padding: '14px 24px',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.12em',
              }}
            >
              PATIKRINTI
            </button>
          )}
        </form>
      )}

      {current.type === 'numeric_group' && current.subQuestions && (
        <form
          onSubmit={handleGroupSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
        >
          {current.subQuestions.map((sq, i) => {
            const fieldOk = revealed ? isAnswerMatch(groupInputs[i] ?? '', sq.answer) : null;
            return (
              <div
                key={i}
                className="krillion-box-subtle"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                  borderColor:
                    fieldOk === true
                      ? 'var(--emerald)'
                      : fieldOk === false
                      ? 'var(--pink)'
                      : 'rgba(138, 164, 184, 0.28)',
                }}
              >
                <span style={{ fontSize: '13.5px', color: 'var(--text-main)', flex: '1 1 240px' }}>
                  {sq.label}
                </span>

                {sq.options && sq.options.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {sq.options.map((optText) => {
                      const chosen = groupInputs[i] === optText;
                      const isAns = optText === sq.answer;
                      let pillBorder = chosen ? 'var(--cyan)' : 'rgba(138,164,184,0.35)';
                      if (revealed) {
                        if (isAns) pillBorder = 'var(--emerald)';
                        else if (chosen) pillBorder = 'var(--pink)';
                      }
                      return (
                        <button
                          type="button"
                          key={optText}
                          disabled={revealed}
                          onClick={() => {
                            const next = [...groupInputs];
                            next[i] = optText;
                            setGroupInputs(next);
                          }}
                          className="font-mono"
                          style={{
                            padding: '6px 11px',
                            fontSize: '12px',
                            background: chosen ? 'rgba(56, 217, 245, 0.14)' : '#071320',
                            border: `1px solid ${pillBorder}`,
                            color: '#ffffff',
                            cursor: revealed ? 'default' : 'pointer',
                          }}
                        >
                          {optText}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="text"
                      disabled={revealed}
                      value={groupInputs[i] ?? ''}
                      onChange={(e) => {
                        const next = [...groupInputs];
                        next[i] = e.target.value;
                        setGroupInputs(next);
                      }}
                      placeholder="Atsakymas"
                      className="font-mono"
                      style={{
                        width: '140px',
                        padding: '8px 10px',
                        background: '#071320',
                        border: '1px solid rgba(56, 217, 245, 0.45)',
                        color: '#ffffff',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    {revealed && fieldOk === false && (
                      <span
                        className="font-mono"
                        style={{ fontSize: '12px', color: 'var(--emerald)' }}
                      >
                        ✓ {sq.answer}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {!revealed && (
            <button
              type="submit"
              className="krillion-btn"
              style={{
                alignSelf: 'flex-end',
                marginTop: '6px',
                padding: '12px 22px',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.12em',
              }}
            >
              PATIKRINTI ATSAKYMUS
            </button>
          )}
        </form>
      )}

      {/* Post-answer Feedback Banner + Next CTA */}
      {revealed && (
        <div
          className="krillion-box"
          style={{
            marginTop: '18px',
            padding: '14px 18px',
            borderColor: lastCorrect ? 'var(--emerald)' : 'var(--pink)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap',
          }}
        >
          <div className="font-mono" style={{ fontSize: '13px' }}>
            {lastCorrect ? (
              <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                ✓ TEISINGAI! +{lastPoints} PTS
              </span>
            ) : (
              <div>
                <span style={{ color: 'var(--pink)', fontWeight: 700 }}>✕ NETEISINGA</span>
                {current.type === 'fill_in' && (
                  <span style={{ color: 'var(--emerald)', marginLeft: '12px' }}>
                    Teisingas: {current.answer ?? current.subQuestions?.[0]?.answer}
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            className="krillion-btn"
            onClick={handleNext}
            style={{
              padding: '10px 20px',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            {index + 1 >= questions.length ? 'REZULTATAI →' : 'TOLIAU [ENTER] →'}
          </button>
        </div>
      )}
    </div>
  );
};
