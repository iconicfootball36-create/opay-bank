import React, { useRef, useState } from 'react';
import {
  Baby,
  Camera,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Gift,
  HandCoins,
  Hash,
  Headphones,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { PWAInstallButton } from '../components/PWAInstallBanner';

export const MePage: React.FC = () => {
  const { state, navigate, toggleHideBalance, updateAvatar, resetDemoData } = useBank();
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 256;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        updateAvatar(compressed);
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const totalBalance = state.walletBalance + state.owealthBalance;
  const mask = (v: string) => (state.hideBalance ? '****' : v);

  const smartTopics = [
    'Successful but not credited',
    'Erroneous Transfer',
    'Internet Fraud',
    'Account Theft',
  ];

  const menuRows = [
    {
      label: 'My Loan',
      icon: HandCoins,
      badge: 'EM loan',
      onClick: () => navigate({ type: 'loan' }),
    },
    {
      label: 'Bank Card/Account',
      icon: CreditCard,
      badge: null,
      onClick: () => navigate({ type: 'bank-cards-accounts' }),
    },
    {
      label: 'Pay ME',
      icon: Store,
      badge: null,
      onClick: () => navigate({ type: 'pay-me', mode: 'receive' }),
    },
    {
      label: 'OJunior',
      icon: Baby,
      badge: null,
      onClick: () => navigate({ type: 'ojunior' }),
    },
    {
      label: 'OPay USSD',
      icon: Hash,
      badge: null,
      onClick: () => navigate({ type: 'ussd' }),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Icons */}
      <div className="flex items-center justify-end gap-1 pt-1">
        <button
          onClick={() => navigate({ type: 'smart-assistant' })}
          className="min-w-[44px] min-h-[44px] rounded-full hover:bg-black/5 flex items-center justify-center text-[#111827] cursor-pointer"
          aria-label="Customer support"
        >
          <Headphones className="w-5 h-5" />
        </button>
        <button
          onClick={() => setShowSettings(true)}
          className="relative min-w-[44px] min-h-[44px] rounded-full hover:bg-black/5 flex items-center justify-center text-[#111827] cursor-pointer"
          aria-label="Account settings"
        >
          <Settings className="w-5 h-5" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#EF4444]" />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Profile Identity */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="relative w-14 h-14 rounded-full bg-[#1D1B54] text-white font-display font-bold text-base flex items-center justify-center shrink-0 cursor-pointer ring-2 ring-[#00B876]/30"
            aria-label="Upload profile photo"
          >
            {state.userProfile.avatarUrl ? (
              <img
                src={state.userProfile.avatarUrl}
                alt={state.userProfile.firstName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span>{state.userProfile.firstName.slice(0, 2)}</span>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#00B876] text-white flex items-center justify-center border-2 border-[#F4F5F7]">
              <Camera className="w-3 h-3" />
            </span>
          </button>
          <div className="min-w-0">
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1 text-base font-display font-bold text-[#111827] cursor-pointer"
            >
              <span className="truncate">{state.userProfile.firstName}</span>
              <ChevronRight className="w-4 h-4 text-gray-500 shrink-0" />
            </button>
            <div className="mt-1 flex items-center gap-2">
              <button
                onClick={() => navigate({ type: 'account-limits' })}
                className="inline-block rounded-md bg-[#D1F5E5] px-2 py-0.5 text-[11px] font-semibold text-[#008C5A] cursor-pointer"
              >
                {state.userProfile.tier}
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-semibold text-[#00B876] hover:text-[#008C5A] cursor-pointer"
              >
                {state.userProfile.avatarUrl ? 'Change Photo' : 'Add Photo'}
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate({ type: 'add-money' })}
          className="inline-flex items-center gap-1 rounded-full bg-[#00B876] hover:bg-[#00A368] px-4 py-2 text-xs font-bold text-white shadow-2xs shrink-0 min-h-[40px] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add Money</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-3.5">
          {/* Total Balance Card */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-medium text-[#111827]">
                <span>Total Balance</span>
                <button
                  onClick={toggleHideBalance}
                  className="p-1 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                  aria-label="Toggle balance visibility"
                >
                  {state.hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                onClick={() => navigate({ type: 'transactions' })}
                className="flex items-center gap-1 text-base font-display font-bold text-[#111827] tabular-nums cursor-pointer"
              >
                <span>{mask(formatNaira(totalBalance))}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => navigate({ type: 'tab', tab: 'wealth' })}
                className="flex items-center gap-1 text-xs text-gray-500 tabular-nums cursor-pointer"
              >
                <span>Earned Today</span>
                <span className="font-semibold text-[#00B876]">{mask(formatNaira(state.earnedToday))}</span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              </button>

              <button
                onClick={() => navigate({ type: 'add-money' })}
                className="text-xs font-semibold text-[#00B876] hover:text-[#008C5A] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Money</span>
              </button>
            </div>
          </div>

          {/* 3-Column Shortcuts */}
          <div className="bg-white rounded-3xl px-3 py-4 grid grid-cols-3 gap-2 shadow-2xs">
            <button
              onClick={() => navigate({ type: 'transactions' })}
              className="flex flex-col items-center gap-2 py-2 rounded-2xl hover:bg-[#F4F5F7] transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-[#111827]">Transactions</span>
            </button>

            <button
              onClick={() => navigate({ type: 'account-limits' })}
              className="flex flex-col items-center gap-2 py-2 rounded-2xl hover:bg-[#F4F5F7] transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center">
                <Gauge className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-[#111827]">Account Limits</span>
            </button>

            <button
              onClick={() => navigate({ type: 'security-center' })}
              className="flex flex-col items-center gap-2 py-2 rounded-2xl hover:bg-[#F4F5F7] transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-[#111827]">Security Center</span>
            </button>
          </div>

          {/* Menu List */}
          <div className="bg-white rounded-3xl divide-y divide-gray-100 shadow-2xs overflow-hidden">
            {menuRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  onClick={row.onClick}
                  className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className="w-5 h-5 text-[#111827]" />
                    <span className="text-sm font-medium text-[#111827]">{row.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {row.badge && (
                      <span className="rounded-full bg-[#FB7185] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {row.badge}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Column on Desktop */}
        <div className="lg:col-span-5 space-y-3.5">
          {/* OPay Smart Assistant */}
          <div className="bg-gradient-to-br from-[#E0F2FE]/60 via-white to-[#E7F8F1]/70 rounded-3xl p-4 sm:p-5 shadow-2xs">
            <button
              onClick={() => navigate({ type: 'smart-assistant' })}
              className="w-full flex items-center justify-between mb-3.5 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#1D1B54] text-white flex items-center justify-center text-xs font-bold">
                  OA
                </div>
                <span className="text-sm font-display font-bold text-[#111827]">OPay Smart Assistant</span>
              </div>
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-gray-500 shadow-2xs">
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <div className="flex flex-wrap gap-2">
              {smartTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => navigate({ type: 'smart-assistant', initialTopic: topic })}
                  className="rounded-xl bg-white hover:bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 shadow-2xs transition-colors cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Invitation Row */}
          <button
            onClick={() => navigate({ type: 'invitation' })}
            className="w-full bg-white hover:bg-gray-50 rounded-3xl px-5 py-4 flex items-center justify-between shadow-2xs transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Gift className="w-5 h-5 text-[#111827]" />
              <span className="text-sm font-medium text-[#111827]">Invitation</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#00B876]">Earn up to ₦5,600 Bonus</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </button>

          {/* PWA Install Card */}
          <PWAInstallButton variant="card" />
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#111827]">Account Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F4F5F7] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Account Name</span>
                <span className="font-semibold text-[#111827]">{state.userProfile.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">OPay Account No.</span>
                <span className="font-semibold text-[#111827] tabular-nums">{state.userProfile.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">KYC Tier</span>
                <span className="font-semibold text-[#008C5A]">{state.userProfile.tier}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 h-11 rounded-xl bg-[#F4F5F7] hover:bg-gray-200 text-[#111827] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#00B876]" />
                <span>{state.userProfile.avatarUrl ? 'Change Profile Photo' : 'Upload Profile Photo'}</span>
              </button>
              {state.userProfile.avatarUrl && (
                <button
                  onClick={() => updateAvatar(undefined)}
                  className="h-11 px-3.5 rounded-xl bg-red-50 text-red-600 font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer"
                  aria-label="Remove profile photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setShowSettings(false);
                navigate({ type: 'security-center' });
              }}
              className="w-full h-12 rounded-xl bg-[#E7F8F1] text-[#008C5A] font-semibold text-sm cursor-pointer"
            >
              Manage Payment PIN &amp; Biometrics
            </button>

            <button
              onClick={() => {
                resetDemoData();
                setShowSettings(false);
              }}
              className="w-full h-12 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-gray-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Wallet Data</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
