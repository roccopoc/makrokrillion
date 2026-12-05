import React, { useState } from 'react';
import type { AnswerRecord, QuizQuestion } from '../types/quiz';

interface ResultsScreenProps {
  records: AnswerRecord[];
  questions: QuizQuestion[];
  finalScore: number;
  maxStreak: number;
  depthReached: number;
  onDiveAgain: () => void;
  onPracticeMistakes: () => void;
  onReturnSurface: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  records,
  questions,
  finalScore,
  maxStreak,
  depthReached,
  onDiveAgain,
  onPracticeMistakes,
  onReturnSurface,
}) => {
  const [onlyMistakes, setOnlyMistakes] = useState(false);

  const correctCount = records.filter((r) => r.isCorrect).length;
  const accuracy = records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;
  const wrongCount = records.length - correctCount;

  const qMap = new Map(questions.map((q) => [q.id, q]));
  const visibleRecords = onlyMistakes ? records.filter((r) => !r.isCorrect) : records;

  const getExpectedText = (q: QuizQuestion) => {
    if (q.type === 'mcq' && q.options && q.correctIndex !== undefined) {
      return q.options[q.correctIndex]?.text ?? '';
    }
    if (q.type === 'fill_in') {
      return q.answer ?? q.subQuestions?.[0]?.answer ?? '';
    }
    if (q.subQuestions) {
      return q.subQuestions.map((s) => `${s.label}: ${s.answer}`).join(' | ');
    }
    return '';
  };

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        maxWidth: '820px',
        margin: '0 auto',
        padding: '32px 20px 48px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <p
          className="font-mono"
          style={{
            color: 'var(--cyan)',
            fontSize: '11px',
            letterSpacing: '0.25em',
            margin: '0 0 8px',
          }}
        >
          DIVE COMPLETE
        </p>
        <h2
          className="krillion-title"
          style={{ fontSize: 'clamp(28px, 5vw, 44px)', margin: 0 }}
        >
          {depthReached}M REACHED
        </h2>
      </div>

      {/* 4 Summary Metrics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '10px',
        }}
      >
        {[
          { label: 'SCORE', value: finalScore.toLocaleString(), color: 'var(--cyan)' },
          { label: 'ACCURACY', value: `${accuracy}% (${correctCount}/${records.length})`, color: 'var(--emerald)' },
          { label: 'MAX STREAK', value: `x${maxStreak}`, color: 'var(--amber)' },
          { label: 'DEPTH', value: `${depthReached}m`, color: '#ffffff' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="krillion-box"
            style={{ padding: '14px 16px', textAlign: 'center' }}
          >
            <div
              className="font-mono"
              style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.14em' }}
            >
              {stat.label}
            </div>
            <div
              className="font-mono"
              style={{ fontSize: '20px', fontWeight: 700, color: stat.color, marginTop: '6px' }}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
        <button
          className="krillion-btn"
          onClick={onDiveAgain}
          style={{ padding: '12px 22px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.14em' }}
        >
          ▼ DIVE AGAIN
        </button>
        {wrongCount > 0 && (
          <button
            className="krillion-btn"
            onClick={onPracticeMistakes}
            style={{
              padding: '12px 22px',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              borderColor: 'var(--pink)',
            }}
          >
            REVIEW MISTAKES ({wrongCount})
          </button>
        )}
        <button
          className="krillion-pill"
          onClick={onReturnSurface}
          style={{ padding: '12px 18px' }}
        >
          SURFACE HOME
        </button>
      </div>

      {/* Question Breakdown */}
      <div className="krillion-box-subtle" style={{ padding: '16px 18px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <span
            className="font-mono"
            style={{ fontSize: '12px', letterSpacing: '0.12em', color: 'var(--cyan)' }}
          >
            DIVE LOG ({visibleRecords.length})
          </span>
          {wrongCount > 0 && (
            <button
              className={`krillion-pill ${onlyMistakes ? 'active' : ''}`}
              onClick={() => setOnlyMistakes((v) => !v)}
            >
              {onlyMistakes ? 'SHOW ALL' : `ONLY MISTAKES (${wrongCount})`}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {visibleRecords.map((rec, idx) => {
            const q = qMap.get(rec.questionId);
            if (!q) return null;
            return (
              <div
                key={`${rec.questionId}-${idx}`}
                style={{
                  padding: '12px 14px',
                  background: 'rgba(6, 15, 25, 0.7)',
                  borderLeft: `3px solid ${rec.isCorrect ? 'var(--emerald)' : 'var(--pink)'}`,
                }}
              >
                <div
                  style={{
                    fontSize: '13.5px',
                    color: '#fff',
                    marginBottom: '6px',
                    lineHeight: 1.45,
                  }}
                >
                  {q.prompt}
                </div>
                <div className="font-mono" style={{ fontSize: '11.5px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ color: rec.isCorrect ? 'var(--emerald)' : 'var(--pink)' }}>
                    {rec.isCorrect ? '✓' : '✕'} Tavo atsakymas: {rec.userAnswer}
                  </span>
                  {!rec.isCorrect && (
                    <span style={{ color: 'var(--emerald)' }}>
                      ✓ Teisingas: {getExpectedText(q)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
