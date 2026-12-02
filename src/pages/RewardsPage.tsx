import React, { useState } from 'react';
import { CalendarCheck, Check, Copy, Gift, Sparkles, Ticket, Trophy } from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';

export const RewardsPage: React.FC = () => {
  const { state, navigate, claimVoucher, dailyCheckIn } = useBank();
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = state.lastCheckInDate === today;

  const handleCheckIn = () => {
    const res = dailyCheckIn();
    if (res.ok) {
      setCheckInMsg(`+${formatNaira(res.bonus)} added to your wallet!`);
    } else {
      setCheckInMsg('You already claimed today’s check-in bonus.');
    }
    setTimeout(() => setCheckInMsg(null), 3000);
  };

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText('OPAY-ABDUL-8071');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-4">
      <header className="pt-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-extrabold text-[#111827]">Rewards</h1>
          <p className="text-xs text-gray-500">Cashback, vouchers &amp; daily bonuses</p>
        </div>
        <div className="rounded-2xl bg-[#E7F8F1] px-3.5 py-2 text-right">
          <p className="text-[10px] font-medium text-[#008C5A]">Earned Today</p>
          <p className="text-sm font-display font-bold text-[#008C5A] tabular-nums">
            {formatNaira(state.earnedToday)}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Daily Check-in Card */}
          <div className="rounded-3xl bg-gradient-to-r from-[#00B876] to-[#059669] p-5 text-white shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                  <CalendarCheck className="w-4 h-4" />
                  <span>Daily Bonus Check-In · Streak {state.checkInStreak} days</span>
                </div>
                <h2 className="mt-1.5 text-lg font-display font-bold">
                  Get Instant ₦15.00 Every Day
                </h2>
                <p className="text-xs text-white/85 mt-0.5">
                  Credited straight into your OPay Available Balance.
                </p>
              </div>
              <button
                onClick={handleCheckIn}
                disabled={checkedInToday}
                className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 min-h-[40px] transition-colors cursor-pointer ${
                  checkedInToday
                    ? 'bg-white/25 text-white cursor-default'
                    : 'bg-white text-[#008C5A] hover:bg-gray-100'
                }`}
              >
                {checkedInToday ? 'Claimed' : 'Check In'}
              </button>
            </div>

            {checkInMsg && (
              <div className="mt-3 rounded-xl bg-white/20 px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>{checkInMsg}</span>
              </div>
            )}
          </div>

          {/* Available Vouchers */}
          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-display font-bold text-[#111827]">Your Cashback Vouchers</h2>
              <span className="text-xs text-gray-500">
                {state.vouchers.filter((v) => !v.used).length} available
              </span>
            </div>

            <div className="space-y-3">
              {state.vouchers.map((voucher) => (
                <div
                  key={voucher.id}
                  className="rounded-2xl border border-gray-100 bg-[#F9FAFB] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
                      <Ticket className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#111827] truncate">{voucher.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{voucher.subtitle}</p>
                    </div>
                  </div>

                  {voucher.used ? (
                    <span className="text-xs font-semibold text-gray-400 shrink-0 px-3">Used</span>
                  ) : voucher.claimed ? (
                    <button
                      onClick={() => {
                        if (voucher.category === 'airtime') {
                          navigate({ type: 'airtime-data', initialMode: 'airtime' });
                        } else if (voucher.category === 'betting') {
                          navigate({ type: 'bills', category: 'betting' });
                        } else {
                          navigate({ type: 'tab', tab: 'wealth' });
                        }
                      }}
                      className="px-4 py-2 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-bold shrink-0 min-h-[36px] cursor-pointer"
                    >
                      Use Now
                    </button>
                  ) : (
                    <button
                      onClick={() => claimVoucher(voucher.id)}
                      className="px-4 py-2 rounded-full bg-[#1D1B54] hover:bg-[#2a2774] text-white text-xs font-bold shrink-0 min-h-[36px] cursor-pointer"
                    >
                      Claim
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Hot Deals & Referral */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#F59E0B]" />
              <h2 className="text-sm font-display font-bold text-[#111827]">Black Friday Special</h2>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Earn 2% instant cashback on every MTN, Airtel, Glo, or 9mobile Airtime &amp; Data purchase,
              plus 10% off your Betting deposits.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => navigate({ type: 'airtime-data', initialMode: 'airtime' })}
                className="h-11 rounded-xl bg-[#E7F8F1] hover:bg-[#D5F3E6] text-[#008C5A] text-xs font-bold cursor-pointer"
              >
                Buy Airtime (+2%)
              </button>
              <button
                onClick={() => navigate({ type: 'bills', category: 'betting' })}
                className="h-11 rounded-xl bg-[#F4F5F7] hover:bg-gray-200 text-[#111827] text-xs font-bold cursor-pointer"
              >
                Betting Offer
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#00B876]" />
              <h2 className="text-sm font-display font-bold text-[#111827]">Invite &amp; Earn ₦5,600</h2>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Share your referral code with friends. Earn up to ₦5,600 bonus when they sign up and fund their wallet.
            </p>
            <div className="flex items-center justify-between rounded-xl bg-[#F4F5F7] px-3.5 py-2.5">
              <span className="font-mono-num text-xs font-bold text-[#111827]">OPAY-ABDUL-8071</span>
              <button
                onClick={handleCopyReferral}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00B876] cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <button
              onClick={() => navigate({ type: 'invitation' })}
              className="w-full h-11 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>View Invitation Tracker</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
