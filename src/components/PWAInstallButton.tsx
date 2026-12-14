import React, { useState } from 'react';
import { CheckCircle2, Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'sidebar' | 'prominent';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'sidebar' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'prominent') {
      return (
        <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Installed on this device</span>
        </div>
      );
    }
    return null;
  }

  const buttonClasses =
    variant === 'compact'
      ? 'inline-flex items-center gap-1.5 rounded-lg bg-[#7F1D1D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#691616] transition-colors whitespace-nowrap shrink-0 min-h-[36px]'
      : variant === 'prominent'
      ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#7F1D1D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#691616] transition-colors whitespace-nowrap min-h-[44px]'
      : 'w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#7F1D1D] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#691616] transition-colors whitespace-nowrap min-h-[44px]';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClasses}>
        <Download className="w-4 h-4 shrink-0" />
        <span>{variant === 'compact' ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClasses}
        >
          <Share className="w-4 h-4 shrink-0" />
          <span>{variant === 'compact' ? 'Install' : 'Add to Home Screen'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 id="ios-install-title" className="text-base font-display font-bold text-slate-900">
                  Install A/L Paper Vault
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close instructions"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-slate-600 list-decimal list-inside">
                <li>
                  Tap the <strong className="font-semibold text-slate-900">Share</strong> icon in
                  Safari&apos;s bottom bar.
                </li>
                <li>
                  Scroll down and tap{' '}
                  <strong className="font-semibold text-slate-900">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="font-semibold text-slate-900">Add</strong> to open A/L
                  Paper Vault full-screen like a native app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#7F1D1D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#691616] transition-colors min-h-[44px]"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline — Exam Timer, Score Log, and Study Notes remain available.</span>
    </div>
  );
};
