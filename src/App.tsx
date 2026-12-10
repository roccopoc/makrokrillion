import { useEffect, useMemo, useState } from 'react';
import rawQuestions from './data/questions.json';
import type { AnswerRecord, QuizMode, QuizQuestion, QuizSettings } from './types/quiz';
import { prepareQuestion, shuffleArray } from './utils/quizHelpers';
import { sound } from './utils/sound';
import { KrillionBackdrop } from './components/KrillionBackdrop';
import { GstaadPixelBackdrop } from './components/GstaadPixelBackdrop';
import { RetroDesktop } from './components/RetroDesktop';
import { HomeScreen } from './components/HomeScreen';
import { QuizPlay } from './components/QuizPlay';
import { ResultsScreen } from './components/ResultsScreen';
import { StudyBankModal } from './components/StudyBankModal';
import { SettingsModal } from './components/SettingsModal';
import { PasswordGate } from './components/PasswordGate';
import './app-os.css';

const QUESTIONS = rawQuestions as QuizQuestion[];

type View = 'desktop' | 'quiz-home' | 'play' | 'results';

const STORAGE_KEYS = {
  dives: 'makro_dive_count',
  bestScore: 'makro_best_score',
  bestStreak: 'makro_best_streak',
  mistakes: 'makro_mistake_ids',
  settings: 'makro_settings',
  unlocked: 'makro_site_unlocked',
};

const DEFAULT_SETTINGS: QuizSettings = {
  timerSeconds: 0,
  questionCount: 10,
  shuffleQuestions: true,
  shuffleOptions: true,
};

export function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => localStorage.getItem(STORAGE_KEYS.unlocked) === '1');
  const [view, setView] = useState<View>('desktop');

  const [selectedMode, setSelectedMode] = useState<QuizMode>('daily');

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    QUESTIONS.forEach((q) => {
      counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, []);

  const [selectedTopic, setSelectedTopic] = useState<string>('');

  useEffect(() => {
    if (topics.length > 0 && !selectedTopic) setSelectedTopic(topics[0].name);
  }, [topics, selectedTopic]);

  const [settings, setSettings] = useState<QuizSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.settings);
      const merged = saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
      return { ...merged, timerSeconds: 0 };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [diveCount, setDiveCount] = useState<number>(() => Number(localStorage.getItem(STORAGE_KEYS.dives) || '0'));
  const [bestScore, setBestScore] = useState<number>(() => Number(localStorage.getItem(STORAGE_KEYS.bestScore) || '0'));
  const [bestStreak, setBestStreak] = useState<number>(() => Number(localStorage.getItem(STORAGE_KEYS.bestStreak) || '0'));
  const [mistakeIds, setMistakeIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.mistakes);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showBank, setShowBank] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [activeDeck, setActiveDeck] = useState<QuizQuestion[]>([]);
  const [lastRecords, setLastRecords] = useState<AnswerRecord[]>([]);
  const [lastScore, setLastScore] = useState(0);
  const [lastMaxStreak, setLastMaxStreak] = useState(0);
  const [lastDepth, setLastDepth] = useState(0);

  const [depthMeters, setDepthMeters] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowBank(false);
        setShowSettings(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const launchDeck = (pool: QuizQuestion[], limit = 0) => {
    if (pool.length === 0) return;
    const ordered = settings.shuffleQuestions ? shuffleArray(pool) : [...pool];
    const sliced = limit > 0 ? ordered.slice(0, limit) : ordered;
    const prepared = sliced.map((q) => prepareQuestion(q, settings.shuffleOptions, QUESTIONS));
    setActiveDeck(prepared);
    setDepthMeters(50);
    sound.diveStart();
    setView('play');
  };

  const handleStartDive = () => {
    if (selectedMode === 'daily') {
      launchDeck(QUESTIONS, settings.questionCount || 10);
    } else if (selectedMode === 'topic') {
      const pool = QUESTIONS.filter((q) => q.topic === selectedTopic);
      launchDeck(pool);
    } else if (selectedMode === 'mistakes') {
      const set = new Set(mistakeIds);
      const pool = QUESTIONS.filter((q) => set.has(q.id));
      launchDeck(pool);
    } else {
      launchDeck(QUESTIONS);
    }
  };

  const handleFinishDive = (records: AnswerRecord[], finalScore: number, maxStreak: number, depthReached: number) => {
    setLastRecords(records);
    setLastScore(finalScore);
    setLastMaxStreak(maxStreak);
    setLastDepth(depthReached);

    const nextDives = diveCount + 1;
    const nextBestScore = Math.max(bestScore, finalScore);
    const nextBestStreak = Math.max(bestStreak, maxStreak);

    setDiveCount(nextDives);
    setBestScore(nextBestScore);
    setBestStreak(nextBestStreak);

    localStorage.setItem(STORAGE_KEYS.dives, String(nextDives));
    localStorage.setItem(STORAGE_KEYS.bestScore, String(nextBestScore));
    localStorage.setItem(STORAGE_KEYS.bestStreak, String(nextBestStreak));

    const nextMistakes = new Set(mistakeIds);
    records.forEach((r) => {
      if (r.isCorrect) nextMistakes.delete(r.questionId);
      else nextMistakes.add(r.questionId);
    });
    const arr = Array.from(nextMistakes);
    setMistakeIds(arr);
    localStorage.setItem(STORAGE_KEYS.mistakes, JSON.stringify(arr));

    setView('results');
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    sound.enabled = next;
    setSoundEnabled(next);
    if (next) sound.click();
  };

  return (
    <div className="os-root">
      {!unlocked && (
        <PasswordGate
          onUnlock={() => {
            localStorage.setItem(STORAGE_KEYS.unlocked, '1');
            setUnlocked(true);
          }}
        />
      )}

      {unlocked && (
        <>
          <div
            className="font-mono"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 60,
              background: 'rgba(7, 19, 32, 0.94)',
              borderBottom: '1px solid rgba(56, 217, 245, 0.28)',
              color: 'var(--text-main)',
              fontSize: '11px',
              letterSpacing: '0.04em',
              textAlign: 'center',
              padding: '7px 12px',
            }}
          >
            parasykit i ig{' '}
            <a
              href="https://instagram.com/p.ocius"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 700 }}
            >
              @p.ocius
            </a>{' '}
            jei iskils problemu
          </div>

          {view === 'desktop' && (
            <div style={{ paddingTop: '30px' }}>
              <GstaadPixelBackdrop />
              <RetroDesktop
                onOpenQuiz={() => setView('quiz-home')}
                onLockSite={() => {
                  localStorage.removeItem(STORAGE_KEYS.unlocked);
                  setUnlocked(false);
                }}
              />
            </div>
          )}

          {view !== 'desktop' && (
            <div className="os-quiz-layer" style={{ paddingTop: '30px' }}>
              <KrillionBackdrop
                depthProgress={view === 'quiz-home' ? 0 : 1}
                depthMeters={view === 'quiz-home' ? 0 : depthMeters}
              />

              {view === 'quiz-home' && (
                <>
                  <button
                    type="button"
                    className="os-return-desktop-btn"
                    onClick={() => {
                      sound.click();
                      setView('desktop');
                    }}
                  >
                    ← DESKTOP
                  </button>
                  <HomeScreen
                    totalQuestions={QUESTIONS.length}
                    topics={topics}
                    selectedTopic={selectedTopic}
                    onSelectTopic={(t) => {
                      sound.click();
                      setSelectedTopic(t);
                    }}
                    selectedMode={selectedMode}
                    onSelectMode={(m) => {
                      sound.click();
                      setSelectedMode(m);
                    }}
                    mistakesCount={mistakeIds.length}
                    diveCount={diveCount}
                    bestStreak={bestStreak}
                    bestScore={bestScore}
                    settings={settings}
                    soundEnabled={soundEnabled}
                    onToggleSound={handleToggleSound}
                    onOpenSettings={() => {
                      sound.click();
                      setShowSettings(true);
                    }}
                    onOpenBank={() => {
                      sound.click();
                      setShowBank(true);
                    }}
                    onStartDive={handleStartDive}
                  />
                </>
              )}

              {view === 'play' && (
                <QuizPlay
                  questions={activeDeck}
                  timerSeconds={settings.timerSeconds}
                  onFinish={handleFinishDive}
                  onExit={() => {
                    setDepthMeters(0);
                    setView('quiz-home');
                  }}
                  onDepthChange={(_prog, meters) => {
                    setDepthMeters(meters);
                  }}
                />
              )}

              {view === 'results' && (
                <ResultsScreen
                  records={lastRecords}
                  questions={activeDeck}
                  finalScore={lastScore}
                  maxStreak={lastMaxStreak}
                  depthReached={lastDepth}
                  onDiveAgain={handleStartDive}
                  onPracticeMistakes={() => {
                    const wrongIds = new Set(
                      lastRecords.filter((r) => !r.isCorrect).map((r) => r.questionId)
                    );
                    const pool = activeDeck.filter((q) => wrongIds.has(q.id));
                    launchDeck(pool);
                  }}
                  onReturnSurface={() => {
                    sound.click();
                    setDepthMeters(0);
                    setView('quiz-home');
                  }}
                />
              )}
            </div>
          )}

          {showBank && (
            <StudyBankModal
              questions={QUESTIONS}
              topics={topics}
              onClose={() => { sound.click(); setShowBank(false); }}
            />
          )}

          {showSettings && (
            <SettingsModal
              settings={settings}
              onChange={(next) => { sound.click(); setSettings(next); }}
              mistakesCount={mistakeIds.length}
              onClearMistakes={() => {
                sound.click();
                setMistakeIds([]);
                localStorage.removeItem(STORAGE_KEYS.mistakes);
              }}
              onClose={() => { sound.click(); setShowSettings(false); }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
