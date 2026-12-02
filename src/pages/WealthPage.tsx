import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  PiggyBank,
  Plus,
  ShieldCheck,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { Check } from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { SavingsGoal } from '../types/bank';

export const WealthPage: React.FC = () => {
  const { state, navigate, toggleHideBalance, moveOWealth, addSavingsGoal, topUpSavingsGoal, claimVoucher } = useBank();

  const [moveModal, setMoveModal] = useState<'in' | 'out' | null>(null);
  const [moveAmount, setMoveAmount] = useState('');
  const [moveError, setMoveError] = useState('');

  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('100000');
  const [goalDeposit, setGoalDeposit] = useState('5000');
  const [goalType, setGoalType] = useState<SavingsGoal['planType']>('Target');
  const [goalError, setGoalError] = useState('');

  const [topUpGoalId, setTopUpGoalId] = useState<string | null>(null);
  const [topUpAmount, setTopUpAmount] = useState('1000');
  const [topUpError, setTopUpError] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const combinedAvailable = state.walletBalance + state.owealthBalance;
  const activeTopUpGoal = state.savingsGoals.find((g) => g.id === topUpGoalId) || null;

  const totalSavings =
    state.owealthBalance + state.savingsGoals.reduce((acc, g) => acc + g.savedAmount, 0);

  const mask = (v: string) => (state.hideBalance ? '****' : v);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleMove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moveModal) return;
    const amt = parseFloat(moveAmount) || 0;
    const res = moveOWealth(moveModal, amt);
    if (res.ok) {
      showToast(
        moveModal === 'in'
          ? `Moved ${formatNaira(amt)} to OWealth`
          : `Withdrew ${formatNaira(amt)} to Wallet`
      );
      setMoveModal(null);
      setMoveAmount('');
      setMoveError('');
    } else {
      setMoveError(res.error || 'Unable to move funds');
    }
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTarget) || 0;
    const deposit = parseFloat(goalDeposit) || 0;
    if (!goalName.trim() || target < 1000) {
      setGoalError('Enter a goal name and target of at least ₦1,000.');
      return;
    }
    const res = addSavingsGoal(goalName.trim(), target, deposit, goalType);
    if (res.ok) {
      if (deposit >= 5000) {
        claimVoucher('v-690-savings');
      }
      showToast(`Created savings plan "${goalName.trim()}"`);
      setShowNewGoal(false);
      setGoalName('');
      setGoalError('');
    } else {
      setGoalError(res.error || 'Insufficient funds');
    }
  };

  const handleTopUpGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topUpGoalId) return;
    const amt = parseFloat(topUpAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setTopUpError('Please enter a valid amount greater than ₦0.');
      return;
    }
    const res = topUpSavingsGoal(topUpGoalId, amt);
    if (res.ok) {
      showToast(`Added ${formatNaira(amt)} to ${activeTopUpGoal?.name || 'savings plan'}`);
      setTopUpGoalId(null);
      setTopUpAmount('1000');
      setTopUpError('');
    } else {
      setTopUpError(res.error || 'Insufficient balance');
    }
  };

  return (
    <div className="space-y-4">
      <header className="pt-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-extrabold text-[#111827]">Wealth</h1>
          <p className="text-xs text-gray-500">Daily interest &amp; fixed savings plans</p>
        </div>
        <button
          onClick={toggleHideBalance}
          className="min-w-[44px] min-h-[44px] rounded-full bg-white flex items-center justify-center text-gray-700 shadow-2xs cursor-pointer"
          aria-label="Toggle wealth balance"
        >
          {state.hideBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </header>

      {statusMsg && (
        <div className="rounded-2xl bg-[#E7F8F1] border border-[#00B876]/25 px-4 py-2.5 text-xs font-semibold text-[#008C5A] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* OWealth Hero Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#00B876] to-[#047857] p-5 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-medium text-white/90">
                <ShieldCheck className="w-4 h-4" />
                <span>Total Wealth Assets</span>
              </div>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                15% p.a. Daily Yield
              </span>
            </div>

            <p className="mt-2.5 text-3xl font-display font-extrabold tabular-nums">
              {mask(formatNaira(totalSavings))}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-white/15 p-3 text-xs">
              <div>
                <p className="text-white/80">OWealth Flexible</p>
                <p className="text-base font-display font-bold tabular-nums mt-0.5">
                  {mask(formatNaira(state.owealthBalance))}
                </p>
              </div>
              <div>
                <p className="text-white/80">Earned Today</p>
                <p className="text-base font-display font-bold tabular-nums mt-0.5">
                  +{mask(formatNaira(state.earnedToday))}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setMoveError('');
                  setMoveModal('in');
                }}
                className="h-11 rounded-full bg-white text-[#008C5A] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-100 cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Add to OWealth</span>
              </button>
              <button
                onClick={() => {
                  setMoveError('');
                  setMoveModal('out');
                }}
                className="h-11 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Withdraw to Wallet</span>
              </button>
            </div>
          </div>

          {/* Savings Plans (Targets / SafeBox) */}
          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-display font-bold text-[#111827]">Fixed &amp; Target Savings</h2>
              <button
                onClick={() => setShowNewGoal(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#E7F8F1] hover:bg-[#D5F3E6] px-3 py-1.5 text-xs font-bold text-[#008C5A] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Plan</span>
              </button>
            </div>

            <div className="space-y-3">
              {state.savingsGoals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
                return (
                  <div key={goal.id} className="rounded-2xl border border-gray-100 bg-[#F9FAFB] p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
                          <Target className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#111827]">{goal.name}</p>
                          <p className="text-[11px] text-gray-500">
                            {goal.planType} · {goal.interestRate}% p.a.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setTopUpError('');
                          setTopUpAmount('1000');
                          setTopUpGoalId(goal.id);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-semibold cursor-pointer"
                      >
                        Top Up
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-bold text-[#111827]">{mask(formatNaira(goal.savedAmount))}</span>
                      <span className="text-gray-500">Target {formatNaira(goal.targetAmount)} ({pct}%)</span>
                    </div>

                    <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#00B876] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interest Insights & Voucher */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#00B876]" />
              <h2 className="text-sm font-display font-bold text-[#111827]">How OWealth Works</h2>
            </div>
            <ul className="space-y-2.5 text-xs text-gray-600">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E7F8F1] text-[#008C5A] font-bold flex items-center justify-center shrink-0">1</span>
                <span>Earn up to 15% annual interest paid out automatically every single morning.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E7F8F1] text-[#008C5A] font-bold flex items-center justify-center shrink-0">2</span>
                <span>Spend or transfer directly from OWealth anytime with zero withdrawal penalty.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E7F8F1] text-[#008C5A] font-bold flex items-center justify-center shrink-0">3</span>
                <span>Lock ₦5,000+ in Fixed Savings to unlock your ₦690 Cashback Voucher.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl bg-[#EBFBF4] p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#00B876] text-white flex items-center justify-center shrink-0">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#111827]">₦690 Fixed Savings Bonus</p>
                <p className="text-xs text-gray-600">Start a SafeBox or Target plan today</p>
              </div>
            </div>
            <button
              onClick={() => setShowNewGoal(true)}
              className="px-4 py-2 rounded-full bg-[#00B876] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Start
            </button>
          </div>
        </div>
      </div>

      {/* Move OWealth Modal */}
      {moveModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleMove}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#111827]">
                {moveModal === 'in' ? 'Transfer Wallet → OWealth' : 'Withdraw OWealth → Wallet'}
              </h3>
              <button
                type="button"
                onClick={() => setMoveModal(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 tabular-nums">
              Available:{' '}
              {formatNaira(moveModal === 'in' ? state.walletBalance : state.owealthBalance)}
            </p>
            <input
              type="number"
              step="0.01"
              value={moveAmount}
              onChange={(e) => setMoveAmount(e.target.value)}
              placeholder="Enter amount (₦)"
              className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-base font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00B876]"
              autoFocus
            />
            {moveError && <p className="text-xs text-red-600">{moveError}</p>}
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer"
            >
              Confirm
            </button>
          </form>
        </div>
      )}

      {/* New Goal Modal */}
      {showNewGoal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleCreateGoal}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#111827]">Create Savings Plan</h3>
              <button
                type="button"
                onClick={() => setShowNewGoal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['Target', 'SafeBox', 'Spend & Save'] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setGoalType(t)}
                  className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    goalType === t ? 'bg-[#00B876] text-white' : 'bg-[#F4F5F7] text-gray-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="Goal title (e.g. New Laptop)"
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm focus:outline-none"
            />
            <input
              type="number"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder="Target amount (₦)"
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm tabular-nums focus:outline-none"
            />
            <input
              type="number"
              value={goalDeposit}
              onChange={(e) => setGoalDeposit(e.target.value)}
              placeholder="Initial deposit (₦)"
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm tabular-nums focus:outline-none"
            />
            {goalError && <p className="text-xs text-red-600">{goalError}</p>}
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer"
            >
              Create &amp; Save
            </button>
          </form>
        </div>
      )}

      {/* Top Up Goal Modal */}
      {topUpGoalId && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleTopUpGoal}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-bold text-[#111827]">Top Up Savings Goal</h3>
                {activeTopUpGoal && (
                  <p className="text-xs text-gray-500 mt-0.5">{activeTopUpGoal.name}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setTopUpGoalId(null);
                  setTopUpError('');
                }}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 tabular-nums">
              <span>Available (Wallet + OWealth): {formatNaira(combinedAvailable)}</span>
              <button
                type="button"
                onClick={() => {
                  setTopUpGoalId(null);
                  navigate({ type: 'add-money' });
                }}
                className="font-semibold text-[#00B876] hover:text-[#008C5A] cursor-pointer"
              >
                + Add Money
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[500, 1000, 5000, 10000].map((preset) => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => {
                    setTopUpAmount(String(preset));
                    setTopUpError('');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums cursor-pointer ${
                    Number(topUpAmount) === preset
                      ? 'bg-[#E7F8F1] text-[#008C5A] ring-1 ring-[#00B876]'
                      : 'bg-[#F4F5F7] text-[#111827]'
                  }`}
                >
                  ₦{preset.toLocaleString()}
                </button>
              ))}
            </div>

            <input
              type="number"
              min="1"
              step="0.01"
              value={topUpAmount}
              onChange={(e) => {
                setTopUpAmount(e.target.value);
                setTopUpError('');
              }}
              placeholder="Amount (₦)"
              className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-base font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00B876]"
              autoFocus
            />

            {topUpError && (
              <div className="rounded-xl bg-red-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-red-600">
                <span>{topUpError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setTopUpGoalId(null);
                    navigate({ type: 'add-money' });
                  }}
                  className="font-bold text-[#008C5A] underline shrink-0 cursor-pointer"
                >
                  Fund Wallet
                </button>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer"
            >
              Add Funds
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
