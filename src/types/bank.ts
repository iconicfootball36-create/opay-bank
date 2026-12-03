export type MainTab = 'home' | 'rewards' | 'wealth' | 'cards' | 'me';

export type AppScreen =
  | { type: 'tab'; tab: MainTab }
  | { type: 'to-bank'; prefill?: { accountNumber: string; bankId: string; accountName: string } }
  | { type: 'to-opay'; prefill?: { accountNumber: string; accountName: string } }
  | { type: 'transactions'; filterType?: TransactionType | 'all' }
  | { type: 'airtime-data'; initialMode?: 'airtime' | 'data' }
  | { type: 'bills'; category?: 'betting' | 'tv' | 'electricity' | 'more' }
  | { type: 'add-money' }
  | { type: 'pay-me'; mode?: 'receive' | 'scan' }
  | { type: 'loan' }
  | { type: 'account-limits' }
  | { type: 'security-center' }
  | { type: 'bank-cards-accounts' }
  | { type: 'smart-assistant'; initialTopic?: string }
  | { type: 'ojunior' }
  | { type: 'ussd' }
  | { type: 'invitation' }
  | { type: 'transfer-success'; transactionId: string }
  | { type: 'receipt'; transactionId: string };

export interface Bank {
  id: string;
  name: string;
  shortName: string;
  code: string;
  color: string;
  textColor: string;
  frequent?: boolean;
  successRate: number;
  category: 'commercial' | 'fintech' | 'mfb';
  isCustom?: boolean;
}

export type TransactionType =
  | 'transfer'
  | 'airtime'
  | 'data'
  | 'owealth'
  | 'bills'
  | 'bonus'
  | 'deposit'
  | 'loan';

export type TransactionStatus = 'Successful' | 'Pending' | 'Failed';

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  direction: 'in' | 'out';
  amount: number;
  fee: number;
  status: TransactionStatus;
  timestamp: string; // ISO string
  displayDate: string;
  receiptDate: string;
  recipientName?: string;
  recipientBank?: string;
  recipientAccount?: string;
  senderName?: string;
  senderBank?: string;
  senderAccount?: string;
  remark?: string;
  category?: string;
  transactionNo: string;
  sessionId: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  nickname?: string;
  accountNumber: string;
  bankId: string;
  bankName: string;
  lastUsed: string;
  isConnection?: boolean;
}

export interface BankCard {
  id: string;
  label: string;
  type: 'Virtual' | 'Physical';
  scheme: 'Verve' | 'Mastercard';
  maskedNumber: string;
  fullNumber: string;
  expiry: string;
  cvv: string;
  holderName: string;
  frozen: boolean;
  onlinePayments: boolean;
  atmWithdrawals: boolean;
  monthlyLimit: number;
  spentThisMonth: number;
}

export interface LinkedExternalAccount {
  id: string;
  bankName: string;
  accountMask: string;
  holderName: string;
  type: 'Bank Card' | 'Bank Account';
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  interestRate: number;
  dueDate: string;
  planType: 'Target' | 'SafeBox' | 'Spend & Save';
}

export interface LoanRecord {
  id: string;
  productName: string;
  principal: number;
  interestRate: number;
  totalDue: number;
  remainingDue: number;
  dueDate: string;
  status: 'Active' | 'Repaid';
}

export interface Voucher {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  minSpend: number;
  category: 'airtime' | 'savings' | 'betting' | 'bills';
  claimed: boolean;
  used: boolean;
  expiresAt: string;
}

export type ReceiptThemeId = 'default' | 'chop-life' | 'urgent-2k' | 'christmas' | 'ramadan';
