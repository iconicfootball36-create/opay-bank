import React, { useEffect, useRef, useState } from 'react';
import { Delete, Lock, ShieldCheck, X } from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { OPayCircleMark } from './OPayLogo';

interface PinModalProps {
  open: boolean;
  amount: number;
  title?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  open,
  amount,
  title = 'Enter Payment PIN',
  onClose,
  onSuccess,
}) => {
  const { state } = useBank();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setPin('');
      setError('');
      setIsProcessing(false);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open || isProcessing) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!open) return null;

  const beginProcessing = () => {
    setIsProcessing(true);
    setError('');
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onSuccess();
    }, 2500);
  };

  const handleDigit = (digit: string) => {
    if (isProcessing || pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 4) {
      window.setTimeout(() => {
        if (next === state.securityPin) {
          beginProcessing();
        } else {
          setError('Incorrect Payment PIN. Please try again.');
          setPin('');
        }
      }, 140);
    }
  };

  const handleBackspace = () => {
    if (isProcessing) return;
    setPin((p) => p.slice(0, -1));
    setError('');
  };

  if (isProcessing) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs">
        <div
          className="relative w-16 h-16 rounded-full bg-white shadow-xl flex items-center justify-center"
          role="status"
          aria-label="Processing transfer"
        >
          <svg
            className="absolute inset-0 w-full h-full animate-spin"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="28" stroke="#E7F8F1" strokeWidth="5" />
            <path
              d="M32 4 A28 28 0 0 1 60 32"
              stroke="#00B876"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <OPayCircleMark className="w-8 h-8 relative z-10" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden animate-in fade-in duration-150">
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#00B876]" />
            <h3 className="text-base font-bold text-[#111827]">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer"
            aria-label="Close PIN modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 text-center">
          <p className="text-xs text-gray-500 mb-1">Confirm Payment Amount</p>
          <p className="text-2xl font-display font-bold text-[#111827] tabular-nums mb-5">
            {formatNaira(amount)}
          </p>

          <div className="flex items-center justify-center gap-3 mb-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-colors ${
                  pin.length > idx
                    ? 'border-[#00B876] bg-[#E7F8F1] text-[#111827]'
                    : 'border-gray-200 bg-[#F9FAFB] text-gray-400'
                }`}
              >
                {pin.length > idx ? '•' : ''}
              </div>
            ))}
          </div>

          {error ? (
            <p className="text-xs font-medium text-red-600 mb-2">{error}</p>
          ) : (
            <p className="text-xs text-gray-400 mb-2 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00B876]" />
              <span>Enter your 4-digit OPay Payment PIN</span>
            </p>
          )}
        </div>

        <div className="bg-[#F4F5F7] p-2.5 grid grid-cols-3 gap-2 pb-safe">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => handleDigit(d)}
              className="h-12 rounded-xl bg-white hover:bg-gray-50 active:scale-[0.97] text-lg font-semibold text-[#111827] shadow-2xs transition cursor-pointer"
            >
              {d}
            </button>
          ))}
          <button
            onClick={() => {
              if (state.biometricsEnabled && !isProcessing) {
                setPin(state.securityPin);
                window.setTimeout(beginProcessing, 140);
              }
            }}
            className="h-12 rounded-xl bg-white/70 hover:bg-white text-xs font-semibold text-[#008C5A] transition cursor-pointer"
          >
            {state.biometricsEnabled ? 'Biometrics' : ''}
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="h-12 rounded-xl bg-white hover:bg-gray-50 active:scale-[0.97] text-lg font-semibold text-[#111827] shadow-2xs transition cursor-pointer"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="h-12 rounded-xl bg-white hover:bg-gray-50 active:scale-[0.97] flex items-center justify-center text-gray-700 shadow-2xs transition cursor-pointer"
            aria-label="Backspace"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
