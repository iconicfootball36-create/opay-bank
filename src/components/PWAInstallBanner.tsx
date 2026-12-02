import React, { useState } from 'react';
import { Download, Share, PlusSquare, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card' | 'sidebar';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleTrigger = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuideModal(true);
    }
  };

  return (
    <>
      {variant === 'sidebar' && (
        <button
          onClick={handleTrigger}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#00B876] hover:bg-[#00A368] px-4 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px] cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Install OPay App</span>
        </button>
      )}

      {variant === 'card' && (
        <button
          onClick={handleTrigger}
          className="w-full flex items-center justify-between gap-3 rounded-2xl bg-[#E7F8F1] hover:bg-[#D5F3E6] px-4 py-3 text-left transition-colors min-h-[56px] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00B876] flex items-center justify-center text-white shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#111827]">Install OPay PWA</p>
              <p className="text-xs text-[#4B5563]">Add to Home Screen for offline access</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#008C5A] bg-white px-3 py-1.5 rounded-full shrink-0">
            {isInstallable ? 'Install' : 'Guide'}
          </span>
        </button>
      )}

      {variant === 'compact' && (
        <button
          onClick={handleTrigger}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F8F1] hover:bg-[#D5F3E6] px-3 py-1.5 text-xs font-semibold text-[#008C5A] transition-colors min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer"
          title="Install OPay App"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>
      )}

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#111827]">
                {isIOS ? 'Install OPay on iPhone / iPad' : 'Install OPay Web App'}
              </h3>
              <button
                onClick={() => setShowGuideModal(false)}
                className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 cursor-pointer"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-4 text-sm text-gray-600">
                <p>Follow these quick steps in Safari to install OPay as a native-style app:</p>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                  <Share className="w-5 h-5 text-[#00B876] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900">1. Tap the Share button</p>
                    <p className="text-xs text-gray-500">Located at the bottom or top toolbar in Safari.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                  <PlusSquare className="w-5 h-5 text-[#00B876] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900">2. Tap &ldquo;Add to Home Screen&rdquo;</p>
                    <p className="text-xs text-gray-500">Scroll down the share sheet and confirm &ldquo;Add&rdquo;.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-sm text-gray-600">
                <p>Install OPay directly to your desktop or Android home screen for instant launch and offline caching:</p>
                <div className="p-3.5 rounded-xl bg-[#F4F5F7] text-xs text-gray-700 space-y-1.5">
                  <p><strong className="text-gray-900">Chrome / Edge:</strong> Click the install icon in the address bar or open browser menu → <em>Install OPay Digital Bank</em>.</p>
                  <p><strong className="text-gray-900">Android:</strong> Open browser menu (⋮) → <em>Add to Home screen</em>.</p>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full h-12 rounded-xl bg-[#00B876] hover:bg-[#00A368] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#1D1B54] px-4 py-1.5 text-xs font-medium text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#00B876]" />
      <span>Offline Mode — Cached wallet data active</span>
    </div>
  );
};
