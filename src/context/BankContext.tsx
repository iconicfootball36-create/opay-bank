import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BANKS,
  INITIAL_BENEFICIARIES,
  INITIAL_CARDS,
  INITIAL_LINKED_ACCOUNTS,
  INITIAL_LOANS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
  INITIAL_VOUCHERS,
  MOCK_ACCOUNT_DIRECTORY,
} from '../data/banks';
import {
  AppScreen,
  Bank,
  BankCard,
  Beneficiary,
  LinkedExternalAccount,
  LoanRecord,
  SavingsGoal,
  Transaction,
  Voucher,
} from '../types/bank';

interface UserProfile {
  firstName: string;
  fullName: string;
  accountNumber: string;
  maskedPhone: string;
  tier: string;
  dailyLimit: number;
  maxBalance: number;
  avatarUrl?: string;
}

interface BankState {
  walletBalance: number;
  owealthBalance: number;
  earnedToday: number;
  hideBalance: boolean;
  securityPin: string;
  biometricsEnabled: boolean;
  transactions: Transaction[];
  beneficiaries: Beneficiary[];
  vouchers: Voucher[];
  cards: BankCard[];
  linkedAccounts: LinkedExternalAccount[];
  savingsGoals: SavingsGoal[];
  loans: LoanRecord[];
  userProfile: UserProfile;
  unreadNotifications: number;
  checkInStreak: number;
  lastCheckInDate: string | null;
  customBanks: Bank[];
}

const STORAGE_KEY = 'opay_pwa_bank_state_v1';

const DEFAULT_STATE: BankState = {
  walletBalance: 24850.00,
  owealthBalance: 12450.50,
  earnedToday: 5.12,
  hideBalance: false,
  securityPin: '1012',
  biometricsEnabled: true,
  transactions: INITIAL_TRANSACTIONS,
  beneficiaries: INITIAL_BENEFICIARIES,
  vouchers: INITIAL_VOUCHERS,
  cards: INITIAL_CARDS,
  linkedAccounts: INITIAL_LINKED_ACCOUNTS,
  savingsGoals: INITIAL_SAVINGS_GOALS,
  loans: INITIAL_LOANS,
  userProfile: {
    firstName: 'ABDULSALAM',
    fullName: 'ABDULSALAM ADEDAYO TIAMIYU',
    accountNumber: '8071234157',
    maskedPhone: '807****157',
    tier: 'Tier 3',
    dailyLimit: 5000000,
    maxBalance: 999999999,
  },
  unreadNotifications: 2,
  checkInStreak: 3,
  lastCheckInDate: null,
  customBanks: [],
};

function formatDisplayDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11 ? 'st' : day % 10 === 2 && day !== 12 ? 'nd' : day % 10 === 3 && day !== 13 ? 'rd' : 'th';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${months[date.getMonth()]} ${day}${suffix}, ${hh}:${mm}:${ss}`;
}

function formatReceiptDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11 ? 'st' : day % 10 === 2 && day !== 12 ? 'nd' : day % 10 === 3 && day !== 13 ? 'rd' : 'th';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${months[date.getMonth()]} ${day}${suffix}, ${date.getFullYear()} ${hh}:${mm}:${ss}`;
}

function generateIdNumber(len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

interface BankContextValue {
  state: BankState;
  currentScreen: AppScreen;
  navigate: (screen: AppScreen) => void;
  goBack: () => void;
  toggleHideBalance: () => void;
  resolveAccountName: (accountNumber: string, bankId: string) => string;
  executeTransfer: (params: {
    accountNumber: string;
    bankId: string;
    bankName?: string;
    recipientName: string;
    amount: number;
    remark?: string;
    category?: string;
    source: 'combined' | 'wallet' | 'owealth';
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  addCustomBank: (params: {
    name: string;
    code?: string;
    category?: Bank['category'];
  }) => Bank;
  addMoney: (amount: number, methodLabel: string) => Transaction;
  moveOWealth: (direction: 'in' | 'out', amount: number) => { ok: boolean; error?: string };
  buyAirtimeOrData: (params: {
    mode: 'airtime' | 'data';
    network: string;
    phone: string;
    amount: number;
    planName?: string;
    voucherId?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  payBill: (params: {
    category: string;
    provider: string;
    customerRef: string;
    amount: number;
    voucherId?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  claimVoucher: (voucherId: string) => void;
  dailyCheckIn: () => { ok: boolean; bonus: number };
  toggleCardFreeze: (cardId: string) => void;
  toggleCardChannel: (cardId: string, channel: 'onlinePayments' | 'atmWithdrawals') => void;
  createVirtualCard: (label: string) => void;
  addSavingsGoal: (name: string, targetAmount: number, initialDeposit: number, planType: SavingsGoal['planType']) => { ok: boolean; error?: string };
  topUpSavingsGoal: (goalId: string, amount: number) => { ok: boolean; error?: string };
  applyForLoan: (amount: number) => { ok: boolean; error?: string };
  repayLoan: (loanId: string) => { ok: boolean; error?: string };
  addLinkedAccount: (bankName: string, accountMask: string, type: 'Bank Card' | 'Bank Account') => void;
  editBeneficiaryNickname: (accountNumber: string, bankName: string, nickname: string) => void;
  updateSecurityPin: (newPin: string) => void;
  toggleBiometrics: () => void;
  upgradeTier: () => void;
  updateAvatar: (avatarUrl: string | undefined) => void;
  markNotificationsRead: () => void;
  deleteTransaction: (transactionId: string) => void;
  resetDemoData: () => void;
}

const BankContext = createContext<BankContextValue | null>(null);

export const BankProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<BankState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BankState>;
        const mergedProfile: UserProfile = {
          ...DEFAULT_STATE.userProfile,
          ...(parsed.userProfile || {}),
        };
        if (mergedProfile.tier === 'Tier 1') {
          mergedProfile.tier = 'Tier 3';
          mergedProfile.dailyLimit = 5000000;
          mergedProfile.maxBalance = 999999999;
        }
        const nextPin = parsed.securityPin === '1234' || !parsed.securityPin ? '1012' : parsed.securityPin;
        return {
          ...DEFAULT_STATE,
          ...parsed,
          securityPin: nextPin,
          userProfile: mergedProfile,
          customBanks: Array.isArray(parsed.customBanks) ? parsed.customBanks : [],
        };
      }
    } catch {
      // Fallback to default state
    }
    return DEFAULT_STATE;
  });

  const [history, setHistory] = useState<AppScreen[]>([{ type: 'tab', tab: 'home' }]);
  const currentScreen = history[history.length - 1];

  const updateState = (updater: (prev: BankState) => BankState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const navigate = (screen: AppScreen) => {
    setHistory((prev) => {
      if (screen.type === 'tab') {
        return [screen];
      }
      return [...prev, screen];
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ type: 'tab', tab: 'home' }]));
  };

  const toggleHideBalance = () => {
    updateState((prev) => ({ ...prev, hideBalance: !prev.hideBalance }));
  };

  const resolveAccountName = (accountNumber: string, bankId: string): string => {
    const clean = accountNumber.trim();
    if (MOCK_ACCOUNT_DIRECTORY[clean]) {
      return MOCK_ACCOUNT_DIRECTORY[clean];
    }
    const existing = state.beneficiaries.find((b) => b.accountNumber === clean && b.bankId === bankId);
    if (existing) return existing.name;

    const firstNames = ['IBRAHIM', 'CHUKWUEMEKA', 'FUNKE', 'YUSUF', 'BLESSING', 'TAIWO', 'AISHA', 'SAMUEL'];
    const lastNames = ['ADEBAYO', 'EZE', 'MUSA', 'OKONKWO', 'BALOGUN', 'DANJUMA', 'OGUNLEYE', 'SANI'];
    const seed = clean.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + bankId.length;
    return `${firstNames[seed % firstNames.length]} ${lastNames[(seed * 3) % lastNames.length]}`;
  };

  const deductFunds = (
    prev: BankState,
    amount: number,
    source: 'combined' | 'wallet' | 'owealth'
  ): { walletBalance: number; owealthBalance: number } | null => {
    if (!Number.isFinite(amount) || amount <= 0) return null;
    if (source === 'wallet') {
      if (prev.walletBalance < amount) return null;
      return {
        walletBalance: Number((prev.walletBalance - amount).toFixed(2)),
        owealthBalance: prev.owealthBalance,
      };
    }
    if (source === 'owealth') {
      if (prev.owealthBalance < amount) return null;
      return {
        walletBalance: prev.walletBalance,
        owealthBalance: Number((prev.owealthBalance - amount).toFixed(2)),
      };
    }
    const total = prev.walletBalance + prev.owealthBalance;
    if (total < amount) return null;
    if (prev.walletBalance >= amount) {
      return {
        walletBalance: Number((prev.walletBalance - amount).toFixed(2)),
        owealthBalance: prev.owealthBalance,
      };
    }
    const remainder = amount - prev.walletBalance;
    return {
      walletBalance: 0,
      owealthBalance: Number((prev.owealthBalance - remainder).toFixed(2)),
    };
  };

  const addCustomBank: BankContextValue['addCustomBank'] = ({ name, code, category }) => {
    const cleanName = name.trim();
    const cleanCode = (code || '').replace(/\D/g, '').slice(0, 6);
    const existing = [...BANKS, ...state.customBanks].find(
      (b) => b.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      return existing;
    }

    const newBank: Bank = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      shortName: cleanName.split(/\s+/)[0].slice(0, 8) || cleanName.slice(0, 8),
      code: cleanCode,
      color: '#E7F8F1',
      textColor: '#008C5A',
      successRate: 99.0,
      category: category || 'commercial',
      isCustom: true,
    };

    updateState((prev) => {
      const dup = [...BANKS, ...prev.customBanks].some(
        (b) => b.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (dup) return prev;
      return {
        ...prev,
        customBanks: [newBank, ...prev.customBanks],
      };
    });

    return newBank;
  };

  const executeTransfer: BankContextValue['executeTransfer'] = ({
    accountNumber,
    bankId,
    bankName: providedBankName,
    recipientName,
    amount,
    remark,
    category,
    source,
  }) => {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: 'Enter a valid amount' };

    const bank = [...BANKS, ...state.customBanks].find((b) => b.id === bankId);
    const bankName = providedBankName?.trim() || bank?.name || 'Bank';

    const updatedBalances = deductFunds(state, amount, source);
    if (!updatedBalances) {
      return { ok: false, error: 'Insufficient balance' };
    }

    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Transfer to ${recipientName}`,
      type: 'transfer',
      direction: 'out',
      amount,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName,
      recipientBank: bankName,
      recipientAccount: accountNumber,
      senderName: state.userProfile.fullName,
      senderBank: 'OPay',
      senderAccount: state.userProfile.maskedPhone,
      remark: remark || undefined,
      category: category || 'Transfer',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };

    updateState((prev) => {
      const freshBalances = deductFunds(prev, amount, source);
      if (!freshBalances) return prev;
      const existingIdx = prev.beneficiaries.findIndex(
        (b) => b.accountNumber === accountNumber && b.bankId === bankId
      );
      const nextBeneficiaries = [...prev.beneficiaries];
      if (existingIdx >= 0) {
        const [item] = nextBeneficiaries.splice(existingIdx, 1);
        nextBeneficiaries.unshift({ ...item, lastUsed: now.toISOString() });
      } else {
        nextBeneficiaries.unshift({
          id: `ben-${Date.now()}`,
          name: recipientName,
          accountNumber,
          bankId,
          bankName,
          lastUsed: now.toISOString(),
          isConnection: bankId === 'opay',
        });
      }

      return {
        ...prev,
        ...freshBalances,
        transactions: [tx, ...prev.transactions],
        beneficiaries: nextBeneficiaries,
      };
    });

    return { ok: true, transaction: tx };
  };

  const addMoney: BankContextValue['addMoney'] = (amount, methodLabel) => {
    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Wallet Top-Up (${methodLabel})`,
      type: 'deposit',
      direction: 'in',
      amount,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: state.userProfile.fullName,
      recipientBank: 'OPay',
      recipientAccount: state.userProfile.maskedPhone,
      senderName: methodLabel,
      senderBank: 'Funding Source',
      senderAccount: state.userProfile.accountNumber,
      remark: 'Instant Deposit',
      category: 'Deposit',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };

    updateState((prev) => ({
      ...prev,
      walletBalance: Number((prev.walletBalance + amount).toFixed(2)),
      transactions: [tx, ...prev.transactions],
    }));

    return tx;
  };

  const moveOWealth: BankContextValue['moveOWealth'] = (direction, amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: 'Enter a valid amount' };
    if (direction === 'in' && state.walletBalance < amount) {
      return { ok: false, error: 'Insufficient wallet balance' };
    }
    if (direction === 'out' && state.owealthBalance < amount) {
      return { ok: false, error: 'Insufficient OWealth balance' };
    }

    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: direction === 'in' ? 'Transfer to OWealth' : 'OWealth Withdrawal to Wallet',
      type: 'owealth',
      direction: direction === 'in' ? 'out' : 'in',
      amount,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: direction === 'in' ? 'OWealth Savings' : 'OPay Wallet',
      recipientBank: 'OPay',
      recipientAccount: state.userProfile.maskedPhone,
      senderName: state.userProfile.fullName,
      senderBank: 'OPay',
      senderAccount: state.userProfile.maskedPhone,
      remark: direction === 'in' ? 'Auto-earn 15% p.a.' : 'Instant liquidity transfer',
      category: 'Savings',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };

    updateState((prev) => ({
      ...prev,
      walletBalance:
        direction === 'in'
          ? Number((prev.walletBalance - amount).toFixed(2))
          : Number((prev.walletBalance + amount).toFixed(2)),
      owealthBalance:
        direction === 'in'
          ? Number((prev.owealthBalance + amount).toFixed(2))
          : Number((prev.owealthBalance - amount).toFixed(2)),
      transactions: [tx, ...prev.transactions],
    }));

    return { ok: true };
  };

  const buyAirtimeOrData: BankContextValue['buyAirtimeOrData'] = ({
    mode,
    network,
    phone,
    amount,
    planName,
    voucherId,
  }) => {
    const voucher = voucherId ? state.vouchers.find((v) => v.id === voucherId && !v.used && v.claimed) : undefined;
    const discount = voucher && amount >= voucher.minSpend ? voucher.amount : 0;
    const netPay = Math.max(0, Number((amount - discount).toFixed(2)));
    const updated = deductFunds(state, netPay, 'combined');
    if (!updated) {
      return { ok: false, error: 'Insufficient balance' };
    }

    const now = new Date();
    const cashback = Number((amount * 0.02).toFixed(2));
    const mainTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: mode === 'airtime' ? 'Airtime' : `${network} Data (${planName || 'Bundle'})`,
      type: mode,
      direction: 'out',
      amount: netPay,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: `${network} (${phone})`,
      recipientBank: `${network} Nigeria`,
      recipientAccount: phone,
      senderName: state.userProfile.fullName,
      senderBank: 'OPay',
      senderAccount: state.userProfile.maskedPhone,
      remark: discount > 0 ? `Applied ₦${discount} Voucher` : `${network} ${mode}`,
      category: 'Bills & Utilities',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };

    const bonusTx: Transaction = {
      id: `tx-${Date.now() + 1}`,
      title: `Bonus from ${mode === 'airtime' ? 'Airtime' : 'Data'} Purchase`,
      type: 'bonus',
      direction: 'in',
      amount: cashback,
      fee: 0,
      status: 'Successful',
      timestamp: new Date(now.getTime() + 1000).toISOString(),
      displayDate: formatDisplayDate(new Date(now.getTime() + 1000)),
      receiptDate: formatReceiptDate(new Date(now.getTime() + 1000)),
      recipientName: state.userProfile.fullName,
      recipientBank: 'OPay',
      recipientAccount: state.userProfile.maskedPhone,
      senderName: 'OPay Cashback Rewards',
      senderBank: 'OPay',
      senderAccount: 'REWARDS',
      remark: '2% Instant Cashback',
      category: 'Bonus',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };

    updateState((prev) => {
      const fresh = deductFunds(prev, netPay, 'combined');
      if (!fresh) return prev;
      return {
        ...prev,
        walletBalance: Number((fresh.walletBalance + cashback).toFixed(2)),
        owealthBalance: fresh.owealthBalance,
        earnedToday: Number((prev.earnedToday + cashback).toFixed(2)),
        transactions: [bonusTx, mainTx, ...prev.transactions],
        vouchers: voucher
          ? prev.vouchers.map((v) => (v.id === voucher.id ? { ...v, used: true } : v))
          : prev.vouchers,
      };
    });

    return { ok: true, transaction: mainTx };
  };

  const payBill: BankContextValue['payBill'] = ({ category, provider, customerRef, amount, voucherId }) => {
    const voucher = voucherId ? state.vouchers.find((v) => v.id === voucherId && !v.used && v.claimed) : undefined;
    const discount = voucher && amount >= voucher.minSpend ? voucher.amount : 0;
    const netPay = Math.max(0, Number((amount - discount).toFixed(2)));
    const updated = deductFunds(state, netPay, 'combined');
    if (!updated) {
      return { ok: false, error: 'Insufficient balance' };
    }

    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `${provider} ${category}`,
      type: 'bills',
      direction: 'out',
      amount: netPay,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: `${provider} (${customerRef})`,
      recipientBank: provider,
      recipientAccount: customerRef,
      senderName: state.userProfile.fullName,
      senderBank: 'OPay',
      senderAccount: state.userProfile.maskedPhone,
      remark: category === 'Electricity' ? `Token: ${generateIdNumber(4)}-${generateIdNumber(4)}-${generateIdNumber(4)}-${generateIdNumber(4)}` : `${provider} Payment`,
      category: 'Bills & Utilities',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };

    updateState((prev) => {
      const fresh = deductFunds(prev, netPay, 'combined');
      if (!fresh) return prev;
      return {
        ...prev,
        ...fresh,
        transactions: [tx, ...prev.transactions],
        vouchers: voucher
          ? prev.vouchers.map((v) => (v.id === voucher.id ? { ...v, used: true } : v))
          : prev.vouchers,
      };
    });

    return { ok: true, transaction: tx };
  };

  const claimVoucher = (voucherId: string) => {
    updateState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.map((v) => (v.id === voucherId ? { ...v, claimed: true } : v)),
    }));
  };

  const dailyCheckIn = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastCheckInDate === today) {
      return { ok: false, bonus: 0 };
    }
    const bonus = 15;
    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: 'Daily Check-In Bonus',
      type: 'bonus',
      direction: 'in',
      amount: bonus,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: state.userProfile.fullName,
      recipientBank: 'OPay',
      recipientAccount: state.userProfile.maskedPhone,
      senderName: 'OPay Rewards Hub',
      senderBank: 'OPay',
      senderAccount: 'REWARDS',
      remark: `Day ${state.checkInStreak + 1} Reward`,
      category: 'Bonus',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };
    updateState((prev) => ({
      ...prev,
      walletBalance: Number((prev.walletBalance + bonus).toFixed(2)),
      earnedToday: Number((prev.earnedToday + bonus).toFixed(2)),
      checkInStreak: prev.checkInStreak + 1,
      lastCheckInDate: today,
      transactions: [tx, ...prev.transactions],
    }));
    return { ok: true, bonus };
  };

  const toggleCardFreeze = (cardId: string) => {
    updateState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === cardId ? { ...c, frozen: !c.frozen } : c)),
    }));
  };

  const toggleCardChannel = (cardId: string, channel: 'onlinePayments' | 'atmWithdrawals') => {
    updateState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === cardId ? { ...c, [channel]: !c[channel] } : c)),
    }));
  };

  const createVirtualCard = (label: string) => {
    const last4 = generateIdNumber(4);
    const card: BankCard = {
      id: `card-${Date.now()}`,
      label: label || 'OPay Online Verve',
      type: 'Virtual',
      scheme: 'Mastercard',
      maskedNumber: `5399 41•• •••• ${last4}`,
      fullNumber: `5399 4182 ${generateIdNumber(4)} ${last4}`,
      expiry: '12/30',
      cvv: generateIdNumber(3),
      holderName: state.userProfile.fullName,
      frozen: false,
      onlinePayments: true,
      atmWithdrawals: false,
      monthlyLimit: 500000,
      spentThisMonth: 0,
    };
    updateState((prev) => ({ ...prev, cards: [card, ...prev.cards] }));
  };

  const addSavingsGoal: BankContextValue['addSavingsGoal'] = (name, targetAmount, initialDeposit, planType) => {
    if (!Number.isFinite(targetAmount) || targetAmount < 1000) {
      return { ok: false, error: 'Target amount must be at least ₦1,000' };
    }
    if (!Number.isFinite(initialDeposit) || initialDeposit < 0) {
      return { ok: false, error: 'Enter a valid initial deposit' };
    }
    if (initialDeposit > 0) {
      const updated = deductFunds(state, initialDeposit, 'combined');
      if (!updated) return { ok: false, error: 'Insufficient balance' };
      const goal: SavingsGoal = {
        id: `goal-${Date.now()}`,
        name,
        targetAmount,
        savedAmount: initialDeposit,
        interestRate: planType === 'SafeBox' ? 16 : 18,
        dueDate: '2027-06-30',
        planType,
      };
      const now = new Date();
      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        title: `Saved to ${name}`,
        type: 'owealth',
        direction: 'out',
        amount: initialDeposit,
        fee: 0,
        status: 'Successful',
        timestamp: now.toISOString(),
        displayDate: formatDisplayDate(now),
        receiptDate: formatReceiptDate(now),
        recipientName: `${planType}: ${name}`,
        recipientBank: 'OPay Wealth',
        recipientAccount: state.userProfile.maskedPhone,
        senderName: state.userProfile.fullName,
        senderBank: 'OPay',
        senderAccount: state.userProfile.maskedPhone,
        category: 'Savings',
        transactionNo: `26${generateIdNumber(22)}`,
        sessionId: `10000426${generateIdNumber(22)}`,
      };
      updateState((prev) => {
        const fresh = deductFunds(prev, initialDeposit, 'combined');
        if (!fresh) return prev;
        return {
          ...prev,
          ...fresh,
          savingsGoals: [goal, ...prev.savingsGoals],
          transactions: [tx, ...prev.transactions],
        };
      });
      return { ok: true };
    }
    const goal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      name,
      targetAmount,
      savedAmount: 0,
      interestRate: planType === 'SafeBox' ? 16 : 18,
      dueDate: '2027-06-30',
      planType,
    };
    updateState((prev) => ({ ...prev, savingsGoals: [goal, ...prev.savingsGoals] }));
    return { ok: true };
  };

  const topUpSavingsGoal: BankContextValue['topUpSavingsGoal'] = (goalId, amount) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: 'Enter a valid amount greater than ₦0' };
    }
    const goal = state.savingsGoals.find((g) => g.id === goalId);
    if (!goal) {
      return { ok: false, error: 'Savings goal not found' };
    }
    const updated = deductFunds(state, amount, 'combined');
    if (!updated) return { ok: false, error: 'Insufficient Wallet & OWealth balance' };
    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Top-up ${goal.name}`,
      type: 'owealth',
      direction: 'out',
      amount,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: goal.name,
      recipientBank: 'OPay Wealth',
      recipientAccount: state.userProfile.maskedPhone,
      senderName: state.userProfile.fullName,
      senderBank: 'OPay',
      senderAccount: state.userProfile.maskedPhone,
      category: 'Savings',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };
    updateState((prev) => {
      const fresh = deductFunds(prev, amount, 'combined');
      if (!fresh) return prev;
      return {
        ...prev,
        ...fresh,
        savingsGoals: prev.savingsGoals.map((g) =>
          g.id === goalId ? { ...g, savedAmount: Number((g.savedAmount + amount).toFixed(2)) } : g
        ),
        transactions: [tx, ...prev.transactions],
      };
    });
    return { ok: true };
  };

  const applyForLoan: BankContextValue['applyForLoan'] = (amount) => {
    if (amount < 1000 || amount > 100000) {
      return { ok: false, error: 'Loan amount must be between ₦1,000 and ₦100,000' };
    }
    const interestRate = 5;
    const totalDue = Number((amount * 1.05).toFixed(2));
    const loan: LoanRecord = {
      id: `loan-${Date.now()}`,
      productName: 'EaseMoni Instant Loan (EM loan)',
      principal: amount,
      interestRate,
      totalDue,
      remainingDue: totalDue,
      dueDate: '2027-01-01',
      status: 'Active',
    };
    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: 'EaseMoni Loan Disbursement',
      type: 'loan',
      direction: 'in',
      amount,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: state.userProfile.fullName,
      recipientBank: 'OPay',
      recipientAccount: state.userProfile.maskedPhone,
      senderName: 'EaseMoni Credit',
      senderBank: 'OPay Loan Center',
      senderAccount: 'LOAN-CREDIT',
      remark: '30-day instant credit',
      category: 'Loan',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };
    updateState((prev) => ({
      ...prev,
      walletBalance: Number((prev.walletBalance + amount).toFixed(2)),
      loans: [loan, ...prev.loans],
      transactions: [tx, ...prev.transactions],
    }));
    return { ok: true };
  };

  const repayLoan: BankContextValue['repayLoan'] = (loanId) => {
    const loan = state.loans.find((l) => l.id === loanId);
    if (!loan || loan.status === 'Repaid') return { ok: false, error: 'Loan already repaid' };
    const updated = deductFunds(state, loan.remainingDue, 'combined');
    if (!updated) return { ok: false, error: 'Insufficient balance to repay loan' };

    const now = new Date();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: 'EaseMoni Loan Repayment',
      type: 'loan',
      direction: 'out',
      amount: loan.remainingDue,
      fee: 0,
      status: 'Successful',
      timestamp: now.toISOString(),
      displayDate: formatDisplayDate(now),
      receiptDate: formatReceiptDate(now),
      recipientName: 'EaseMoni Credit',
      recipientBank: 'OPay Loan Center',
      recipientAccount: 'LOAN-REPAY',
      senderName: state.userProfile.fullName,
      senderBank: 'OPay',
      senderAccount: state.userProfile.maskedPhone,
      category: 'Loan',
      transactionNo: `26${generateIdNumber(22)}`,
      sessionId: `10000426${generateIdNumber(22)}`,
    };
    updateState((prev) => ({
      ...prev,
      ...updated,
      loans: prev.loans.map((l) => (l.id === loanId ? { ...l, remainingDue: 0, status: 'Repaid' } : l)),
      transactions: [tx, ...prev.transactions],
    }));
    return { ok: true };
  };

  const addLinkedAccount: BankContextValue['addLinkedAccount'] = (bankName, accountMask, type) => {
    const item: LinkedExternalAccount = {
      id: `ext-${Date.now()}`,
      bankName,
      accountMask,
      holderName: state.userProfile.fullName,
      type,
    };
    updateState((prev) => ({ ...prev, linkedAccounts: [item, ...prev.linkedAccounts] }));
  };

  const editBeneficiaryNickname: BankContextValue['editBeneficiaryNickname'] = (accountNumber, bankName, nickname) => {
    updateState((prev) => ({
      ...prev,
      beneficiaries: prev.beneficiaries.map((b) =>
        b.accountNumber === accountNumber && b.bankName === bankName ? { ...b, nickname } : b
      ),
    }));
  };

  const updateSecurityPin = (newPin: string) => {
    updateState((prev) => ({ ...prev, securityPin: newPin }));
  };

  const toggleBiometrics = () => {
    updateState((prev) => ({ ...prev, biometricsEnabled: !prev.biometricsEnabled }));
  };

  const upgradeTier = () => {
    updateState((prev) => ({
      ...prev,
      userProfile: {
        ...prev.userProfile,
        tier: 'Tier 3',
        dailyLimit: 5000000,
        maxBalance: 999999999,
      },
    }));
  };

  const updateAvatar = (avatarUrl: string | undefined) => {
    updateState((prev) => ({
      ...prev,
      userProfile: {
        ...prev.userProfile,
        avatarUrl,
      },
    }));
  };

  const markNotificationsRead = () => {
    updateState((prev) => ({ ...prev, unreadNotifications: 0 }));
  };

  const deleteTransaction = (transactionId: string) => {
    updateState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== transactionId),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    setHistory([{ type: 'tab', tab: 'home' }]);
  };

  return (
    <BankContext.Provider
      value={{
        state,
        currentScreen,
        navigate,
        goBack,
        toggleHideBalance,
        resolveAccountName,
        executeTransfer,
        addCustomBank,
        addMoney,
        moveOWealth,
        buyAirtimeOrData,
        payBill,
        claimVoucher,
        dailyCheckIn,
        toggleCardFreeze,
        toggleCardChannel,
        createVirtualCard,
        addSavingsGoal,
        topUpSavingsGoal,
        applyForLoan,
        repayLoan,
        addLinkedAccount,
        editBeneficiaryNickname,
        updateSecurityPin,
        toggleBiometrics,
        upgradeTier,
        updateAvatar,
        markNotificationsRead,
        deleteTransaction,
        resetDemoData,
      }}
    >
      {children}
    </BankContext.Provider>
  );
};

export function useBank() {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error('useBank must be used inside BankProvider');
  return ctx;
}
