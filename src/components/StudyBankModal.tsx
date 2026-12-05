import React, { useMemo, useState } from 'react';
import type { QuizQuestion } from '../types/quiz';

interface StudyBankModalProps {
  questions: QuizQuestion[];
  topics: { name: string; count: number }[];
  onClose: () => void;
}

export const StudyBankModal: React.FC<StudyBankModalProps> = ({
  questions,
  topics,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (topicFilter !== 'ALL' && item.topic !== topicFilter) return false;
      if (!q) return true;
      return item.prompt.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q);
    });
  }, [questions, search, topicFilter]);

  const getAnswerDisplay = (item: QuizQuestion) => {
    if (item.type === 'mcq' && item.options && item.correctIndex !== undefined) {
      return item.options[item.correctIndex]?.text ?? '';
    }
    if (item.type === 'fill_in') {
      return item.answer ?? item.subQuestions?.[0]?.answer ?? '';
    }
    if (item.subQuestions) {
      return item.subQuestions.map((s) => `${s.label}: ${s.answer}`).join('  |  ');
    }
    return '';
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        background: 'rgba(2, 8, 16, 0.88)',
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
          maxWidth: '860px',
          maxHeight: '86vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(56, 217, 245, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <span
              className="font-mono"
              style={{ color: 'var(--cyan)', fontSize: '13px', fontWeight: 700, letterSpacing: '0.14em' }}
            >
              STUDY BANK // {filtered.length} QUESTIONS
            </span>
          </div>
          <button className="krillion-pill" onClick={onClose}>
            CLOSE [ESC]
          </button>
        </div>

        {/* Search & Filter */}
        <div
          style={{
            padding: '12px 20px',
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap',
            borderBottom: '1px solid rgba(138, 164, 184, 0.16)',
          }}
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ieškoti klausimo..."
            className="font-mono"
            style={{
              flex: '1 1 220px',
              padding: '8px 12px',
              background: '#071320',
              border: '1px solid rgba(56, 217, 245, 0.4)',
              color: '#fff',
              fontSize: '12px',
              outline: 'none',
            }}
          />
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="font-mono"
            style={{
              padding: '8px 10px',
              background: '#071320',
              border: '1px solid rgba(56, 217, 245, 0.4)',
              color: '#fff',
              fontSize: '12px',
              outline: 'none',
            }}
          >
            <option value="ALL">Visos temos ({questions.length})</option>
            {topics.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name} ({t.count})
              </option>
            ))}
          </select>
        </div>

        {/* Question List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '14px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {filtered.map((item) => (
            <div
              key={item.id}
              className="krillion-box-subtle"
              style={{ padding: '12px 14px' }}
            >
              <div
                className="font-mono"
                style={{ fontSize: '10px', color: 'var(--cyan)', marginBottom: '4px' }}
              >
                {item.topic} · {item.type.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: '13.5px',
                  color: '#fff',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-line',
                  marginBottom: '8px',
                }}
              >
                {item.prompt}
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: '12px',
                  color: 'var(--emerald)',
                  background: 'rgba(52, 211, 153, 0.08)',
                  padding: '6px 10px',
                  borderLeft: '2px solid var(--emerald)',
                }}
              >
                ✓ {getAnswerDisplay(item)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
