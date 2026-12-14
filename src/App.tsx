import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  Maximize2,
  Minimize2,
  RefreshCw,
  Smartphone,
  Timer,
  WifiOff,
} from 'lucide-react';
import {
  EXAM_PRESETS,
  ExamTimerView,
  formatDuration,
  type TimerPreset,
} from './components/ExamTimerView';
import { InstallAppView } from './components/InstallAppView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ScoreTrackerView, type ScoreRecord } from './components/ScoreTrackerView';
import { useOnlineStatus } from './hooks/usePWAInstall';

type AppTab = 'vault' | 'timer' | 'scores' | 'app';

const VAULT_URL = 'https://alpastpaperscom.com/';
const STORAGE_KEY_SCORES = 'al_paper_vault_scores_v1';
const STORAGE_KEY_NOTES = 'al_paper_vault_notes_v1';

function loadScoreRecords(): ScoreRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SCORES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadNotes(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_NOTES) ?? '';
  } catch {
    return '';
  }
}

function playGentleBell() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(528, ctx.currentTime + 0.9);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.15);
  } catch {
    // Ignore audio restrictions
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<AppTab>('vault');
  const [zenMode, setZenMode] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeNonce, setIframeNonce] = useState(0);

  // Persistent Exam Timer state (continues running while reading papers in Vault)
  const [presetId, setPresetId] = useState<string>(EXAM_PRESETS[0].id);
  const [totalSeconds, setTotalSeconds] = useState<number>(EXAM_PRESETS[0].durationSec);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(EXAM_PRESETS[0].durationSec);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [completedQuestions, setCompletedQuestions] = useState<number>(0);

  // Persistent Score Tracker & Offline Notes
  const [scoreRecords, setScoreRecords] = useState<ScoreRecord[]>(loadScoreRecords);
  const [studyNotes, setStudyNotes] = useState<string>(loadNotes);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCORES, JSON.stringify(scoreRecords));
    } catch {
      // Ignore storage quota issues
    }
  }, [scoreRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, studyNotes);
    } catch {
      // Ignore storage quota issues
    }
  }, [studyNotes]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (soundEnabledRef.current) {
            playGentleBell();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  const handleSelectPreset = (preset: TimerPreset) => {
    setIsRunning(false);
    setPresetId(preset.id);
    setTotalSeconds(preset.durationSec);
    setRemainingSeconds(preset.durationSec);
    setCompletedQuestions(0);
  };

  const handleSetCustomMinutes = (minutes: number) => {
    const secs = minutes * 60;
    setIsRunning(false);
    setPresetId('custom');
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setCompletedQuestions(0);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setRemainingSeconds(totalSeconds);
    setCompletedQuestions(0);
  };

  const handleAddScore = (entry: Omit<ScoreRecord, 'id' | 'loggedAt'>) => {
    const newRecord: ScoreRecord = {
      ...entry,
      id: `score-${Date.now()}`,
      loggedAt: new Date().toISOString(),
    };
    setScoreRecords((prev) => [newRecord, ...prev]);
  };

  const handleDeleteScore = (id: string) => {
    setScoreRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReloadVault = () => {
    setIframeLoaded(false);
    setIframeNonce((n) => n + 1);
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    mobileLabel: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'vault', label: 'Paper Vault', mobileLabel: 'Vault', Icon: BookOpen },
    { id: 'timer', label: 'Exam Timer', mobileLabel: 'Timer', Icon: Timer },
    { id: 'scores', label: 'Score Log', mobileLabel: 'Scores', Icon: ClipboardCheck },
    { id: 'app', label: 'Install & Notes', mobileLabel: 'App', Icon: Smartphone },
  ];

  const showActiveTimerBadge = isRunning || (remainingSeconds > 0 && remainingSeconds < totalSeconds);

  return (
    <div className="h-[100dvh] flex flex-col lg:flex-row bg-[#FAF8F5] text-slate-900 overflow-hidden">
      {/* Desktop Left App Rail (hidden in Focus / Zen Mode) */}
      {!zenMode && (
        <aside className="hidden lg:flex w-[236px] shrink-0 bg-white border-r border-slate-200 flex-col justify-between">
          <div>
            {/* Brand Header */}
            <div className="h-14 px-4 flex items-center gap-2.5 border-b border-slate-200">
              <img src="/icon.svg" alt="A/L Paper Vault" className="w-7 h-7 rounded-lg shrink-0" />
              <span className="text-sm font-display font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
                A/L Paper Vault
              </span>
            </div>

            {/* Navigation */}
            <nav aria-label="Primary navigation" className="p-3 space-y-1">
              {navItems.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                      isActive
                        ? 'bg-[#7F1D1D] text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {id === 'timer' && showActiveTimerBadge && (
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isActive ? 'text-amber-200' : 'text-[#7F1D1D] font-semibold'
                        }`}
                      >
                        {formatDuration(remainingSeconds)}
                      </span>
                    )}
                    {id === 'scores' && scoreRecords.length > 0 && (
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          isActive ? 'text-white/80' : 'text-slate-400'
                        }`}
                      >
                        {scoreRecords.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-200 space-y-3">
            <PWAInstallButton variant="sidebar" />
            <div className="text-[11px] text-slate-500 leading-relaxed">
              St. John&apos;s College, Jaffna
              <br />
              <a
                href={VAULT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-[#7F1D1D] mt-0.5"
              >
                <span>alpastpaperscom.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </aside>
      )}

      {/* Main App Viewport */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
        {/* Compact Native App Bar (hidden in Focus / Zen Mode) */}
        {!zenMode && (
          <header className="h-13 shrink-0 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-3 z-30">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/icon.svg"
                alt="A/L Paper Vault"
                className="w-7 h-7 rounded-lg shrink-0 lg:hidden"
              />
              <span className="text-sm font-display font-bold text-slate-900 whitespace-nowrap truncate">
                {activeTab === 'vault'
                  ? 'A/L Paper Vault'
                  : activeTab === 'timer'
                  ? 'Exam Timer'
                  : activeTab === 'scores'
                  ? 'Score Log'
                  : 'Install & Notes'}
              </span>
              {activeTab === 'vault' && showActiveTimerBadge && (
                <button
                  type="button"
                  onClick={() => setActiveTab('timer')}
                  className="text-xs font-mono font-semibold tabular-nums text-[#7F1D1D] hover:underline whitespace-nowrap shrink-0 ml-1"
                  title="Open active exam timer"
                >
                  {formatDuration(remainingSeconds)}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {activeTab === 'vault' && (
                <>
                  <button
                    type="button"
                    onClick={handleReloadVault}
                    aria-label="Reload Paper Vault"
                    title="Reload Paper Vault"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZenMode(true)}
                    aria-label="Fullscreen reading mode"
                    title="Fullscreen reading mode"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </>
              )}
              <div className="lg:hidden">
                <PWAInstallButton variant="compact" />
              </div>
            </div>
          </header>
        )}

        {/* Floating Exit Fullscreen Control in Zen Mode */}
        {zenMode && (
          <button
            type="button"
            onClick={() => setZenMode(false)}
            aria-label="Exit fullscreen"
            className="fixed top-3 right-3 z-50 inline-flex items-center gap-1.5 rounded-xl bg-slate-900/85 backdrop-blur-sm px-3 py-2 text-xs font-semibold text-white shadow-lg hover:bg-slate-900 transition-colors min-h-[40px]"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Exit Fullscreen</span>
          </button>
        )}

        {/* Tab 1: Live Embedded A/L Paper Vault (kept mounted to preserve browsing state) */}
        <section
          aria-label="A/L Paper Vault live archive"
          className={
            activeTab === 'vault'
              ? 'flex-1 relative min-h-0 flex flex-col bg-[#FAF8F5] pb-16 lg:pb-0'
              : 'hidden'
          }
        >
          {!isOnline ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#7F1D1D]/10 flex items-center justify-center text-[#7F1D1D]">
                <WifiOff className="w-7 h-7" />
              </div>
              <h2 className="mt-4 text-lg font-display font-bold text-slate-900">
                You are currently offline
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 max-w-sm">
                Reconnect to browse and download live past papers from alpastpaperscom.com. Your
                Exam Timer, Score Log, and Revision Notes remain available offline.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReloadVault}
                  className="rounded-xl bg-[#7F1D1D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#691616] min-h-[44px]"
                >
                  Retry Connection
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('timer')}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 min-h-[44px]"
                >
                  Open Exam Timer
                </button>
              </div>
            </div>
          ) : (
            <>
              {!iframeLoaded && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#FAF8F5] p-6 text-center">
                  <img
                    src="/icon.svg"
                    alt="A/L Paper Vault loading"
                    className="w-16 h-16 rounded-2xl shadow-sm"
                  />
                  <h2 className="mt-4 text-base font-display font-bold text-slate-900">
                    Opening A/L Paper Vault
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    St. John&apos;s College, Jaffna · Loading live papers...
                  </p>
                </div>
              )}

              <iframe
                key={iframeNonce}
                src={VAULT_URL}
                title="A/L Paper Vault — St. John's College, Jaffna"
                onLoad={() => setIframeLoaded(true)}
                allow="fullscreen; clipboard-write"
                referrerPolicy="no-referrer-when-downgrade"
                className="flex-1 w-full h-full border-0 bg-[#FAF8F5]"
              />
            </>
          )}
        </section>

        {/* Tab 2: Exam Timer */}
        {activeTab === 'timer' && (
          <main className="flex-1 overflow-y-auto">
            <ExamTimerView
              presetId={presetId}
              totalSeconds={totalSeconds}
              remainingSeconds={remainingSeconds}
              isRunning={isRunning}
              soundEnabled={soundEnabled}
              completedQuestions={completedQuestions}
              onSelectPreset={handleSelectPreset}
              onSetCustomMinutes={handleSetCustomMinutes}
              onToggleRun={() => setIsRunning((r) => !r)}
              onReset={handleResetTimer}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              onIncrementQuestions={(delta) =>
                setCompletedQuestions((q) => Math.max(0, Math.min(50, q + delta)))
              }
              onOpenVault={() => setActiveTab('vault')}
            />
          </main>
        )}

        {/* Tab 3: Score Tracker */}
        {activeTab === 'scores' && (
          <main className="flex-1 overflow-y-auto">
            <ScoreTrackerView
              records={scoreRecords}
              onAddRecord={handleAddScore}
              onDeleteRecord={handleDeleteScore}
            />
          </main>
        )}

        {/* Tab 4: Install & Offline Notes */}
        {activeTab === 'app' && (
          <main className="flex-1 overflow-y-auto">
            <InstallAppView
              studyNotes={studyNotes}
              onChangeNotes={setStudyNotes}
              onOpenVault={() => setActiveTab('vault')}
            />
          </main>
        )}
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (hidden on Desktop and in Zen Mode) */}
      {!zenMode && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center px-1"
        >
          {navItems.map(({ id, mobileLabel, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl transition-colors ${
                  isActive ? 'text-[#7F1D1D]' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[11px] font-semibold tracking-tight">{mobileLabel}</span>
              </button>
            );
          })}
        </nav>
      )}

      <OfflineIndicator />
    </div>
  );
}
