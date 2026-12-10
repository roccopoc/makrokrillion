import { useEffect, useMemo, useState } from 'react';
import rawQuestions from './data/questions.json';
import type { AnswerRecord, QuizMode, QuizQuestion, QuizSettings } from './types/quiz';
import { prepareQuestion, shuffleArray } from './utils/quizHelpers';
import { sound } from './utils/sound';
import { KrillionBackdrop } from './components/KrillionBackdrop';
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

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.7-3.88-1.54-3.88-1.54-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.72-1.52-2.56-.29-5.26-1.28-5.26-5.71 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18a10.8 10.8 0 0 1 2.9-.39c.98 0 1.97.13 2.9.39 2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.09 0 4.44-2.7 5.41-5.27 5.7.41.35.77 1.04.77 2.1 0 1.52-.01 2.75-.01 3.12 0 .3.2.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
      <path d="M4.98 3.5C4.98 4.88 3.86 6 2.48 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 23.5h4V7.5h-4v16zM8.5 7.5h3.8v2.2h.05c.53-1 1.82-2.2 3.75-2.2 4 0 4.74 2.63 4.74 6.05v10h-4v-8.87c0-2.12-.04-4.84-2.95-4.84-2.95 0-3.4 2.3-3.4 4.68v9.03h-4v-16z" />
    </svg>
  );
}

function QuizIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 9h8M8 13h6M8 17h4" />
    </svg>
  );
}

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

  const [depthProgress, setDepthProgress] = useState(0);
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
    setDepthProgress(0.15);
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
          {/* Top OS Navbar (Win98/XP mix): shows only @p.ocius + icons */}
          <header className="os-taskbar">
            <div className="os-taskbar-left">
              <span className="os-start-btn" aria-hidden="true">⊞</span>
              <span className="os-ig-tag">@p.ocius</span>
            </div>
            <div className="os-taskbar-right">
              <a
                className="os-icon-link"
                href="https://github.com/roccopoc"
                target="_blank"
                rel="noreferrer"
                title="GitHub: roccopoc"
              >
                <GitHubIcon />
              </a>
              <a
                className="os-icon-link"
                href="https://www.linkedin.com/in/rokas-pocius-5a6515298/"
                target="_blank"
                rel="noreferrer"
                title="LinkedIn"
              >
                <LinkedInIcon />
              </a>
              <button
                className="os-icon-link"
                onClick={() => {
                  sound.click();
                  setView('quiz-home');
                }}
                title="Krillion / Quiz"
                type="button"
              >
                <QuizIcon />
              </button>
            </div>
          </header>

          {/* Desktop area */}
          <main className="os-desktop">
            {view === 'desktop' && (
              <section className="os-window os-window-main">
                <div className="os-titlebar">
                  <span className="os-titlebar-text">p.ocius — operational system</span>
                  <div className="os-titlebar-controls">
                    <button className="os-titlebar-btn" type="button" aria-label="Minimize">_</button>
                    <button className="os-titlebar-btn" type="button" aria-label="Maximize">□</button>
                    <button className="os-titlebar-btn os-titlebar-close" type="button" aria-label="Close">×</button>
                  </div>
                </div>
                <div className="os-window-body">
                  <p className="os-kicker">WELCOME</p>
                  <h1 className="os-hero-title">operational system</h1>
                  <p className="os-subtitle">personal workspace of <span className="os-mono">@p.ocius</span></p>

                  <div className="os-desktop-icons">
                    <button className="os-desktop-item" onClick={() => { sound.click(); setView('quiz-home'); }} type="button">
                      <span className="os-desktop-item-icon"><QuizIcon /></span>
                      <span className="os-desktop-item-label">Krillion / Quiz</span>
                    </button>
                    <a className="os-desktop-item" href="https://github.com/roccopoc" target="_blank" rel="noreferrer">
                      <span className="os-desktop-item-icon"><GitHubIcon /></span>
                      <span className="os-desktop-item-label">GitHub</span>
                    </a>
                    <a className="os-desktop-item" href="https://www.linkedin.com/in/rokas-pocius-5a6515298/" target="_blank" rel="noreferrer">
                      <span className="os-desktop-item-icon"><LinkedInIcon /></span>
                      <span className="os-desktop-item-label">LinkedIn</span>
                    </a>
                  </div>

                  <div className="os-hint">
                    Tip: click <b>Krillion / Quiz</b> to open the quiz app.
                  </div>
                </div>
              </section>
            )}

            {view !== 'desktop' && (
              <div className="os-quiz-layer">
                <KrillionBackdrop depthProgress={view === 'quiz-home' ? 0 : depthProgress} depthMeters={view === 'quiz-home' ? 0 : depthMeters} />

                {view === 'quiz-home' && (
                  <HomeScreen
                    totalQuestions={QUESTIONS.length}
                    topics={topics}
                    selectedTopic={selectedTopic}
                    onSelectTopic={(t) => { sound.click(); setSelectedTopic(t); }}
                    selectedMode={selectedMode}
                    onSelectMode={(m) => { sound.click(); setSelectedMode(m); }}
                    mistakesCount={mistakeIds.length}
                    diveCount={diveCount}
                    bestStreak={bestStreak}
                    bestScore={bestScore}
                    settings={settings}
                    soundEnabled={soundEnabled}
                    onToggleSound={handleToggleSound}
                    onOpenSettings={() => { sound.click(); setShowSettings(true); }}
                    onOpenBank={() => { sound.click(); setShowBank(true); }}
                    onStartDive={handleStartDive}
                  />
                )}

                {view === 'play' && (
                  <QuizPlay
                    questions={activeDeck}
                    timerSeconds={settings.timerSeconds}
                    onFinish={handleFinishDive}
                    onExit={() => {
                      setDepthProgress(0);
                      setDepthMeters(0);
                      setView('quiz-home');
                    }}
                    onDepthChange={(prog, meters) => {
                      setDepthProgress(prog);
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
                      const wrongIds = new Set(lastRecords.filter((r) => !r.isCorrect).map((r) => r.questionId));
                      const pool = activeDeck.filter((q) => wrongIds.has(q.id));
                      launchDeck(pool);
                    }}
                    onReturnSurface={() => {
                      sound.click();
                      setDepthProgress(0);
                      setDepthMeters(0);
                      setView('quiz-home');
                    }}
                  />
                )}
              </div>
            )}
          </main>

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
