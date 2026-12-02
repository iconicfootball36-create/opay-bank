import React, { useState } from 'react';
import {
  Check,
  FileSpreadsheet,
  PiggyBank,
  Plus,
  Share2,
  Tv,
  UserPlus,
  Wifi,
  Zap,
  X,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';

interface TransferSuccessScreenProps {
  transactionId: string;
}

export const TransferSuccessScreen: React.FC<TransferSuccessScreenProps> = ({ transactionId }) => {
  const { state, navigate, editBeneficiaryNickname } = useBank();
  const tx = state.transactions.find((t) => t.id === transactionId) || state.transactions[0];

  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [nickname, setNickname] = useState('');
  const [nicknameSaved, setNicknameSaved] = useState(false);
  const [promoIndex, setPromoIndex] = useState(0);

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (tx.recipientAccount && tx.recipientBank) {
      editBeneficiaryNickname(tx.recipientAccount, tx.recipientBank, nickname.trim());
    }
    setShowNicknameModal(false);
    setNicknameSaved(true);
    setTimeout(() => setNicknameSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col">
      <div className="max-w-xl w-full mx-auto px-4 pt-4 pb-8 flex-1 flex flex-col">
        {/* Top Done Action */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => navigate({ type: 'tab', tab: 'home' })}
            className="px-3 py-1.5 text-sm font-semibold text-[#00B876] hover:text-[#008C5A] min-h-[44px] cursor-pointer"
          >
            Done
          </button>
        </div>

        {/* Success Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-[#00B876] flex items-center justify-center text-white shadow-md shadow-[#00B876]/25 mb-3">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>
          <p className="text-base font-medium text-[#111827] mb-1">
            {tx.type === 'transfer' ? 'Transfer successful' : 'Payment successful'}
          </p>
          <p className="text-3xl font-display font-extrabold text-[#111827] tabular-nums">
            {formatNaira(tx.amount)}
          </p>
        </div>

        {/* Notice Box */}
        <div className="bg-white rounded-2xl px-4 py-3.5 text-center text-xs text-gray-600 leading-relaxed mb-4 shadow-2xs">
          The recipient account is expected to be credited within 5 minutes, subject to notification by the bank.
        </div>

        {nicknameSaved && (
          <div className="mb-3 rounded-xl bg-[#E7F8F1] text-[#008C5A] px-4 py-2 text-xs font-semibold text-center">
            Beneficiary nickname updated
          </div>
        )}

        {/* 2x2 Action Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            onClick={() => navigate({ type: 'receipt', transactionId: tx.id })}
            className="bg-white hover:bg-gray-50 rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-2xs transition-colors min-h-[54px] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-[#111827] whitespace-nowrap">Share Receipt</span>
          </button>

          <button
            onClick={() => navigate({ type: 'add-money' })}
            className="bg-white hover:bg-gray-50 rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-2xs transition-colors min-h-[54px] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-[#111827] whitespace-nowrap">Add Money</span>
          </button>

          <button
            onClick={() => setShowNicknameModal(true)}
            className="bg-white hover:bg-gray-50 rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-2xs transition-colors min-h-[54px] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-[#111827] whitespace-nowrap">Edit Nickname</span>
          </button>

          <button
            onClick={() => navigate({ type: 'receipt', transactionId: tx.id })}
            className="bg-white hover:bg-gray-50 rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-2xs transition-colors min-h-[54px] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-[#111827] whitespace-nowrap">View Details</span>
          </button>
        </div>

        {/* Special Bonus For You */}
        <div className="bg-[#EBFBF4] rounded-3xl p-4 sm:p-5 mb-5">
          <h2 className="text-sm font-display font-bold text-[#111827] mb-3">Special Bonus For You</h2>
          <div className="space-y-3">
            {[
              {
                title: 'Data offers at lowes',
                subtitle: 'Recharge Data & Earn Now!',
                icon: Wifi,
                iconBg: 'bg-[#D1F5E5] text-[#00B876]',
                onClick: () => navigate({ type: 'airtime-data', initialMode: 'data' }),
              },
              {
                title: 'Save easily',
                subtitle: 'Earn more interest every day!',
                icon: PiggyBank,
                iconBg: 'bg-white text-[#111827]',
                onClick: () => navigate({ type: 'tab', tab: 'wealth' }),
              },
              {
                title: 'Electricity Payment',
                subtitle: 'Fast&Easy Electricity Bill Pay',
                icon: Zap,
                iconBg: 'bg-[#FEF3C7] text-[#F59E0B]',
                onClick: () => navigate({ type: 'bills', category: 'electricity' }),
              },
              {
                title: 'TV Payment',
                subtitle: 'Reconnect cable TV instantly!',
                icon: Tv,
                iconBg: 'bg-[#DBEAFE] text-[#2563EB]',
                onClick: () => navigate({ type: 'bills', category: 'tv' }),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center justify-between gap-3 bg-white/60 rounded-2xl px-3 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] truncate">{item.title}</p>
                      <p className="text-xs text-gray-500 truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <button
                    onClick={item.onClick}
                    className="px-5 py-1.5 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-bold shrink-0 min-h-[36px] cursor-pointer"
                  >
                    GO
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Promo Carousel */}
        <div className="mt-auto">
          {promoIndex === 0 ? (
            <div className="rounded-2xl bg-gradient-to-r from-[#E0F2FE] via-[#EFF6FF] to-[#DBEAFE] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-display font-extrabold text-[#111827]">
                  ₦99 Airtime Voucher Unlocked!
                </p>
                <p className="text-xs text-gray-600 mt-0.5">Use it and unlock more amazing rewards!</p>
                <button
                  onClick={() => navigate({ type: 'airtime-data', initialMode: 'airtime' })}
                  className="mt-2.5 px-4 py-1.5 rounded-full bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Claim Yours!
                </button>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-block rounded-md bg-[#111827] text-white text-[10px] font-bold px-2 py-0.5">
                  VOUCHER
                </span>
                <p className="text-2xl font-display font-extrabold text-[#2563EB] mt-1">₦99</p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-gradient-to-r from-[#166534] to-[#22C55E] p-4 flex items-center justify-between gap-3 text-white">
              <div>
                <p className="text-sm font-display font-extrabold">Awoof Wey No Dey Run</p>
                <p className="text-xs text-white/90 mt-0.5">Get 10% Off when you deposit ₦300 only</p>
                <button
                  onClick={() => navigate({ type: 'bills', category: 'betting' })}
                  className="mt-2.5 px-4 py-1.5 rounded-full bg-[#111827] text-white text-xs font-semibold cursor-pointer"
                >
                  Claim Bonus Now
                </button>
              </div>
              <div className="text-3xl font-display font-extrabold shrink-0">10%</div>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 mt-3">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                onClick={() => setPromoIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  promoIndex === idx ? 'w-4 bg-[#00B876]' : 'w-1.5 bg-gray-300'
                }`}
                aria-label={`Promo slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Edit Nickname Modal */}
      {showNicknameModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleSaveNickname}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-display font-bold text-[#111827]">Edit Recipient Nickname</h3>
              <button
                type="button"
                onClick={() => setShowNicknameModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              {tx.recipientName} · {tx.recipientBank} ({tx.recipientAccount})
            </p>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Mom, Landlord, Business Partner"
              className="w-full h-12 rounded-xl border border-gray-200 px-3.5 text-sm focus:outline-none focus:border-[#00B876]"
              autoFocus
            />
            <button
              type="submit"
              className="mt-4 w-full h-12 rounded-xl bg-[#00B876] hover:bg-[#00A368] text-white font-semibold text-sm cursor-pointer"
            >
              Save Nickname
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
