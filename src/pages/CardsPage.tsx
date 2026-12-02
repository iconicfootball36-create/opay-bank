import React, { useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ShieldCheck,
  Snowflake,
  Unlock,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { OPayWordmark } from '../components/OPayLogo';

export const CardsPage: React.FC = () => {
  const { state, toggleCardFreeze, toggleCardChannel, createVirtualCard } = useBank();
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealDetails, setRevealDetails] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  const card = state.cards[activeIndex] || state.cards[0];

  const handleCopyNumber = () => {
    navigator.clipboard?.writeText(card.fullNumber.replace(/\s+/g, ''));
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  };

  return (
    <div className="space-y-4">
      <header className="pt-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-extrabold text-[#111827]">OPay Cards</h1>
          <p className="text-xs text-gray-500">Virtual &amp; physical debit cards with instant freeze</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1 rounded-full bg-[#00B876] hover:bg-[#00A368] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Virtual Card</span>
        </button>
      </header>

      {/* Card Switcher Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {state.cards.map((c, idx) => (
          <button
            key={c.id}
            onClick={() => setActiveIndex(idx)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              idx === activeIndex
                ? 'bg-[#1D1B54] text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 space-y-4">
          {/* Card Visual */}
          <div
            className={`relative rounded-3xl p-6 text-white shadow-lg transition-all overflow-hidden ${
              card.frozen
                ? 'bg-gradient-to-br from-slate-600 to-slate-800'
                : card.type === 'Virtual'
                ? 'bg-gradient-to-br from-[#00B876] via-[#009F66] to-[#1D1B54]'
                : 'bg-gradient-to-br from-[#1D1B54] via-[#272473] to-[#008C5A]'
            }`}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="bg-white/95 rounded-lg px-2.5 py-1">
                <OPayWordmark size="sm" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                {card.frozen ? 'FROZEN' : `${card.type} · ${card.scheme}`}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 mb-6">
              <p className="font-mono-num text-lg sm:text-xl font-semibold tracking-wider">
                {revealDetails ? card.fullNumber : card.maskedNumber}
              </p>
              <button
                onClick={handleCopyNumber}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                aria-label="Copy card number"
              >
                {copiedCard ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-end justify-between text-xs">
              <div>
                <p className="text-white/70 text-[10px]">CARD HOLDER</p>
                <p className="font-semibold tracking-wide mt-0.5">{card.holderName}</p>
              </div>
              <div className="flex items-center gap-4 tabular-nums">
                <div>
                  <p className="text-white/70 text-[10px]">EXPIRES</p>
                  <p className="font-semibold mt-0.5">{card.expiry}</p>
                </div>
                <div>
                  <p className="text-white/70 text-[10px]">CVV</p>
                  <p className="font-semibold mt-0.5">{revealDetails ? card.cvv : '•••'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card Quick Actions */}
          <div className="bg-white rounded-3xl p-4 grid grid-cols-3 gap-2 shadow-2xs">
            <button
              onClick={() => setRevealDetails((v) => !v)}
              className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-[#F4F5F7] cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center">
                {revealDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </div>
              <span className="text-xs font-medium text-[#111827]">
                {revealDetails ? 'Hide Info' : 'Show Info'}
              </span>
            </button>

            <button
              onClick={() => toggleCardFreeze(card.id)}
              className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-[#F4F5F7] cursor-pointer"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  card.frozen ? 'bg-amber-100 text-amber-700' : 'bg-[#E7F8F1] text-[#00B876]'
                }`}
              >
                {card.frozen ? <Unlock className="w-4 h-4" /> : <Snowflake className="w-4 h-4" />}
              </div>
              <span className="text-xs font-medium text-[#111827]">
                {card.frozen ? 'Unfreeze' : 'Freeze Card'}
              </span>
            </button>

            <button
              onClick={handleCopyNumber}
              className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-[#F4F5F7] cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <span className="text-xs font-medium text-[#111827]">Copy PAN</span>
            </button>
          </div>
        </div>

        {/* Right Column: Card Controls & Limits */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
            <h2 className="text-sm font-display font-bold text-[#111827]">Card Controls</h2>

            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-[#111827]">Online &amp; Web Payments</p>
                <p className="text-xs text-gray-500">Allow e-commerce and app checkout</p>
              </div>
              <button
                onClick={() => toggleCardChannel(card.id, 'onlinePayments')}
                className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                  card.onlinePayments ? 'bg-[#00B876]' : 'bg-gray-300'
                }`}
                aria-label="Toggle online payments"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    card.onlinePayments ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-[#111827]">ATM &amp; POS Withdrawals</p>
                <p className="text-xs text-gray-500">Enable physical merchant &amp; ATM cashout</p>
              </div>
              <button
                onClick={() => toggleCardChannel(card.id, 'atmWithdrawals')}
                className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                  card.atmWithdrawals ? 'bg-[#00B876]' : 'bg-gray-300'
                }`}
                aria-label="Toggle ATM withdrawals"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    card.atmWithdrawals ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="pt-1 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Monthly Spend Limit</span>
                <span className="font-bold text-[#111827] tabular-nums">
                  {formatNaira(card.spentThisMonth)} / {formatNaira(card.monthlyLimit)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#00B876]"
                  style={{ width: `${Math.min(100, (card.spentThisMonth / card.monthlyLimit) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#E7F8F1] p-4 flex items-center gap-3 text-xs text-[#008C5A]">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>
              Protected by 3D Secure OTP &amp; zero card maintenance fee.{' '}
              <Lock className="w-3 h-3 inline ml-0.5" />
            </span>
          </div>
        </div>
      </div>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-display font-bold text-[#111827]">Create Instant Virtual Card</h3>
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Card nickname (e.g. Subscriptions Card)"
              className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-sm focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowNewModal(false)}
                className="h-11 rounded-full bg-gray-100 text-gray-700 font-semibold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  createVirtualCard(newLabel.trim());
                  setNewLabel('');
                  setActiveIndex(0);
                  setShowNewModal(false);
                }}
                className="h-11 rounded-full bg-[#00B876] text-white font-semibold text-sm cursor-pointer"
              >
                Issue Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
