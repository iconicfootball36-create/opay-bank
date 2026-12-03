import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Delete,
  Loader2,
  MonitorCheck,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { BANKS, formatNaira, getAmountMagnitudeLabel } from '../data/banks';
import { Bank } from '../types/bank';
import { BankAvatar } from '../components/OPayLogo';
import { PinModal } from '../components/PinModal';

interface TransferBankPageProps {
  mode: 'bank' | 'opay';
  prefill?: { accountNumber: string; bankId: string; accountName: string };
}

const CATEGORIES = [
  { id: 'Food & Dining', label: 'Food & Dining', icon: Utensils },
  { id: 'Groceries', label: 'Groceries', icon: ShoppingBag },
  { id: 'Bills & Utilities', label: 'Bills & Utilities', icon: Receipt },
  { id: 'Family & Friends', label: 'Family & Friends', icon: Users },
];

export const TransferBankPage: React.FC<TransferBankPageProps> = ({ mode, prefill }) => {
  const { state, navigate, goBack, resolveAccountName, executeTransfer, addCustomBank } = useBank();

  const [step, setStep] = useState<'recipient' | 'amount'>(prefill ? 'amount' : 'recipient');
  const [accountNumber, setAccountNumber] = useState(prefill?.accountNumber || '');
  const [selectedBankId, setSelectedBankId] = useState(
    prefill?.bankId || (mode === 'opay' ? 'opay' : '')
  );
  const [resolvedName, setResolvedName] = useState(prefill?.accountName || '');
  const [resolvingName, setResolvingName] = useState(false);
  const [resolveError, setResolveError] = useState('');
  const [resolveSource, setResolveSource] = useState<'monnify' | 'local' | null>(
    prefill ? 'local' : null
  );
  const [manualNameEdited, setManualNameEdited] = useState(false);
  const [manualOverride, setManualOverride] = useState(false);
  const [monnifyBanks, setMonnifyBanks] = useState<{ name: string; code: string }[]>([]);

  // Select Bank overlay & Add Bank modal
  const [showSelectBank, setShowSelectBank] = useState(false);
  const [bankQuery, setBankQuery] = useState('');
  const [showAddBankModal, setShowAddBankModal] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newBankCode, setNewBankCode] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [addBankError, setAddBankError] = useState('');

  // Success Rate Monitor modal
  const [showMonitor, setShowMonitor] = useState(false);

  // Recents / Connections tab
  const [recipientTab, setRecipientTab] = useState<'recents' | 'connections'>('recents');
  const [recipientSearch, setRecipientSearch] = useState('');
  const [showRecipientSearch, setShowRecipientSearch] = useState(false);
  const [showAllRecents, setShowAllRecents] = useState(false);

  // Step 2: Amount & Sheets
  const [rawAmount, setRawAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [showReminderSheet, setShowReminderSheet] = useState(false);
  const [showPaySheet, setShowPaySheet] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [paymentSource, setPaymentSource] = useState<'combined' | 'wallet' | 'owealth'>('combined');
  const [transferError, setTransferError] = useState('');

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const bankDirectory = useMemo<Bank[]>(() => {
    const merged = BANKS.map((b) => ({ ...b }));
    monnifyBanks.forEach((mb) => {
      const existing = merged.find(
        (b) =>
          b.code === mb.code ||
          b.name.toLowerCase() === mb.name.toLowerCase()
      );
      if (existing) {
        existing.code = mb.code;
      } else {
        merged.push({
          id: `monnify-${mb.code}`,
          name: mb.name,
          shortName: mb.name.slice(0, 6),
          code: mb.code,
          color: '#E7F8F1',
          textColor: '#008C5A',
          successRate: 98.5,
          category:
            mb.name.toLowerCase().includes('microfinance') || mb.name.toLowerCase().includes('mfb')
              ? 'mfb'
              : 'commercial',
        });
      }
    });
    state.customBanks.forEach((cb) => {
      if (!merged.some((b) => b.id === cb.id || b.name.toLowerCase() === cb.name.toLowerCase())) {
        merged.push({ ...cb, isCustom: true });
      }
    });
    return merged;
  }, [monnifyBanks, state.customBanks]);

  const selectedBank = bankDirectory.find((b) => b.id === selectedBankId);
  const isMoniepointSelected =
    selectedBankId === 'moniepoint' || Boolean(selectedBank && /moniepoint/i.test(selectedBank.name));
  const isCustomBankSelected = Boolean(selectedBank?.isCustom);
  const allowManualName = isMoniepointSelected || isCustomBankSelected || manualOverride;
  const totalAvailable = state.walletBalance + state.owealthBalance;

  // Sync live Monnify bank list when configured on backend
  useEffect(() => {
    let active = true;
    fetch('/api/monnify/banks')
      .then((r) => r.json())
      .then((data: { ok?: boolean; banks?: { name: string; code: string }[] }) => {
        if (!active || !data.ok || !Array.isArray(data.banks) || data.banks.length === 0) return;
        setMonnifyBanks(data.banks);
      })
      .catch(() => {
        // Offline or server unavailable; keep static + custom banks list
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-resolve account name via Monnify API when 10 digits & bank selected
  useEffect(() => {
    if (accountNumber.length !== 10 || !selectedBankId) {
      if (!prefill && !(allowManualName && manualNameEdited)) {
        setResolvedName('');
        setResolveError('');
        setResolveSource(null);
      }
      setResolvingName(false);
      return;
    }

    if (allowManualName && manualNameEdited) {
      setResolvingName(false);
      setResolveError('');
      return;
    }

    const bank = bankDirectory.find((b) => b.id === selectedBankId);
    if (bank?.isCustom && !/^\d{3,6}$/.test(bank.code || '')) {
      setResolvingName(false);
      setResolveError('');
      return;
    }

    const bankCode = bank?.code || (selectedBankId === 'opay' ? '999992' : '058');
    const bankName = bank?.name || 'OPay';

    const controller = new AbortController();
    setResolvingName(true);
    setResolveError('');

    const params = new URLSearchParams({
      accountNumber,
      bankCode,
      bankName,
    });

    fetch(`/api/monnify/resolve-account?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then(
        (data: {
          ok?: boolean;
          configured?: boolean;
          accountName?: string;
          error?: string;
        }) => {
          if (controller.signal.aborted) return;
          if (data.ok && data.accountName) {
            setResolvedName(data.accountName);
            setResolveSource('monnify');
            setResolveError('');
          } else if (data.configured) {
            setResolvedName('');
            setResolveSource('monnify');
            setResolveError(
              allowManualName ? '' : data.error || 'Could not verify account number.'
            );
          } else {
            setResolvedName(resolveAccountName(accountNumber, selectedBankId));
            setResolveSource('local');
            setResolveError('');
          }
        }
      )
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setResolvedName(resolveAccountName(accountNumber, selectedBankId));
        setResolveSource('local');
        setResolveError('');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setResolvingName(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [accountNumber, selectedBankId, bankDirectory, allowManualName, manualNameEdited]);

  const numericAmount = parseFloat(rawAmount) || 0;
  const magnitude = getAmountMagnitudeLabel(numericAmount);
  const isAmountValid = numericAmount >= 100 && numericAmount <= 5000000;

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    return bankDirectory
      .filter((b) => !q || b.name.toLowerCase().includes(q) || b.shortName.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [bankQuery, bankDirectory]);

  const groupedBanks = useMemo(() => {
    const map: Record<string, typeof BANKS> = {};
    filteredBanks.forEach((b) => {
      const firstChar = b.name.trim()[0]?.toUpperCase() || '#';
      const letter = /^[A-Z]$/.test(firstChar) ? firstChar : '#';
      if (!map[letter]) map[letter] = [];
      map[letter].push(b);
    });
    return map;
  }, [filteredBanks]);

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

  const filteredBeneficiaries = useMemo(() => {
    let list = state.beneficiaries;
    if (mode === 'opay') {
      list = list.filter((b) => b.bankId === 'opay');
    }
    if (recipientTab === 'connections') {
      list = list.filter((b) => b.isConnection);
    }
    if (recipientSearch.trim()) {
      const q = recipientSearch.toLowerCase();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.accountNumber.includes(q) ||
          b.bankName.toLowerCase().includes(q)
      );
    }
    return showAllRecents ? list : list.slice(0, 3);
  }, [state.beneficiaries, mode, recipientTab, recipientSearch, showAllRecents]);

  const handleKeypadPress = (key: string) => {
    if (key === 'back') {
      setRawAmount((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '.') {
      if (rawAmount.includes('.')) return;
      setRawAmount((prev) => (prev === '' ? '0.' : prev + '.'));
      return;
    }
    setRawAmount((prev) => {
      if (prev === '0') return key;
      const parts = prev.split('.');
      if (parts[1] && parts[1].length >= 2) return prev;
      if (prev.length >= 10) return prev;
      return prev + key;
    });
  };

  const handlePickBeneficiary = (b: typeof state.beneficiaries[0]) => {
    setAccountNumber(b.accountNumber);
    setSelectedBankId(b.bankId);
    setResolvedName(b.name);
    setManualNameEdited(false);
    setManualOverride(false);
    setStep('amount');
  };

  const handleSelectBankChoice = (bankId: string) => {
    if (bankId !== selectedBankId) {
      setManualNameEdited(false);
      setManualOverride(false);
      setResolvedName('');
      setResolveError('');
      setResolveSource(null);
    }
    setSelectedBankId(bankId);
    setShowSelectBank(false);
  };

  const openAddBankModal = (prefillBankName = '') => {
    setNewBankName(prefillBankName.trim());
    setNewBankCode('');
    setNewUserName('');
    setAddBankError('');
    setShowAddBankModal(true);
  };

  const handleSaveCustomBank = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBank = newBankName.trim();
    if (cleanBank.length < 2) {
      setAddBankError('Please enter a valid bank name.');
      return;
    }
    const added = addCustomBank({
      name: cleanBank,
      code: newBankCode.trim() || undefined,
    });
    setSelectedBankId(added.id);
    setManualOverride(true);
    const cleanUser = newUserName.trim().toUpperCase();
    if (cleanUser) {
      setResolvedName(cleanUser);
      setManualNameEdited(true);
      setResolveSource('local');
    } else {
      setResolvedName('');
      setManualNameEdited(false);
      setResolveSource(null);
    }
    setResolveError('');
    setShowAddBankModal(false);
    setShowSelectBank(false);
    setBankQuery('');
  };

  const handleContinueFromReminder = () => {
    setShowReminderSheet(false);
    setShowPaySheet(true);
    setTransferError('');
  };

  const handleCompletePin = () => {
    setShowPinModal(false);
    const res = executeTransfer({
      accountNumber,
      bankId: selectedBankId || 'opay',
      bankName: selectedBank?.name,
      recipientName: resolvedName.trim().toUpperCase() || 'RECIPIENT',
      amount: numericAmount,
      remark,
      category: selectedCategory || 'Transfer',
      source: paymentSource,
    });
    if (res.ok && res.transaction) {
      setShowPaySheet(false);
      navigate({ type: 'transfer-success', transactionId: res.transaction.id });
    } else {
      setTransferError(res.error || 'Transfer failed');
    }
  };

  const hasEnoughForSource =
    paymentSource === 'wallet'
      ? state.walletBalance >= numericAmount
      : paymentSource === 'owealth'
      ? state.owealthBalance >= numericAmount
      : totalAvailable >= numericAmount;

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => {
            if (step === 'amount' && !prefill) {
              setStep('recipient');
            } else {
              goBack();
            }
          }}
          className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-[#111827] hover:bg-gray-100 rounded-full cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-base font-display font-bold text-[#111827] truncate">
          {mode === 'opay' ? 'Transfer to OPay Account' : 'Transfer to Bank Account'}
        </h1>
        <button
          onClick={() => navigate({ type: 'transactions', filterType: 'transfer' })}
          className="text-sm font-semibold text-[#00B876] hover:text-[#008C5A] min-h-[44px] px-2 cursor-pointer"
        >
          History
        </button>
      </header>

      {step === 'recipient' ? (
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-4">
          {/* Promo Banner */}
          <button
            onClick={() => navigate({ type: 'bills', category: 'betting' })}
            className="w-full text-left rounded-2xl bg-gradient-to-r from-[#15803D] via-[#22C55E] to-[#4ADE80] px-4 py-3.5 text-white flex items-center justify-between gap-3 shadow-xs cursor-pointer"
          >
            <div>
              <p className="text-sm font-display font-extrabold">Enjoy 10% Off your Betting Voucher!</p>
              <p className="text-xs text-white/90 mt-0.5">Deposit ₦300 &amp; get ₦30 Off.</p>
              <span className="mt-2 inline-block rounded-full bg-[#111827] text-white text-[11px] font-bold px-3.5 py-1">
                Get it Now!
              </span>
            </div>
            <div className="bg-[#FEF08A] text-[#111827] rounded-xl px-3 py-2 text-center shrink-0">
              <span className="block text-[9px] font-bold uppercase tracking-wider">Up to</span>
              <span className="text-lg font-display font-extrabold text-[#16A34A]">₦30</span>
            </div>
          </button>

          {/* Recipient Account Card */}
          <div className="bg-white rounded-3xl p-5 shadow-2xs space-y-4">
            <h2 className="text-sm font-display font-bold text-[#111827]">Recipient Account</h2>

            <div className="space-y-3">
              <div>
                <input
                  type="tel"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder={
                    mode === 'opay'
                      ? 'Enter 10 digits OPay Phone / Account'
                      : 'Enter 10 digits Account Number'
                  }
                  className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-sm font-medium text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00B876] tabular-nums"
                />
              </div>

              {mode === 'bank' && (
                <div className="space-y-1.5">
                  <button
                    onClick={() => setShowSelectBank(true)}
                    className="w-full h-12 rounded-xl bg-[#F4F5F7] hover:bg-gray-200/70 px-4 flex items-center justify-between text-sm transition-colors cursor-pointer"
                  >
                    {selectedBank ? (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <BankAvatar bankId={selectedBank.id} bankName={selectedBank.name} size="sm" />
                        <span className="font-semibold text-[#111827] truncate">{selectedBank.name}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">Select Bank</span>
                    )}
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  </button>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => openAddBankModal()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00B876] hover:text-[#008C5A] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Bank missing? Add bank &amp; name</span>
                    </button>
                  </div>
                </div>
              )}

              {allowManualName && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-recipient-name"
                    className="block text-xs font-semibold text-gray-600"
                  >
                    {isMoniepointSelected
                      ? 'Recipient Name (Moniepoint)'
                      : 'Recipient Name'}
                  </label>
                  <input
                    id="manual-recipient-name"
                    type="text"
                    value={resolvedName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setResolvedName(val);
                      setManualNameEdited(val.trim().length > 0);
                      setResolveSource(val.trim().length > 0 ? 'local' : null);
                      setResolveError('');
                    }}
                    placeholder="Enter recipient full name"
                    className="w-full h-12 rounded-xl bg-[#F4F5F7] px-4 text-sm font-medium uppercase text-[#111827] placeholder:normal-case placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00B876]"
                  />
                  {!resolvingName && !resolvedName.trim() && (
                    <p className="text-[11px] text-gray-500">
                      Add the account holder&apos;s name to continue.
                    </p>
                  )}
                </div>
              )}

              {resolvingName && !(allowManualName && manualNameEdited) && (
                <div className="flex items-center gap-2 rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-xs font-medium text-gray-600">
                  <Loader2 className="w-4 h-4 animate-spin text-[#00B876] shrink-0" />
                  <span>Verifying account name via Monnify...</span>
                </div>
              )}

              {!resolvingName && resolveError && !allowManualName && (
                <div className="rounded-xl bg-red-50 px-3.5 py-2.5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{resolveError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setManualOverride(true);
                      setResolveError('');
                    }}
                    className="text-xs font-semibold text-[#008C5A] hover:underline cursor-pointer"
                  >
                    Enter recipient name manually
                  </button>
                </div>
              )}

              {!resolvingName && !resolveError && resolvedName.trim() && !(allowManualName && manualNameEdited) && (
                <div className="rounded-xl bg-[#E7F8F1] px-3.5 py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#008C5A]">
                    <span className="flex items-center gap-2 min-w-0">
                      <Check className="w-4 h-4 shrink-0" />
                      <span className="uppercase tracking-wide truncate">{resolvedName}</span>
                    </span>
                    <span className="text-[10px] font-bold shrink-0">
                      {resolveSource === 'monnify' ? 'Monnify Verified' : 'Directory Match'}
                    </span>
                  </div>
                  {resolveSource === 'local' && (
                    <p className="text-[11px] text-[#047857]/80">
                      Configure MONNIFY_API_KEY &amp; MONNIFY_SECRET_KEY in Secrets for live bank name lookup.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              disabled={
                accountNumber.length !== 10 ||
                !selectedBankId ||
                (resolvingName && !(allowManualName && manualNameEdited)) ||
                !resolvedName.trim()
              }
              onClick={() => {
                setResolvedName((prev) => prev.trim().toUpperCase());
                setStep('amount');
              }}
              className={`w-full h-12 rounded-full font-semibold text-sm transition-colors cursor-pointer ${
                accountNumber.length === 10 &&
                selectedBankId &&
                !(resolvingName && !(allowManualName && manualNameEdited)) &&
                resolvedName.trim()
                  ? 'bg-[#00B876] hover:bg-[#00A368] text-white'
                  : 'bg-[#A7E6CE] text-white cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>

          {/* Bank Transfer Success Rate Monitor */}
          {mode === 'bank' && (
            <button
              onClick={() => setShowMonitor(true)}
              className="w-full bg-white hover:bg-gray-50 rounded-2xl px-4 py-3.5 flex items-center justify-between shadow-2xs transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E7F8F1] text-[#00B876] flex items-center justify-center">
                  <MonitorCheck className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-[#111827]">
                  Bank Transfer Success Rate Monitor
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          )}

          {/* Recents & Connections */}
          <div className="bg-white rounded-3xl p-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setRecipientTab('recents')}
                  className={`relative pb-1 text-sm font-semibold cursor-pointer ${
                    recipientTab === 'recents' ? 'text-[#00B876]' : 'text-gray-500'
                  }`}
                >
                  Recents
                  {recipientTab === 'recents' && (
                    <span className="absolute left-0 right-0 -bottom-3 h-0.5 bg-[#00B876] rounded-full" />
                  )}
                </button>
                <button
                  onClick={() => setRecipientTab('connections')}
                  className={`relative pb-1 text-sm font-semibold cursor-pointer ${
                    recipientTab === 'connections' ? 'text-[#00B876]' : 'text-gray-500'
                  }`}
                >
                  Connections
                  {recipientTab === 'connections' && (
                    <span className="absolute left-0 right-0 -bottom-3 h-0.5 bg-[#00B876] rounded-full" />
                  )}
                </button>
              </div>
              <button
                onClick={() => setShowRecipientSearch((v) => !v)}
                className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#00B876] cursor-pointer"
                aria-label="Search recent recipients"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {showRecipientSearch && (
              <input
                type="text"
                value={recipientSearch}
                onChange={(e) => setRecipientSearch(e.target.value)}
                placeholder="Search name, bank, or account number"
                className="mb-3 w-full h-10 rounded-xl bg-[#F4F5F7] px-3.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#00B876]"
              />
            )}

            <div className="divide-y divide-gray-100">
              {filteredBeneficiaries.map((b) => (
                <button
                  key={b.id}
                  onClick={() => handlePickBeneficiary(b)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-gray-50/70 rounded-xl px-1.5 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827] uppercase truncate">
                      {b.nickname ? `${b.nickname} (${b.name})` : b.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      {b.accountNumber} &nbsp;{b.bankName}
                    </p>
                  </div>
                  <BankAvatar bankId={b.bankId} bankName={b.bankName} size="md" />
                </button>
              ))}
              {filteredBeneficiaries.length === 0 && (
                <p className="py-6 text-center text-xs text-gray-400">No saved recipients found</p>
              )}
            </div>

            {state.beneficiaries.length > 3 && (
              <div className="mt-3 text-center">
                <button
                  onClick={() => setShowAllRecents((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] hover:bg-gray-200 px-4 py-1.5 text-xs font-medium text-gray-600 cursor-pointer"
                >
                  <span>{showAllRecents ? 'Show Less' : 'View All'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </main>
      ) : (
        /* Step 2: Amount Entry + Keypad */
        <main className="flex-1 max-w-2xl w-full mx-auto flex flex-col justify-between">
          <div className="px-4 py-4 space-y-3.5">
            {/* Recipient Banner */}
            <div className="flex items-center gap-3 px-1">
              <BankAvatar bankId={selectedBankId} bankName={selectedBank?.name} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-display font-bold text-[#111827] uppercase truncate">
                  {resolvedName || 'RECIPIENT'}
                </p>
                <p className="text-xs text-gray-500 tabular-nums">
                  {accountNumber} &nbsp;{selectedBank?.name || 'OPay'}
                </p>
              </div>
            </div>

            {/* Amount Card */}
            <div className="bg-white rounded-3xl p-5 shadow-2xs">
              <p className="text-xs font-semibold text-[#111827] mb-3">Amount</p>

              {magnitude && (
                <span className="inline-block mb-1.5 rounded bg-gray-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {magnitude}
                </span>
              )}

              <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
                <div className="flex items-baseline gap-1.5 min-w-0 flex-1">
                  <span className="text-2xl font-display font-bold text-[#111827]">₦</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={rawAmount}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      setRawAmount(val);
                    }}
                    placeholder="100.00 - 5,000,000.00"
                    className="w-full text-2xl font-display font-bold text-[#111827] placeholder:text-gray-300 focus:outline-none tabular-nums bg-transparent"
                  />
                </div>
                {rawAmount && (
                  <button
                    onClick={() => setRawAmount('')}
                    className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Clear amount"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Amount Chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                {[1000, 500, 2000, 5000, 10000].map((preset) => {
                  const active = numericAmount === preset;
                  return (
                    <div key={preset} className="flex flex-col items-center">
                      <button
                        onClick={() => setRawAmount(String(preset))}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E7F8F1] text-[#008C5A] ring-1 ring-[#00B876]'
                            : 'bg-[#F4F5F7] text-[#111827] hover:bg-gray-200'
                        }`}
                      >
                        ₦{preset.toLocaleString()}
                      </button>
                      {preset === 1000 && (
                        <span className="-mt-1 rounded-full bg-gray-500 px-2 py-0.5 text-[9px] font-medium text-white">
                          Most frequent
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Remark */}
            <div className="bg-white rounded-3xl p-4 shadow-2xs">
              <p className="text-xs font-semibold text-[#111827] mb-2">Remark</p>
              <input
                type="text"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="What's this for?(Optional)"
                className="w-full text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none"
              />
            </div>

            {/* Category */}
            <div className="bg-white rounded-3xl p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-semibold text-[#111827]">Category</p>
                <span className="text-[11px] text-[#00B876] font-medium inline-flex items-center gap-0.5">
                  More <ChevronRight className="w-3 h-3" />
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mb-3">only visible to you (optional)</p>
              <div className="grid grid-cols-4 gap-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(active ? '' : cat.id)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                          active
                            ? 'bg-[#00B876] text-white'
                            : 'bg-[#F4F5F7] text-[#111827] hover:bg-gray-200'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] text-center text-gray-600 leading-tight">
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Numeric Keypad */}
          <div className="bg-[#F4F5F7] border-t border-gray-200 p-2.5 pb-safe">
            <div className="grid grid-cols-4 gap-2">
              <div className="col-span-3 grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((k) => (
                  <button
                    key={k}
                    onClick={() => handleKeypadPress(k)}
                    className={`h-12 rounded-xl bg-white hover:bg-gray-50 active:scale-[0.97] text-lg font-semibold text-[#111827] shadow-2xs transition cursor-pointer ${
                      k === '0' ? 'col-span-2' : ''
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleKeypadPress('back')}
                  className="h-12 rounded-xl bg-white hover:bg-gray-50 active:scale-[0.97] flex items-center justify-center text-[#111827] shadow-2xs transition cursor-pointer"
                  aria-label="Backspace"
                >
                  <Delete className="w-5 h-5" />
                </button>
                <button
                  disabled={!isAmountValid}
                  onClick={() => setShowReminderSheet(true)}
                  className={`flex-1 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${
                    isAmountValid
                      ? 'bg-[#00B876] hover:bg-[#00A368] text-white'
                      : 'bg-[#A7E6CE] text-white cursor-not-allowed'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Select Bank Full Overlay */}
      {showSelectBank && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <header className="px-4 h-14 flex items-center justify-between gap-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSelectBank(false)}
                className="w-10 h-10 -ml-2 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#111827] cursor-pointer"
                aria-label="Close select bank"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-base font-display font-bold text-[#111827]">Select Bank</h2>
            </div>
            <button
              type="button"
              onClick={() => openAddBankModal(bankQuery)}
              className="inline-flex items-center gap-1 rounded-full bg-[#E7F8F1] hover:bg-[#D5F3E6] px-3 py-1.5 text-xs font-semibold text-[#008C5A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Bank</span>
            </button>
          </header>

          <div className="px-4 py-3 shrink-0">
            <div className="flex items-center gap-2.5 h-11 rounded-xl bg-[#F4F5F7] px-3.5">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={bankQuery}
                onChange={(e) => setBankQuery(e.target.value)}
                placeholder="Search Bank Name"
                className="w-full text-sm bg-transparent focus:outline-none text-[#111827]"
                autoFocus
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto relative pr-6">
            {!bankQuery && (
              <div className="px-4 pb-4">
                <p className="text-xs font-semibold text-gray-600 mb-3">Frequently Used Bank</p>
                <div className="bg-[#F9FAFB] rounded-2xl p-4 grid grid-cols-3 gap-4">
                  {BANKS.filter((b) => b.frequent).map((bank) => (
                    <button
                      key={bank.id}
                      onClick={() => handleSelectBankChoice(bank.id)}
                      className="flex flex-col items-center gap-2 text-center hover:opacity-80 cursor-pointer"
                    >
                      <BankAvatar bankId={bank.id} bankName={bank.name} size="lg" />
                      <span className="text-[11px] font-medium text-[#111827] leading-tight">
                        {bank.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Alphabetical List */}
            <div>
              {Object.entries(groupedBanks).map(([letter, banks]) => (
                <div
                  key={letter}
                  ref={(el) => {
                    sectionRefs.current[letter] = el;
                  }}
                >
                  <div className="bg-[#F4F5F7] px-4 py-1.5 text-xs font-semibold text-gray-500 sticky top-0">
                    {letter}
                  </div>
                  <div className="divide-y divide-gray-100">
                    {banks.map((bank) => (
                      <button
                        key={bank.id}
                        onClick={() => handleSelectBankChoice(bank.id)}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-gray-50 cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <BankAvatar bankId={bank.id} bankName={bank.name} size="md" />
                          <span className="text-sm font-medium text-[#111827] truncate">{bank.name}</span>
                        </div>
                        {bank.isCustom && (
                          <span className="text-[10px] font-semibold text-[#008C5A] bg-[#E7F8F1] px-2 py-0.5 rounded-full shrink-0">
                            Added
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {filteredBanks.length === 0 && (
                <div className="px-4 py-10 text-center space-y-3">
                  <p className="text-sm font-medium text-gray-500">
                    No bank found matching &ldquo;{bankQuery.trim()}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => openAddBankModal(bankQuery)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add &ldquo;{bankQuery.trim()}&rdquo;</span>
                  </button>
                </div>
              )}

              <div className="px-4 py-5 border-t border-gray-100 text-center">
                <button
                  type="button"
                  onClick={() => openAddBankModal(bankQuery)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00B876] hover:text-[#008C5A] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Can&apos;t find the bank? Add bank &amp; user name</span>
                </button>
              </div>
            </div>

            {/* Right A-Z Index Rail */}
            <div className="fixed right-1 top-32 bottom-6 flex flex-col items-center justify-between text-[10px] font-semibold text-gray-400 select-none">
              {alphabet.map((l) => (
                <button
                  key={l}
                  onClick={() => sectionRefs.current[l]?.scrollIntoView({ behavior: 'smooth' })}
                  className="hover:text-[#00B876] px-1 cursor-pointer"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bank Transfer Success Rate Monitor Modal */}
      {showMonitor && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-display font-bold text-[#111827]">
                Bank Success Rate Monitor
              </h3>
              <button
                onClick={() => setShowMonitor(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 py-2.5">
              Real-time interbank network stability for NIBSS instant transfers.
            </p>
            <div className="overflow-y-auto divide-y divide-gray-100">
              {BANKS.slice(0, 14).map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BankAvatar bankId={b.id} bankName={b.name} size="sm" />
                    <span className="text-xs font-semibold text-[#111827] truncate">{b.name}</span>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      b.successRate >= 98 ? 'text-[#00B876]' : 'text-amber-600'
                    }`}
                  >
                    {b.successRate.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reminder Bottom Sheet */}
      {showReminderSheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="w-8" />
              <h3 className="text-base font-display font-bold text-[#111827]">Reminder</h3>
              <button
                onClick={() => setShowReminderSheet(false)}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-center text-gray-600 leading-relaxed mb-4">
              Double check the transfer details before you proceed. Please note that successful transfers
              cannot be reversed.
            </p>

            <div className="rounded-2xl bg-[#F4F5F7] p-4 space-y-3 text-sm mb-5">
              <p className="text-xs font-bold text-[#111827]">Transaction Details</p>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-gray-500">Name</span>
                <span className="font-semibold text-[#111827] uppercase">{resolvedName}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-gray-500">Account No.</span>
                <span className="font-semibold text-[#111827] tabular-nums">{accountNumber}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-gray-500">Bank</span>
                <span className="font-semibold text-[#111827]">{selectedBank?.name || 'OPay'}</span>
              </div>
              <div className="flex items-end justify-between gap-2 text-xs pt-1">
                <span className="text-gray-500">Amount</span>
                <div className="text-right">
                  {magnitude && (
                    <span className="inline-block mb-1 rounded bg-gray-600 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                      {magnitude}
                    </span>
                  )}
                  <p className="text-base font-display font-bold text-[#111827] tabular-nums">
                    {formatNaira(numericAmount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowReminderSheet(false)}
                className="h-12 rounded-full bg-[#E7F8F1] hover:bg-[#D5F3E6] text-[#00B876] font-semibold text-sm cursor-pointer"
              >
                Recheck
              </button>
              <button
                onClick={handleContinueFromReminder}
                className="h-12 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-semibold text-sm cursor-pointer"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Confirmation Sheet */}
      {showPaySheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
          <div className="w-full max-w-md bg-[#F4F5F7] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => setShowPaySheet(false)}
                className="w-8 h-8 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-8" />
            </div>

            <p className="text-center text-2xl font-display font-extrabold text-[#111827] tabular-nums mb-4">
              {formatNaira(numericAmount)}
            </p>

            {/* Summary Card */}
            <div className="bg-white rounded-2xl p-4 space-y-2.5 text-xs mb-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Bank</span>
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <BankAvatar bankId={selectedBankId} bankName={selectedBank?.name} size="sm" />
                  <span>{selectedBank?.name || 'OPay'}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Account Number</span>
                <span className="font-semibold text-[#111827] tabular-nums">{accountNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Name</span>
                <span className="font-semibold text-[#111827] uppercase">{resolvedName}</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-gray-500">Amount</span>
                <div className="text-right">
                  {magnitude && (
                    <span className="inline-block mb-0.5 rounded bg-[#E7F8F1] px-1.5 py-0.5 text-[9px] font-semibold text-[#008C5A]">
                      {magnitude}
                    </span>
                  )}
                  <p className="font-semibold text-[#111827] tabular-nums">{formatNaira(numericAmount)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Fee</span>
                <span className="font-semibold text-[#111827] tabular-nums">₦0.00</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="flex items-center justify-between px-1 mb-2">
              <span className="text-xs font-semibold text-gray-600">Payment Method</span>
              <button
                onClick={() =>
                  setPaymentSource((s) => (s === 'combined' ? 'wallet' : s === 'wallet' ? 'owealth' : 'combined'))
                }
                className="text-xs font-medium text-gray-500 inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>{paymentSource === 'combined' ? 'All' : paymentSource === 'wallet' ? 'Wallet Only' : 'OWealth Only'}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-4 mb-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BankAvatar bankId="opay" size="sm" />
                  <span className="text-xs font-bold text-[#111827] tabular-nums">
                    Available Balance ({formatNaira(totalAvailable)})
                  </span>
                </div>
                {!hasEnoughForSource && <AlertCircle className="w-4 h-4 text-red-500" />}
              </div>

              {!hasEnoughForSource && (
                <p className="text-xs font-medium text-red-600">Insufficient balance</p>
              )}

              <div className="border-t border-dashed border-gray-200 pt-2.5 flex items-center justify-between text-xs">
                <div className="space-y-1 text-gray-600 tabular-nums">
                  <p>Wallet ({formatNaira(state.walletBalance)})</p>
                  <p>OWealth ({formatNaira(state.owealthBalance)})</p>
                </div>
                <button
                  onClick={() => {
                    setShowPaySheet(false);
                    navigate({ type: 'add-money' });
                  }}
                  className="text-xs font-semibold text-[#00B876] hover:text-[#008C5A] inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <span>Add Money</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setShowPaySheet(false);
                navigate({ type: 'bank-cards-accounts' });
              }}
              className="w-full bg-white hover:bg-gray-50 rounded-2xl p-3.5 flex items-center gap-2.5 text-xs font-semibold text-[#111827] mb-4 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#00B876]" />
              <span>Add a Bank Card / Account</span>
            </button>

            {transferError && (
              <p className="text-xs text-red-600 text-center mb-2">{transferError}</p>
            )}

            <button
              disabled={!hasEnoughForSource}
              onClick={() => setShowPinModal(true)}
              className={`w-full h-12 rounded-full font-semibold text-sm transition-colors cursor-pointer ${
                hasEnoughForSource
                  ? 'bg-[#00B876] hover:bg-[#00A368] text-white'
                  : 'bg-[#A7E6CE] text-white cursor-not-allowed'
              }`}
            >
              Pay
            </button>
          </div>
        </div>
      )}

      {/* Add Custom Bank & Recipient Name Modal */}
      {showAddBankModal && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleSaveCustomBank}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#111827]">
                Add Bank &amp; Recipient Name
              </h3>
              <button
                type="button"
                onClick={() => setShowAddBankModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
                aria-label="Close add bank modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="custom-bank-name" className="block text-xs font-semibold text-gray-600 mb-1">
                  Bank Name *
                </label>
                <input
                  id="custom-bank-name"
                  type="text"
                  value={newBankName}
                  onChange={(e) => {
                    setNewBankName(e.target.value);
                    setAddBankError('');
                  }}
                  placeholder="e.g. FairMoney MFB, Taj Bank, Lotus Bank"
                  className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00B876]"
                  autoFocus
                />
              </div>

              <div>
                <label htmlFor="custom-user-name" className="block text-xs font-semibold text-gray-600 mb-1">
                  Name of User / Account Holder (Optional)
                </label>
                <input
                  id="custom-user-name"
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Enter recipient full name"
                  className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm uppercase text-[#111827] placeholder:normal-case placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00B876]"
                />
              </div>

              <div>
                <label htmlFor="custom-bank-code" className="block text-xs font-semibold text-gray-600 mb-1">
                  Bank Code (Optional)
                </label>
                <input
                  id="custom-bank-code"
                  type="tel"
                  maxLength={6}
                  value={newBankCode}
                  onChange={(e) => setNewBankCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="3-6 digits if known"
                  className="w-full h-11 rounded-xl bg-[#F4F5F7] px-3.5 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00B876] tabular-nums"
                />
              </div>
            </div>

            {addBankError && (
              <p className="text-xs font-semibold text-red-600">{addBankError}</p>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowAddBankModal(false)}
                className="h-11 rounded-full bg-[#F4F5F7] hover:bg-gray-200 text-gray-700 font-semibold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-11 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white font-semibold text-sm cursor-pointer"
              >
                Save &amp; Select
              </button>
            </div>
          </form>
        </div>
      )}

      <PinModal
        open={showPinModal}
        amount={numericAmount}
        onClose={() => setShowPinModal(false)}
        onSuccess={handleCompletePin}
      />
    </div>
  );
};
