import React from 'react';
import { ExternalLink, Smartphone } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface InstallAppViewProps {
  studyNotes: string;
  onChangeNotes: (value: string) => void;
  onOpenVault: () => void;
}

export const InstallAppView: React.FC<InstallAppViewProps> = ({
  studyNotes,
  onChangeNotes,
  onOpenVault,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-10 space-y-6">
      {/* App Identity & Install Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src="/icon.svg"
            alt="A/L Paper Vault icon"
            className="w-16 h-16 rounded-2xl shadow-sm shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-display font-bold text-slate-900">
              A/L Paper Vault
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              St. John&apos;s College, Jaffna · G.C.E. A/L Physical &amp; Biological Science Past
              Papers, Term Folders, FWC, Mora Papers &amp; Short Notes.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <PWAInstallButton variant="prominent" />
              <button
                type="button"
                onClick={onOpenVault}
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors min-h-[44px]"
              >
                Open Paper Vault
              </button>
              <a
                href="https://alpastpaperscom.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#7F1D1D] px-2 min-h-[44px]"
              >
                <span>Open alpastpaperscom.com in browser</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <hr className="my-6 border-slate-200" />

        {/* Install Guide for Mobile & Desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-slate-900">
              <Smartphone className="w-4 h-4 text-[#7F1D1D]" />
              <span>Install on Android &amp; Desktop</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Tap <strong>Install App</strong> above, or open your browser menu (⋮) and choose{' '}
              <strong>Install app</strong> / <strong>Add to Home screen</strong>. Launches
              full-screen with its own Home Screen icon.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-slate-900">
              <Smartphone className="w-4 h-4 text-[#7F1D1D]" />
              <span>Install on iPhone &amp; iPad</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Open this app in Safari, tap the <strong>Share</strong> button, then tap{' '}
              <strong>Add to Home Screen</strong>. Your Johnian Maroon app icon will appear directly
              on your home screen.
            </p>
          </div>
        </div>
      </section>

      {/* Offline Study Scratchpad */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900">
              Offline Revision Notes
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Saved automatically on this device — jot formulas, weak questions, or papers to
              revisit.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {studyNotes.length} chars
          </span>
        </div>
        <textarea
          rows={8}
          value={studyNotes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder="Example:
- Physics 2023 Paper II Q5 (Magnetic fields) — redo derivation
- Chemistry Organic conversions checklist
- Combined Maths Integration by parts formulas"
          aria-label="Offline revision notes"
          className="w-full rounded-xl border border-slate-300 bg-[#FAF8F5] px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#7F1D1D] focus:bg-white focus:outline-none"
        />
      </section>
    </div>
  );
};
