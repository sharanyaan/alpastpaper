import React, { useMemo, useState } from 'react';
import { ClipboardList, Plus, Trash2 } from 'lucide-react';

export interface ScoreRecord {
  id: string;
  subject: string;
  paperType: string;
  year: string;
  score: number;
  note: string;
  loggedAt: string;
}

const SUBJECTS = [
  'Combined Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'ICT',
] as const;

const PAPER_TYPES = [
  'Past Paper I (MCQ)',
  'Past Paper II (Essay)',
  'Term Test Paper',
  'FWC Paper',
  'Mora Paper',
] as const;

const YEARS = ['2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015'];

function calculateALGrade(score: number): { grade: 'A' | 'B' | 'C' | 'S' | 'F'; colorClass: string } {
  if (score >= 75) return { grade: 'A', colorClass: 'text-emerald-700' };
  if (score >= 65) return { grade: 'B', colorClass: 'text-blue-700' };
  if (score >= 55) return { grade: 'C', colorClass: 'text-amber-700' };
  if (score >= 35) return { grade: 'S', colorClass: 'text-slate-700' };
  return { grade: 'F', colorClass: 'text-red-700' };
}

interface ScoreTrackerViewProps {
  records: ScoreRecord[];
  onAddRecord: (record: Omit<ScoreRecord, 'id' | 'loggedAt'>) => void;
  onDeleteRecord: (id: string) => void;
}

export const ScoreTrackerView: React.FC<ScoreTrackerViewProps> = ({
  records,
  onAddRecord,
  onDeleteRecord,
}) => {
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [paperType, setPaperType] = useState<string>(PAPER_TYPES[0]);
  const [year, setYear] = useState<string>('2024');
  const [scoreInput, setScoreInput] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [filterSubject, setFilterSubject] = useState<string>('All');
  const [error, setError] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    if (filterSubject === 'All') return records;
    return records.filter((r) => r.subject === filterSubject);
  }, [records, filterSubject]);

  const stats = useMemo(() => {
    if (!filteredRecords.length) {
      return { count: 0, average: 0, aCount: 0, highest: 0 };
    }
    const sum = filteredRecords.reduce((acc, r) => acc + r.score, 0);
    const highest = Math.max(...filteredRecords.map((r) => r.score));
    const aCount = filteredRecords.filter((r) => r.score >= 75).length;
    return {
      count: filteredRecords.length,
      average: Math.round(sum / filteredRecords.length),
      aCount,
      highest,
    };
  }, [filteredRecords]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numericScore = Number(scoreInput);
    if (!scoreInput.trim() || !Number.isFinite(numericScore) || numericScore < 0 || numericScore > 100) {
      setError('Enter a percentage mark between 0 and 100.');
      return;
    }

    onAddRecord({
      subject,
      paperType,
      year,
      score: Math.round(numericScore),
      note: note.trim(),
    });
    setScoreInput('');
    setNote('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-10 space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
          Past Paper Score Log
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Track your G.C.E. A/L marks locally across Physical and Biological Science papers.
        </p>
      </div>

      {/* Compact Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 bg-white border border-slate-200 rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">Papers Logged</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-slate-900">
            {stats.count}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">Average Mark</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-slate-900">
            {stats.count ? `${stats.average}%` : '—'}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">A Passes (75%+)</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-emerald-700">
            {stats.aCount}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">Best Score</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-[#7F1D1D]">
            {stats.count ? `${stats.highest}%` : '—'}
          </div>
        </div>
      </div>

      {/* Add Paper Score Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <h2 className="text-sm font-display font-semibold text-slate-900">Log Completed Paper</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="score-subject" className="block text-xs font-medium text-slate-700 mb-1">
              Subject
            </label>
            <select
              id="score-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#7F1D1D] focus:outline-none min-h-[44px]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="score-type" className="block text-xs font-medium text-slate-700 mb-1">
              Paper Type
            </label>
            <select
              id="score-type"
              value={paperType}
              onChange={(e) => setPaperType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#7F1D1D] focus:outline-none min-h-[44px]"
            >
              {PAPER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="score-year" className="block text-xs font-medium text-slate-700 mb-1">
              Year
            </label>
            <select
              id="score-year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-[#7F1D1D] focus:outline-none min-h-[44px]"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="score-mark" className="block text-xs font-medium text-slate-700 mb-1">
              Mark (%)
            </label>
            <input
              id="score-mark"
              type="number"
              min={0}
              max={100}
              placeholder="e.g. 78"
              value={scoreInput}
              onChange={(e) => setScoreInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-[#7F1D1D] focus:outline-none min-h-[44px]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional revision note (e.g. Review Organic Chemistry Q6)"
            aria-label="Revision note"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#7F1D1D] focus:outline-none min-h-[44px]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7F1D1D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#691616] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Mark</span>
          </button>
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}
      </form>

      {/* Subject Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {['All', ...SUBJECTS].map((subj) => (
          <button
            key={subj}
            type="button"
            onClick={() => setFilterSubject(subj)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              filterSubject === subj
                ? 'bg-[#7F1D1D] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Logged Scores List */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="mt-3 text-base font-display font-semibold text-slate-900">
            No paper marks logged yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            After finishing a paper in the Vault, record your score above to monitor your A/L grade
            progress over time.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="divide-y divide-slate-200">
            {filteredRecords.map((item) => {
              const { grade, colorClass } = calculateALGrade(item.score);
              const dateLabel = new Date(item.loggedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {item.subject} · {item.year}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span>{item.paperType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{dateLabel}</span>
                      {item.note && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-600">{item.note}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-base font-mono font-bold tabular-nums text-slate-900">
                        {item.score}%
                      </div>
                      <div className={`text-xs font-semibold ${colorClass}`}>Grade {grade}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(item.id)}
                      aria-label={`Delete ${item.subject} ${item.year} mark`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
