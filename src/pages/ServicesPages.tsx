import React, { useState } from 'react';
import {
  Baby,
  Check,
  ChevronLeft,
  Copy,
  CreditCard,
  Gift,
  HandCoins,
  Hash,
  Headphones,
  Landmark,
  Plus,
  QrCode,
  ShieldCheck,
  Smartphone,
  Trophy,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { BANKS, formatNaira } from '../data/banks';
import { PinModal } from '../components/PinModal';

const SubHeader: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => {
  const { goBack } = useBank();
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
      <button
        onClick={goBack}
        className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-[#111827] hover:bg-gray-100 rounded-full cursor-pointer"
        aria-label="Back"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <h1 className="text-base font-display font-bold text-[#111827] truncate">{title}</h1>
      <div className="min-w-[44px] flex justify-end">{right}</div>
    </header>
  );
};

/* 1. ADD MONEY */
export const AddMoneyPage: React.FC = () => {
  const { state, addMoney, navigate } = useBank();
  const [amount, setAmount] = useState('5000');
  const [method, setMethod] = useState('Bank Card (GTBank **** 4821)');
  const [copied, setCopied] = useState(false);

  const handleCopyAcct = () => {
    navigator.clipboard?.writeText(state.userProfile.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFund = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount) || 0;
    if (num < 100) return;
    const tx = addMoney(num, method);
    navigate({ type: 'transfer-success', transactionId: tx.id });
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="Add Money" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#008C5A]">
            <Landmark className="w-4 h-4" />
            <span>Bank Transfer to Your OPay Account</span>
          </div>
          <p className="text-xs text-gray-500">
            Transfer from any Nigerian bank app into your OPay account number below:
          </p>
          <div className="rounded-2xl bg-[#F4F5F7] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">OPay Account Number</p>
              <p className="text-xl font-display font-extrabold text-[#111827] tabular-nums mt-0.5">
                {state.userProfile.accountNumber}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">{state.userProfile.fullName}</p>
            </div>
            <button
              onClick={handleCopyAcct}
              className="px-4 py-2 rounded-full bg-[#00B876] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleFund} className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
          <h2 className="text-sm font-display font-bold text-[#111827]">Instant Card / Top-Up Deposit</h2>

          <div className="flex flex-wrap gap-2">
            {[1000, 2000, 5000, 10000, 25000].map((val) => (
              <button
                type="button"
                key={val}
                onClick={() => setAmount(String(val))}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold tabular-nums cursor-pointer ${
                  Number(amount) === val
                    ? 'bg-[#E7F8F1] text-[#008C5A] ring-1 ring-[#00B876]'
                    : 'bg-[#F4F5F7] text-[#111827]'
                }`}
              >
                +{formatNaira(val, false)}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Amount (₦)</label>
            <input
              type="number"
              min={100}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-lg font-display font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00B876]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Funding Source</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-xs font-semibold focus:outline-none"
            >
              {state.linkedAccounts.map((acc) => (
                <option key={acc.id} value={`${acc.bankName} (${acc.accountMask})`}>
                  {acc.bankName} · {acc.accountMask}
                </option>
              ))}
              <option value="Bank Card (GTBank **** 4821)">GTBank Card (**** 4821)</option>
              <option value="Instant Bank Deposit">Instant Bank Deposit</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer"
          >
            Fund Wallet {formatNaira(parseFloat(amount) || 0)}
          </button>
        </form>
      </main>
    </div>
  );
};

/* 2. AIRTIME & DATA */
export const AirtimeDataPage: React.FC<{ initialMode?: 'airtime' | 'data' }> = ({
  initialMode = 'airtime',
}) => {
  const { state, buyAirtimeOrData, navigate } = useBank();
  const [mode, setMode] = useState<'airtime' | 'data'>(initialMode);
  const [network, setNetwork] = useState('MTN');
  const [phone, setPhone] = useState('08071234157');
  const [amount, setAmount] = useState('500');
  const [selectedPlan, setSelectedPlan] = useState('1.5GB (30 Days)');
  const [useVoucher, setUseVoucher] = useState(true);
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const airtimeVoucher = state.vouchers.find((v) => v.id === 'v-99-airtime' && v.claimed && !v.used);

  const dataPlans = [
    { label: '500MB (7 Days)', price: 200 },
    { label: '1.5GB (30 Days)', price: 500 },
    { label: '3GB (30 Days)', price: 1000 },
    { label: '6GB (30 Days)', price: 2000 },
    { label: '12GB (30 Days)', price: 3500 },
    { label: '25GB (30 Days)', price: 6000 },
  ];

  const numericAmount = parseFloat(amount) || 0;
  const discount =
    mode === 'airtime' && useVoucher && airtimeVoucher && numericAmount >= airtimeVoucher.minSpend
      ? airtimeVoucher.amount
      : 0;
  const payable = Math.max(0, numericAmount - discount);

  const handleConfirm = () => {
    setShowPin(false);
    const res = buyAirtimeOrData({
      mode,
      network,
      phone,
      amount: numericAmount,
      planName: mode === 'data' ? selectedPlan : undefined,
      voucherId: discount > 0 ? airtimeVoucher?.id : undefined,
    });
    if (res.ok && res.transaction) {
      navigate({ type: 'transfer-success', transactionId: res.transaction.id });
    } else {
      setError(res.error || 'Transaction failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title={mode === 'airtime' ? 'Airtime' : 'Mobile Data'} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-2xl p-1 grid grid-cols-2 shadow-2xs">
          <button
            onClick={() => setMode('airtime')}
            className={`py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'airtime' ? 'bg-[#00B876] text-white' : 'text-gray-600'
            }`}
          >
            Airtime
          </button>
          <button
            onClick={() => {
              setMode('data');
              setAmount('500');
            }}
            className={`py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'data' ? 'bg-[#00B876] text-white' : 'text-gray-600'
            }`}
          >
            Mobile Data
          </button>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">Select Network</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: 'MTN', bg: '#FACC15', text: '#111827' },
                { name: 'Airtel', bg: '#EF4444', text: '#FFFFFF' },
                { name: 'Glo', bg: '#16A34A', text: '#FFFFFF' },
                { name: '9mobile', bg: '#065F46', text: '#FFFFFF' },
              ].map((net) => (
                <button
                  key={net.name}
                  onClick={() => setNetwork(net.name)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    network === net.name ? 'ring-2 ring-[#00B876] scale-[1.02]' : 'opacity-75'
                  }`}
                  style={{ backgroundColor: net.bg, color: net.text }}
                >
                  {net.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
              className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00B876]"
            />
          </div>

          {mode === 'airtime' ? (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">Select Amount</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[100, 200, 500, 1000, 2000, 5000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmount(String(amt))}
                    className={`py-3 rounded-xl text-xs font-bold tabular-nums cursor-pointer ${
                      Number(amount) === amt
                        ? 'bg-[#E7F8F1] text-[#008C5A] ring-1 ring-[#00B876]'
                        : 'bg-[#F4F5F7] text-[#111827]'
                    }`}
                  >
                    ₦{amt.toLocaleString()}
                  </button>
                ))}
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Or enter custom amount"
                className="w-full h-11 rounded-xl bg-[#F4F5F7] px-4 text-sm font-bold tabular-nums focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">Choose Data Bundle</p>
              <div className="grid grid-cols-2 gap-2.5">
                {dataPlans.map((plan) => (
                  <button
                    key={plan.label}
                    onClick={() => {
                      setSelectedPlan(plan.label);
                      setAmount(String(plan.price));
                    }}
                    className={`p-3 rounded-2xl text-left border transition-colors cursor-pointer ${
                      selectedPlan === plan.label
                        ? 'border-[#00B876] bg-[#E7F8F1]'
                        : 'border-gray-100 bg-[#F9FAFB]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#111827]">{plan.label}</p>
                    <p className="text-sm font-display font-extrabold text-[#008C5A] tabular-nums mt-1">
                      {formatNaira(plan.price, false)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'airtime' && airtimeVoucher && (
            <label className="flex items-center justify-between rounded-2xl bg-[#EFF6FF] p-3.5 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-[#1D4ED8]">₦99 Airtime Voucher Available</p>
                <p className="text-[11px] text-gray-600">Applies on recharge ≥ ₦200</p>
              </div>
              <input
                type="checkbox"
                checked={useVoucher}
                onChange={(e) => setUseVoucher(e.target.checked)}
                className="w-4 h-4 accent-[#00B876]"
              />
            </label>
          )}

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            disabled={phone.length < 10 || numericAmount < 50}
            onClick={() => {
              setError('');
              setShowPin(true);
            }}
            className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            Pay {formatNaira(payable)} (+2% Cashback)
          </button>
        </div>
      </main>

      <PinModal
        open={showPin}
        amount={payable}
        onClose={() => setShowPin(false)}
        onSuccess={handleConfirm}
      />
    </div>
  );
};

/* 3. BILLS (BETTING / TV / ELECTRICITY / MORE) */
export const BillsPage: React.FC<{ initialCategory?: 'betting' | 'tv' | 'electricity' | 'more' }> = ({
  initialCategory = 'betting',
}) => {
  const { state, payBill, navigate } = useBank();
  const [cat, setCat] = useState<'betting' | 'tv' | 'electricity'>(
    initialCategory === 'more' ? 'electricity' : initialCategory
  );
  const [provider, setProvider] = useState('');
  const [refId, setRefId] = useState('45120987123');
  const [amount, setAmount] = useState('1500');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const providersMap = {
    betting: ['SportyBet', 'Bet9ja', '1xBet', 'BetKing'],
    tv: ['DStv Compact', 'GOtv Max', 'Startimes Nova', 'Showmax'],
    electricity: ['IKEDC Prepaid', 'EKEDC Prepaid', 'AEDC Prepaid', 'IBEDC'],
  };

  const activeProvider = provider && providersMap[cat].includes(provider) ? provider : providersMap[cat][0];
  const bettingVoucher = state.vouchers.find((v) => v.id === 'v-30-betting' && v.claimed && !v.used);
  const numAmount = parseFloat(amount) || 0;
  const discount =
    cat === 'betting' && bettingVoucher && numAmount >= bettingVoucher.minSpend
      ? bettingVoucher.amount
      : 0;
  const payable = Math.max(0, numAmount - discount);

  const handlePay = () => {
    setShowPin(false);
    const res = payBill({
      category: cat === 'betting' ? 'Betting' : cat === 'tv' ? 'TV' : 'Electricity',
      provider: activeProvider,
      customerRef: refId,
      amount: numAmount,
      voucherId: discount > 0 ? bettingVoucher?.id : undefined,
    });
    if (res.ok && res.transaction) {
      navigate({ type: 'transfer-success', transactionId: res.transaction.id });
    } else {
      setError(res.error || 'Payment failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="Bills & Utilities" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'betting' as const, label: 'Betting', icon: Trophy },
            { id: 'tv' as const, label: 'Cable TV', icon: Tv },
            { id: 'electricity' as const, label: 'Electricity', icon: Zap },
          ].map((item) => {
            const Icon = item.icon;
            const active = cat === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCat(item.id)}
                className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 text-xs font-bold cursor-pointer ${
                  active ? 'bg-[#00B876] text-white' : 'bg-white text-gray-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2">Service Provider</label>
            <div className="grid grid-cols-2 gap-2">
              {providersMap[cat].map((p) => (
                <button
                  key={p}
                  onClick={() => setProvider(p)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                    activeProvider === p
                      ? 'bg-[#E7F8F1] text-[#008C5A] ring-1 ring-[#00B876]'
                      : 'bg-[#F4F5F7] text-[#111827]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              {cat === 'betting' ? 'User ID' : cat === 'tv' ? 'Smartcard / IUC No.' : 'Meter Number'}
            </label>
            <input
              type="text"
              value={refId}
              onChange={(e) => setRefId(e.target.value)}
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm font-semibold tabular-nums focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Amount (₦)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-base font-bold tabular-nums focus:outline-none"
            />
          </div>

          {discount > 0 && (
            <div className="rounded-xl bg-[#E7F8F1] px-3.5 py-2 text-xs font-semibold text-[#008C5A]">
              10% Betting Voucher applied (-₦{discount})
            </div>
          )}

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            disabled={!refId.trim() || numAmount < 100}
            onClick={() => {
              setError('');
              setShowPin(true);
            }}
            className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            Pay {formatNaira(payable)}
          </button>
        </div>
      </main>

      <PinModal
        open={showPin}
        amount={payable}
        onClose={() => setShowPin(false)}
        onSuccess={handlePay}
      />
    </div>
  );
};

/* 4. PAY ME / QR */
export const PayMeQRPage: React.FC<{ initialMode?: 'receive' | 'scan' }> = ({
  initialMode = 'receive',
}) => {
  const { state, navigate } = useBank();
  const [mode, setMode] = useState<'receive' | 'scan'>(initialMode);
  const [scanInput, setScanInput] = useState('9042769211');

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title={mode === 'receive' ? 'Pay ME QR' : 'Scan QR'} />
      <main className="max-w-md mx-auto px-4 py-6 space-y-4">
        <div className="bg-white rounded-2xl p-1 grid grid-cols-2 shadow-2xs">
          <button
            onClick={() => setMode('receive')}
            className={`py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'receive' ? 'bg-[#00B876] text-white' : 'text-gray-600'
            }`}
          >
            Receive Money
          </button>
          <button
            onClick={() => setMode('scan')}
            className={`py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'scan' ? 'bg-[#00B876] text-white' : 'text-gray-600'
            }`}
          >
            Scan to Pay
          </button>
        </div>

        {mode === 'receive' ? (
          <div className="bg-white rounded-3xl p-6 text-center shadow-2xs space-y-4">
            <p className="text-sm font-display font-bold text-[#111827]">{state.userProfile.fullName}</p>
            <p className="text-xs text-gray-500 tabular-nums">OPay · {state.userProfile.accountNumber}</p>

            {/* Deterministic crisp SVG QR graphic */}
            <div className="mx-auto w-48 h-48 rounded-2xl border-4 border-[#00B876] p-3 bg-white flex items-center justify-center">
              <QrCode className="w-36 h-36 text-[#1D1B54]" />
            </div>
            <p className="text-xs text-gray-500">
              Show this QR code to any OPay user to receive instant zero-fee payments.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 space-y-4 shadow-2xs text-center">
            <div className="mx-auto w-52 h-52 rounded-3xl bg-[#111827] flex flex-col items-center justify-center text-white relative overflow-hidden">
              <div className="w-36 h-36 border-2 border-[#00B876] rounded-2xl flex items-center justify-center">
                <QrCode className="w-16 h-16 text-[#00B876]" />
              </div>
              <p className="text-[11px] text-white/80 mt-2">Point camera or enter OPay QR ID</p>
            </div>

            <input
              type="tel"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Enter 10-digit OPay ID"
              className="w-full h-11 rounded-xl bg-[#F4F5F7] px-4 text-sm font-semibold tabular-nums text-center focus:outline-none"
            />

            <button
              onClick={() =>
                navigate({
                  type: 'to-opay',
                  prefill: {
                    accountNumber: scanInput || '9042769211',
                    accountName: 'ABDULSALAM ADEDAYO TIAMIYU',
                  },
                })
              }
              className="w-full h-12 rounded-full bg-[#00B876] text-white font-bold text-sm cursor-pointer"
            >
              Proceed to Pay
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

/* 5. LOAN CENTER / EM LOAN */
export const LoanPage: React.FC = () => {
  const { state, applyForLoan, repayLoan } = useBank();
  const [amount, setAmount] = useState('15000');
  const [msg, setMsg] = useState('');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyForLoan(parseFloat(amount) || 0);
    setMsg(res.ok ? 'Loan credited straight to your Wallet!' : res.error || 'Unable to process');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="My Loan · EM loan" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="rounded-3xl bg-gradient-to-r from-[#1D1B54] to-[#008C5A] p-5 text-white space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/85">
            <HandCoins className="w-4 h-4" />
            <span>EaseMoni Instant Credit</span>
          </div>
          <p className="text-2xl font-display font-extrabold">Up to ₦100,000.00</p>
          <p className="text-xs text-white/85">5% flat 30-day fee · Instant disbursement to OPay Wallet</p>
        </div>

        <form onSubmit={handleApply} className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
          <h2 className="text-sm font-display font-bold text-[#111827]">Request Instant Loan</h2>
          <div className="flex flex-wrap gap-2">
            {[5000, 15000, 30000, 50000].map((v) => (
              <button
                type="button"
                key={v}
                onClick={() => setAmount(String(v))}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold tabular-nums cursor-pointer ${
                  Number(amount) === v ? 'bg-[#E7F8F1] text-[#008C5A]' : 'bg-[#F4F5F7] text-[#111827]'
                }`}
              >
                {formatNaira(v, false)}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-base font-bold tabular-nums focus:outline-none"
          />
          {msg && <p className="text-xs font-semibold text-[#008C5A]">{msg}</p>}
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer"
          >
            Borrow {formatNaira(parseFloat(amount) || 0)} Now
          </button>
        </form>

        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-display font-bold text-[#111827]">Loan History</h2>
          {state.loans.map((loan) => (
            <div key={loan.id} className="rounded-2xl bg-[#F9FAFB] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#111827]">{loan.productName}</p>
                <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                  Principal {formatNaira(loan.principal)} · Due {formatNaira(loan.remainingDue)}
                </p>
              </div>
              {loan.status === 'Active' ? (
                <button
                  onClick={() => {
                    const r = repayLoan(loan.id);
                    setMsg(r.ok ? 'Loan repaid successfully!' : r.error || 'Failed');
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#1D1B54] text-white text-xs font-bold cursor-pointer"
                >
                  Repay
                </button>
              ) : (
                <span className="text-xs font-semibold text-[#008C5A]">Repaid</span>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

/* 6. ACCOUNT LIMITS */
export const AccountLimitsPage: React.FC = () => {
  const { state, upgradeTier } = useBank();

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="Account Limits" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Current KYC Level</span>
            <span className="rounded-md bg-[#E7F8F1] px-2.5 py-1 text-xs font-bold text-[#008C5A]">
              {state.userProfile.tier}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Daily Transfer Limit</span>
            <span className="font-bold text-[#111827] tabular-nums">
              {formatNaira(state.userProfile.dailyLimit)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Maximum Account Balance</span>
            <span className="font-bold text-[#111827] tabular-nums">
              {state.userProfile.tier === 'Tier 3' ? 'Unlimited' : formatNaira(state.userProfile.maxBalance)}
            </span>
          </div>
          {state.userProfile.tier !== 'Tier 3' && (
            <button
              onClick={upgradeTier}
              className="mt-2 w-full h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-bold text-sm cursor-pointer"
            >
              Upgrade to Tier 3 (₦5,000,000 Daily)
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

/* 7. SECURITY CENTER */
export const SecurityCenterPage: React.FC = () => {
  const { state, updateSecurityPin, toggleBiometrics } = useBank();
  const [newPin, setNewPin] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4) return;
    updateSecurityPin(newPin);
    setNewPin('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="Security Center" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-3xl p-5 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#00B876]" />
            <div>
              <p className="text-sm font-bold text-[#111827]">Biometric Payment Unlock</p>
              <p className="text-xs text-gray-500">Allow quick biometric verification on PIN screen</p>
            </div>
          </div>
          <button
            onClick={toggleBiometrics}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              state.biometricsEnabled ? 'bg-[#00B876]' : 'bg-gray-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                state.biometricsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <form onSubmit={handleSavePin} className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-display font-bold text-[#111827]">Change 4-Digit Payment PIN</h2>
          <p className="text-xs text-gray-500">Current PIN: •••• (Protected)</p>
          <input
            type="password"
            maxLength={4}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="Enter new 4-digit PIN"
            className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-sm font-bold tracking-widest focus:outline-none"
          />
          {saved && <p className="text-xs font-semibold text-[#008C5A]">Payment PIN updated!</p>}
          <button
            type="submit"
            disabled={newPin.length !== 4}
            className="w-full h-12 rounded-full bg-[#00B876] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            Update PIN
          </button>
        </form>
      </main>
    </div>
  );
};

/* 8. BANK CARD / ACCOUNT */
export const BankCardsAccountsPage: React.FC = () => {
  const { state, addLinkedAccount } = useBank();
  const [bankName, setBankName] = useState(BANKS[1].name);
  const [maskInput, setMaskInput] = useState('');
  const [type, setType] = useState<'Bank Card' | 'Bank Account'>('Bank Card');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maskInput.trim()) return;
    addLinkedAccount(bankName, maskInput.trim(), type);
    setMaskInput('');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="Bank Card / Account" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-display font-bold text-[#111827]">Linked Cards &amp; Accounts</h2>
          {state.linkedAccounts.map((item) => (
            <div key={item.id} className="rounded-2xl bg-[#F9FAFB] p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111827]">{item.bankName}</p>
                  <p className="text-xs text-gray-500 tabular-nums">
                    {item.type} · {item.accountMask}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#008C5A]">Verified</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-display font-bold text-[#111827] flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[#00B876]" />
            <span>Add a Bank Card / Account</span>
          </h2>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'Bank Card' | 'Bank Account')}
            className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-xs font-semibold"
          >
            <option value="Bank Card">Bank Card</option>
            <option value="Bank Account">Bank Account</option>
          </select>
          <select
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-xs font-semibold"
          >
            {[...BANKS, ...state.customBanks].map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={maskInput}
            onChange={(e) => setMaskInput(e.target.value)}
            placeholder="Last 4 card digits or 10-digit account no."
            className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#00B876] text-white font-bold text-sm cursor-pointer"
          >
            Link Account
          </button>
        </form>
      </main>
    </div>
  );
};

/* 9. OPAY SMART ASSISTANT */
export const SmartAssistantPage: React.FC<{ initialTopic?: string }> = ({ initialTopic }) => {
  const [topic, setTopic] = useState(initialTopic || 'Successful but not credited');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const guidance: Record<string, string> = {
    'Successful but not credited':
      'Interbank transfers typically settle within 5 minutes. If debited and not received after 15 minutes, submit the Session ID below for instant NIBSS TSQ reversal check.',
    'Erroneous Transfer':
      'If you sent money to the wrong account, file an immediate recall request with the Transaction No. Our dispute desk coordinates with the receiving bank within 24 hours.',
    'Internet Fraud':
      'Freeze your OPay cards immediately from the Cards tab, change your Payment PIN in Security Center, and report the incident reference below.',
    'Account Theft':
      'Enable Biometrics, lock all active virtual/physical cards, and escalate directly to OPay 24/7 Fraud Response below.',
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="OPay Smart Assistant" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2.5">
            <Headphones className="w-5 h-5 text-[#00B876]" />
            <h2 className="text-sm font-display font-bold text-[#111827]">Select Dispute / Help Topic</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.keys(guidance).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTopic(t);
                  setSubmitted(false);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  topic === t ? 'bg-[#00B876] text-white' : 'bg-[#F4F5F7] text-gray-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-[#E7F8F1] p-4 text-xs text-[#065F46] leading-relaxed">
            {guidance[topic]}
          </div>

          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Describe issue or paste Transaction No. / Session ID..."
            className="w-full rounded-xl bg-[#F4F5F7] p-3.5 text-xs focus:outline-none"
          />

          {submitted && (
            <p className="text-xs font-semibold text-[#008C5A]">
              Support ticket #OP-2026-8841 created. Our team will update you within 10 minutes.
            </p>
          )}

          <button
            onClick={() => {
              setSubmitted(true);
              setNote('');
            }}
            className="w-full h-12 rounded-full bg-[#00B876] text-white font-bold text-sm cursor-pointer"
          >
            Submit Resolution Request
          </button>
        </div>
      </main>
    </div>
  );
};

/* 10. OJUNIOR, USSD & INVITATION */
export const OJuniorPage: React.FC = () => (
  <div className="min-h-screen bg-[#F4F5F7]">
    <SubHeader title="OJunior" />
    <main className="max-w-xl mx-auto px-4 py-4">
      <div className="bg-white rounded-3xl p-6 text-center space-y-3 shadow-2xs">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#E7F8F1] text-[#00B876] flex items-center justify-center">
          <Baby className="w-7 h-7" />
        </div>
        <h2 className="text-base font-display font-bold text-[#111827]">OJunior Family Wallet</h2>
        <p className="text-xs text-gray-600 leading-relaxed">
          Create a supervised pocket-money account for teens and kids with automated weekly allowances and parental spending caps.
        </p>
      </div>
    </main>
  </div>
);

export const USSDPage: React.FC = () => {
  const [copied, setCopied] = useState<string | null>(null);
  const codes = [
    { label: 'Quick Menu', code: '*955#' },
    { label: 'Transfer to OPay', code: '*955*1*Amount*Phone#' },
    { label: 'Transfer to Bank', code: '*955*2*Amount*Account#' },
    { label: 'Buy Airtime (Self)', code: '*955*3*Amount#' },
    { label: 'Check Balance', code: '*955*0#' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="OPay USSD (*955#)" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-3">
        {codes.map((item) => (
          <div
            key={item.code}
            className="bg-white rounded-2xl p-4 flex items-center justify-between shadow-2xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center">
                <Hash className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111827]">{item.label}</p>
                <p className="text-xs font-mono-num text-[#008C5A] mt-0.5">{item.code}</p>
              </div>
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(item.code);
                setCopied(item.code);
                setTimeout(() => setCopied(null), 1800);
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#F4F5F7] text-xs font-semibold text-[#111827] cursor-pointer"
            >
              {copied === item.code ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}
      </main>
    </div>
  );
};

export const InvitationPage: React.FC = () => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <SubHeader title="Invitation" />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="rounded-3xl bg-gradient-to-br from-[#00B876] to-[#047857] p-6 text-white text-center space-y-2">
          <Gift className="w-10 h-10 mx-auto" />
          <h2 className="text-xl font-display font-extrabold">Earn up to ₦5,600 Bonus</h2>
          <p className="text-xs text-white/90">
            Invite friends to OPay. You earn ₦800 per active friend who verifies and funds their wallet!
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-3 text-center">
          <p className="text-xs text-gray-500">Your Referral Code</p>
          <p className="text-xl font-mono-num font-bold text-[#1D1B54]">OPAY-ABDUL-8071</p>
          <button
            onClick={() => {
              navigator.clipboard?.writeText('OPAY-ABDUL-8071');
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="w-full h-12 rounded-full bg-[#00B876] text-white font-bold text-sm cursor-pointer"
          >
            {copied ? 'Referral Code Copied!' : 'Copy Referral Code'}
          </button>
        </div>
      </main>
    </div>
  );
};
