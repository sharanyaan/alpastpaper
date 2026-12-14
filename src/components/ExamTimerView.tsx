import React from 'react';
import { Bell, BellOff, Pause, Play, Plus, RotateCcw } from 'lucide-react';

export interface TimerPreset {
  id: string;
  label: string;
  subtitle: string;
  durationSec: number;
  questions?: number;
}

export const EXAM_PRESETS: TimerPreset[] = [
  {
    id: 'mcq-2h',
    label: 'Paper I — MCQ',
    subtitle: '2 hours · 50 questions',
    durationSec: 2 * 60 * 60,
    questions: 50,
  },
  {
    id: 'essay-3h',
    label: 'Paper II — Structured & Essay',
    subtitle: '3 hours · Full paper',
    durationSec: 3 * 60 * 60,
  },
  {
    id: 'maths-3h',
    label: 'Combined Mathematics',
    subtitle: '3 hours · Part A & Part B',
    durationSec: 3 * 60 * 60,
  },
  {
    id: 'drill-30m',
    label: 'Timed Revision Drill',
    subtitle: '30 minutes · Quick sprint',
    durationSec: 30 * 60,
  },
];

interface ExamTimerViewProps {
  presetId: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  soundEnabled: boolean;
  completedQuestions: number;
  onSelectPreset: (preset: TimerPreset) => void;
  onSetCustomMinutes: (minutes: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleSound: () => void;
  onIncrementQuestions: (delta: number) => void;
  onOpenVault: () => void;
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export const ExamTimerView: React.FC<ExamTimerViewProps> = ({
  presetId,
  totalSeconds,
  remainingSeconds,
  isRunning,
  soundEnabled,
  completedQuestions,
  onSelectPreset,
  onSetCustomMinutes,
  onToggleRun,
  onReset,
  onToggleSound,
  onIncrementQuestions,
  onOpenVault,
}) => {
  const [customMinutes, setCustomMinutes] = React.useState('60');

  const activePreset = EXAM_PRESETS.find((p) => p.id === presetId);
  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  const isLowTime = remainingSeconds > 0 && remainingSeconds <= 600;
  const isFinished = remainingSeconds === 0 && totalSeconds > 0;

  // Pace calculation for 50-question MCQ papers
  const targetQuestionsByNow =
    activePreset?.questions && totalSeconds > 0
      ? Math.round((elapsedSeconds / totalSeconds) * activePreset.questions)
      : null;

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customMinutes);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 300) {
      onSetCustomMinutes(Math.round(parsed));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
            A/L Exam Timer
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Time yourself under real G.C.E. A/L conditions. The timer keeps running while you view
            papers in the Vault.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenVault}
          className="text-xs font-semibold text-[#7F1D1D] hover:underline underline-offset-4 min-h-[44px] px-2"
        >
          Back to Paper Vault
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Clock Surface */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-500">
              {activePreset ? activePreset.label : 'Custom Timed Session'}
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute completion bell' : 'Enable completion bell'}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 min-h-[44px] px-2"
            >
              {soundEnabled ? (
                <>
                  <Bell className="w-4 h-4 text-[#7F1D1D]" />
                  <span>Bell On</span>
                </>
              ) : (
                <>
                  <BellOff className="w-4 h-4 text-slate-400" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>

          {/* Circular Progress Dial */}
          <div className="relative w-56 h-56 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 210 210" aria-hidden="true">
              <circle
                cx="105"
                cy="105"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="10"
              />
              <circle
                cx="105"
                cy="105"
                r={radius}
                fill="none"
                stroke={isFinished ? '#DC2626' : isLowTime ? '#D97706' : '#7F1D1D'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-4xl font-mono font-bold tracking-tight tabular-nums ${
                  isFinished
                    ? 'text-red-600'
                    : isLowTime
                    ? 'text-amber-700'
                    : 'text-slate-900'
                }`}
              >
                {formatDuration(remainingSeconds)}
              </span>
              <span className="mt-1.5 text-xs text-slate-500">
                {isFinished
                  ? 'Time is up — pencils down'
                  : isRunning
                  ? 'Exam in progress'
                  : remainingSeconds === totalSeconds
                  ? 'Ready to begin'
                  : 'Paused'}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="mt-6 flex items-center gap-3 w-full max-w-xs">
            <button
              type="button"
              onClick={onToggleRun}
              disabled={isFinished}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7F1D1D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#691616] disabled:opacity-50 transition-colors min-h-[48px]"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{remainingSeconds < totalSeconds ? 'Resume' : 'Start Exam'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset timer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors min-h-[48px] min-w-[48px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          {/* MCQ Pace Counter (shown for Paper I MCQ preset) */}
          {activePreset?.questions && (
            <div className="mt-6 pt-5 border-t border-slate-200 w-full flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  MCQ Pace Counter ({completedQuestions} / {activePreset.questions})
                </div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {targetQuestionsByNow !== null
                    ? completedQuestions >= targetQuestionsByNow
                      ? `On pace · Target at elapsed time: Q${targetQuestionsByNow}`
                      : `Slightly behind · Target at elapsed time: Q${targetQuestionsByNow}`
                    : '2.4 min per question'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onIncrementQuestions(-1)}
                  disabled={completedQuestions <= 0}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => onIncrementQuestions(1)}
                  disabled={completedQuestions >= activePreset.questions}
                  className="min-h-[44px] px-3.5 rounded-xl bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Done Q</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Presets & Custom Duration */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h2 className="text-sm font-display font-semibold text-slate-900 mb-3">
              G.C.E. A/L Paper Presets
            </h2>
            <div className="space-y-2">
              {EXAM_PRESETS.map((preset) => {
                const selected = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors min-h-[56px] ${
                      selected
                        ? 'border-[#7F1D1D] bg-[#7F1D1D]/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          selected ? 'text-[#7F1D1D]' : 'text-slate-900'
                        }`}
                      >
                        {preset.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{preset.subtitle}</div>
                    </div>
                    <span className="text-xs font-mono font-semibold tabular-nums text-slate-700 shrink-0">
                      {Math.round(preset.durationSec / 60)}m
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleApplyCustom}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <label
              htmlFor="custom-minutes"
              className="block text-sm font-display font-semibold text-slate-900"
            >
              Custom Duration (minutes)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="custom-minutes"
                type="number"
                min={1}
                max={300}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-[#7F1D1D] focus:outline-none min-h-[44px]"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[44px]"
              >
                Set Timer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
