import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Headphones,
  Landmark,
  LayoutGrid,
  Megaphone,
  PiggyBank,
  Plus,
  QrCode,
  ShieldCheck,
  Smartphone,
  Tv,
  UserRound,
  Vault,
  Wifi,
  X,
  Trophy,
  HandCoins,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { BankAvatar } from '../components/OPayLogo';
import { PWAInstallButton } from '../components/PWAInstallBanner';

export const HomePage: React.FC = () => {
  const { state, navigate, toggleHideBalance, markNotificationsRead } = useBank();
  const [showVoucherToast, setShowVoucherToast] = useState(true);
  const [showNotifs, setShowNotifs] = useState(false);

  const totalBalance = state.walletBalance + state.owealthBalance;
  const latestBonus = state.transactions.find((t) => t.type === 'bonus') || state.transactions[0];

  const mask = (val: string) => (state.hideBalance ? '****' : val);

  const quickActions = [
    {
      label: 'To OPay',
      icon: UserRound,
      onClick: () => navigate({ type: 'to-opay' }),
    },
    {
      label: 'To Bank',
      icon: Landmark,
      onClick: () => navigate({ type: 'to-bank' }),
    },
    {
      label: 'Save',
      icon: Vault,
      onClick: () => navigate({ type: 'tab', tab: 'wealth' }),
    },
    {
      label: 'Loan',
      icon: HandCoins,
      onClick: () => navigate({ type: 'loan' }),
    },
  ];

  const servicesGrid = [
    {
      label: 'Airtime',
      icon: Smartphone,
      badge: null,
      onClick: () => navigate({ type: 'airtime-data', initialMode: 'airtime' }),
    },
    {
      label: 'Data',
      icon: Wifi,
      badge: '2% off',
      onClick: () => navigate({ type: 'airtime-data', initialMode: 'data' }),
    },
    {
      label: 'Betting',
      icon: Trophy,
      badge: null,
      onClick: () => navigate({ type: 'bills', category: 'betting' }),
    },
    {
      label: 'TV',
      icon: Tv,
      badge: null,
      onClick: () => navigate({ type: 'bills', category: 'tv' }),
    },
    {
      label: 'OWealth',
      icon: PiggyBank,
      badge: '15%',
      onClick: () => navigate({ type: 'tab', tab: 'wealth' }),
    },
    {
      label: 'Loan Center',
      icon: CreditCard,
      badge: null,
      onClick: () => navigate({ type: 'loan' }),
    },
    {
      label: 'Invitation',
      icon: Megaphone,
      badge: null,
      onClick: () => navigate({ type: 'invitation' }),
    },
    {
      label: 'More',
      icon: LayoutGrid,
      badge: null,
      onClick: () => navigate({ type: 'bills', category: 'more' }),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Mobile Header */}
      <header className="flex items-center justify-between pt-1 pb-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => navigate({ type: 'tab', tab: 'me' })}
            className="relative w-10 h-10 rounded-full bg-[#1D1B54] text-white font-display font-bold text-sm flex items-center justify-center shrink-0 cursor-pointer ring-2 ring-[#00B876]/25 overflow-visible"
            aria-label="Open profile"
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
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#F59E0B] text-[9px] font-extrabold text-white flex items-center justify-center border border-white">
              {state.userProfile.tier.replace(/\D/g, '') || '3'}
            </span>
          </button>
          <div className="min-w-0">
            <h1 className="text-base font-display font-bold text-[#111827] truncate leading-tight">
              Hi, {state.userProfile.firstName}
            </h1>
            <p className="text-[11px] font-semibold text-[#008C5A] leading-tight mt-0.5">
              {state.userProfile.tier}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div className="lg:hidden">
            <PWAInstallButton variant="compact" />
          </div>
          <button
            onClick={() => navigate({ type: 'smart-assistant' })}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 text-[#111827] cursor-pointer"
            aria-label="OPay Help and Smart Assistant"
          >
            <Headphones className="w-5 h-5" />
            <span className="absolute top-1.5 right-0.5 bg-[#FFE4E6] text-[#E11D48] text-[8px] font-extrabold px-1 rounded-sm leading-tight">
              HELP
            </span>
          </button>
          <button
            onClick={() => navigate({ type: 'pay-me', mode: 'scan' })}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 text-[#111827] cursor-pointer"
            aria-label="Scan QR"
          >
            <QrCode className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              markNotificationsRead();
              setShowNotifs(true);
            }}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 text-[#111827] cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {state.unreadNotifications > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#EF4444]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Responsive Grid on Desktop, Single Stack on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Primary Column */}
        <div className="lg:col-span-7 space-y-3.5">
          {/* Green Balance Card + Latest Bonus Bar */}
          <div className="rounded-3xl overflow-hidden shadow-sm bg-white">
            <div className="bg-[#00B876] px-5 pt-4 pb-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-white/95">
                  <ShieldCheck className="w-4 h-4 fill-white/20" />
                  <span>Available</span>
                  <button
                    onClick={toggleHideBalance}
                    className="p-1.5 -m-1 rounded-full hover:bg-white/15 cursor-pointer"
                    aria-label={state.hideBalance ? 'Show balance' : 'Hide balance'}
                  >
                    {state.hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  onClick={() => navigate({ type: 'add-money' })}
                  className="inline-flex items-center gap-1 rounded-full bg-white/25 hover:bg-white/35 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors min-h-[34px] whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add Money</span>
                </button>
              </div>

              <button
                onClick={() => navigate({ type: 'transactions' })}
                className="mt-2.5 flex items-center gap-1.5 text-left group cursor-pointer"
              >
                <span className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight tabular-nums">
                  {mask(formatNaira(totalBalance))}
                </span>
                <ChevronRight className="w-5 h-5 text-white/80 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <div className="mt-2 flex items-center justify-between text-xs text-white/90">
                <span className="tabular-nums">
                  Earned Today {mask(formatNaira(state.earnedToday))}
                </span>
                {!state.hideBalance && (
                  <span className="text-[11px] text-white/80 tabular-nums">
                    Wallet {formatNaira(state.walletBalance)} · OWealth {formatNaira(state.owealthBalance)}
                  </span>
                )}
              </div>
            </div>

            {/* Latest Activity / Bonus Strip */}
            <div className="px-4 py-3 flex items-center justify-between gap-2 bg-white">
              {latestBonus ? (
                <button
                  onClick={() => navigate({ type: 'receipt', transactionId: latestBonus.id })}
                  className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#00B876] shrink-0" />
                  <span className="text-xs text-gray-700 truncate">
                    {latestBonus.title}{' '}
                    <strong className="text-[#00B876] font-semibold tabular-nums">
                      {latestBonus.direction === 'in' ? '+' : '-'}
                      {formatNaira(latestBonus.amount)}
                    </strong>
                  </span>
                </button>
              ) : (
                <span className="text-xs text-gray-400 truncate">No recent transactions</span>
              )}

              <button
                onClick={() => navigate({ type: 'transactions' })}
                className="inline-flex items-center gap-0.5 text-xs font-medium text-gray-500 hover:text-[#00B876] whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                <span>Transactions</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4 Quick Actions */}
          <div className="bg-white rounded-3xl px-3 py-4 grid grid-cols-4 gap-2 shadow-2xs">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-2 py-1.5 rounded-2xl hover:bg-[#F4F5F7] transition-colors min-h-[44px] cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#E7F8F1] flex items-center justify-center text-[#00B876]">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-[#111827] whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 8 Services Grid */}
          <div className="bg-white rounded-3xl px-3 py-5 grid grid-cols-4 gap-y-5 gap-x-2 shadow-2xs">
            {servicesGrid.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="relative flex flex-col items-center gap-2 py-1 rounded-2xl hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-[#E7F8F1] flex items-center justify-center text-[#00B876]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-[#111827] whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Now Live Promo Card */}
          <div className="bg-white rounded-3xl p-4 shadow-2xs">
            <h2 className="text-sm font-display font-bold text-[#111827] mb-3">Now Live</h2>
            <div className="rounded-2xl bg-gradient-to-r from-[#FFFBEB] via-[#F7FEE7] to-[#ECFDF5] px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="shrink-0 leading-none">
                  <p className="text-sm font-display font-black text-[#F59E0B] tracking-tight">BIG</p>
                  <p className="text-xs font-display font-extrabold text-[#16A34A]">Friday</p>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111827] truncate">Black Friday Special</p>
                  <p className="text-xs text-gray-500 truncate">Bigger returns, bigger fiesta!</p>
                </div>
              </div>
              <button
                onClick={() => navigate({ type: 'tab', tab: 'rewards' })}
                className="px-5 py-2 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-bold shrink-0 min-h-[38px] cursor-pointer"
              >
                Join
              </button>
            </div>
          </div>

          {/* Unlocked Airtime Voucher Card */}
          <button
            onClick={() => navigate({ type: 'airtime-data', initialMode: 'airtime' })}
            className="w-full text-left bg-white hover:bg-gray-50/70 rounded-3xl p-4 flex items-center gap-3.5 shadow-2xs transition-colors cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-display font-extrabold text-sm shrink-0">
              ₦99
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-display font-bold text-[#111827]">
                ₦99 Airtime Voucher Unlocked!
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Use it and unlock more amazing rewards!
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          </button>

          {/* Claim Up to ₦690 Vouchers Banner */}
          {showVoucherToast && (
            <div className="relative bg-white rounded-3xl p-4 flex items-center justify-between gap-3 shadow-2xs">
              <button
                onClick={() => setShowVoucherToast(false)}
                className="absolute -top-2 right-2 w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-600 flex items-center justify-center cursor-pointer"
                aria-label="Dismiss voucher banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center font-display font-extrabold text-xs shrink-0">
                  ₦690
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-display font-bold text-[#111827] truncate">
                    Claim Up to ₦690 Vouchers
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    Use on Fixed Savings &amp; earn more.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate({ type: 'tab', tab: 'wealth' })}
                className="px-5 py-2 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-bold shrink-0 min-h-[38px] cursor-pointer"
              >
                Go
              </button>
            </div>
          )}
        </div>

        {/* Desktop Secondary Panel: Recent Recipients & Latest Transactions */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quick Send to Recent Recipients */}
          <div className="bg-white rounded-3xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-sm font-display font-bold text-[#111827]">Quick Transfer</h2>
              <button
                onClick={() => navigate({ type: 'to-bank' })}
                className="text-xs font-semibold text-[#00B876] hover:text-[#008C5A] inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Send Money</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              {state.beneficiaries.slice(0, 3).map((b) => (
                <button
                  key={b.id}
                  onClick={() =>
                    navigate({
                      type: 'to-bank',
                      prefill: {
                        accountNumber: b.accountNumber,
                        bankId: b.bankId,
                        accountName: b.name,
                      },
                    })
                  }
                  className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[#F4F5F7] transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BankAvatar bankId={b.bankId} bankName={b.bankName} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#111827] truncate">
                        {b.nickname || b.name}
                      </p>
                      <p className="text-[11px] text-gray-500 tabular-nums truncate">
                        {b.accountNumber} · {b.bankName}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Transactions Preview */}
          <div className="bg-white rounded-3xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-sm font-display font-bold text-[#111827]">Recent Activity</h2>
              <button
                onClick={() => navigate({ type: 'transactions' })}
                className="text-xs font-semibold text-[#00B876] hover:text-[#008C5A] cursor-pointer"
              >
                View All
              </button>
            </div>
            <div className="divide-y divide-gray-100">
              {state.transactions.slice(0, 4).map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => navigate({ type: 'receipt', transactionId: tx.id })}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-gray-50/70 rounded-xl px-1.5 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111827] truncate">{tx.title}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 tabular-nums">{tx.displayDate}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-bold tabular-nums ${
                        tx.direction === 'in' ? 'text-[#00B876]' : 'text-[#111827]'
                      }`}
                    >
                      {tx.direction === 'in' ? '+' : '-'}
                      {formatNaira(tx.amount)}
                    </p>
                    <p className="text-[10px] text-[#008C5A]">{tx.status}</p>
                  </div>
                </button>
              ))}
              {state.transactions.length === 0 && (
                <p className="py-6 text-center text-xs text-gray-400">No recent transactions</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Drawer */}
      {showNotifs && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-display font-bold text-[#111827]">Notifications</h3>
              <button
                onClick={() => setShowNotifs(false)}
                className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-3 space-y-2.5 overflow-y-auto">
              {state.transactions.slice(0, 5).map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => {
                    setShowNotifs(false);
                    navigate({ type: 'receipt', transactionId: tx.id });
                  }}
                  className="w-full text-left p-3 rounded-2xl bg-[#F4F5F7] hover:bg-gray-200/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#111827] truncate">{tx.title}</span>
                    <span className="text-xs font-bold text-[#00B876] tabular-nums shrink-0">
                      {tx.direction === 'in' ? '+' : '-'}
                      {formatNaira(tx.amount)}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">{tx.receiptDate}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
