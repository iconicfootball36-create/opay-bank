import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  Download,
  FileText,
  Percent,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { Transaction, TransactionStatus, TransactionType } from '../types/bank';

interface TransactionsPageProps {
  initialType?: TransactionType | 'all';
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ initialType = 'all' }) => {
  const { state, navigate, goBack, deleteTransaction } = useBank();

  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>(initialType);
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>('all');
  const [monthFilter, setMonthFilter] = useState<'all' | '2026-12' | '2026-11'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    return state.transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (monthFilter !== 'all' && !tx.timestamp.startsWith(monthFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          tx.title.toLowerCase().includes(q) ||
          (tx.recipientName || '').toLowerCase().includes(q) ||
          (tx.recipientBank || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [state.transactions, typeFilter, statusFilter, monthFilter, searchQuery]);

  const totals = useMemo(() => {
    let incoming = 0;
    let outgoing = 0;
    filtered.forEach((tx) => {
      if (tx.direction === 'in') incoming += tx.amount;
      else outgoing += tx.amount;
    });
    return { incoming, outgoing };
  }, [filtered]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    filtered
      .filter((t) => t.direction === 'out')
      .forEach((t) => {
        const cat = t.category || t.type;
        map[cat] = (map[cat] || 0) + t.amount;
      });
    const totalOut = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount, pct: Math.round((amount / totalOut) * 100) }))
      .sort((a, b) => b.amount - a.amount);
  }, [filtered]);

  const handleDownloadCSV = () => {
    const headers = ['Date', 'Title', 'Type', 'Direction', 'Amount (NGN)', 'Status', 'Transaction No'];
    const rows = filtered.map((t) => [
      t.receiptDate,
      `"${t.title.replace(/"/g, '""')}"`,
      t.type,
      t.direction,
      t.amount.toFixed(2),
      t.status,
      t.transactionNo,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OPay-Account-Statement.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderTxIcon = (tx: Transaction) => {
    if (tx.type === 'owealth') {
      return (
        <div className="w-10 h-10 rounded-full bg-[#F3E8FF] text-[#7E22CE] flex items-center justify-center shrink-0">
          <Percent className="w-4 h-4" />
        </div>
      );
    }
    if (tx.type === 'airtime' || tx.type === 'data') {
      return (
        <div className="w-10 h-10 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
          <Smartphone className="w-4 h-4" />
        </div>
      );
    }
    if (tx.type === 'bonus') {
      return (
        <div className="w-10 h-10 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-full bg-[#E7F8F1] text-[#00B876] flex items-center justify-center shrink-0">
        {tx.direction === 'in' ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <button
          onClick={goBack}
          className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-[#111827] hover:bg-gray-100 rounded-full cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-base font-display font-bold text-[#111827]">Transactions</h1>
        <button
          onClick={handleDownloadCSV}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#00B876] hover:text-[#008C5A] min-h-[44px] px-1 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download</span>
        </button>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-4 space-y-3.5">
        {/* Filter Row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as TransactionType | 'all')}
              className="w-full h-11 appearance-none rounded-xl bg-white px-4 pr-8 text-xs font-medium text-[#111827] shadow-2xs focus:outline-none cursor-pointer"
              aria-label="Filter by transaction type"
            >
              <option value="all">All Types</option>
              <option value="transfer">Transfers</option>
              <option value="airtime">Airtime</option>
              <option value="data">Data</option>
              <option value="bills">Bills</option>
              <option value="owealth">OWealth</option>
              <option value="bonus">Bonus</option>
              <option value="deposit">Deposits</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative flex-1">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TransactionStatus | 'all')}
              className="w-full h-11 appearance-none rounded-xl bg-white px-4 pr-8 text-xs font-medium text-[#111827] shadow-2xs focus:outline-none cursor-pointer"
              aria-label="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="Successful">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            onClick={() => setShowSearch((v) => !v)}
            className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-2xs transition-colors cursor-pointer ${
              showSearch ? 'bg-[#00B876] text-white' : 'bg-white text-[#111827]'
            }`}
            aria-label="Toggle search"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {showSearch && (
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recipient, bank, or description..."
            className="w-full h-11 rounded-xl bg-white px-4 text-xs shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#00B876]"
          />
        )}

        {/* Transactions Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs">
          {/* Month & In/Out Summary + Analysis Button */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-gray-100">
            <div>
              <div className="relative inline-block">
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value as 'all' | '2026-12' | '2026-11')}
                  className="appearance-none bg-transparent pr-5 text-base font-display font-bold text-[#111827] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Months</option>
                  <option value="2026-12">Dec 2026</option>
                  <option value="2026-11">Nov 2026</option>
                </select>
                <ChevronDown className="w-4 h-4 text-gray-600 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-gray-500 tabular-nums">
                <span>
                  In: <strong className="text-[#111827] font-semibold">{formatNaira(totals.incoming)}</strong>
                </span>
                <span>
                  Out: <strong className="text-[#111827] font-semibold">{formatNaira(totals.outgoing)}</strong>
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowAnalysis(true)}
              className="px-4 py-1.5 rounded-full bg-[#00B876] hover:bg-[#00A368] text-white text-xs font-semibold min-h-[34px] shrink-0 cursor-pointer"
            >
              Analysis
            </button>
          </div>

          {/* Transaction List */}
          <div className="divide-y divide-gray-100">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="relative w-full py-3.5 flex items-center justify-between gap-2 hover:bg-gray-50/80 rounded-xl px-1 transition-colors"
              >
                <button
                  onClick={() => navigate({ type: 'receipt', transactionId: tx.id })}
                  className="flex-1 flex items-center justify-between gap-3 text-left min-w-0 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderTxIcon(tx)}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111827] truncate">{tx.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5 tabular-nums">{tx.displayDate}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-display font-bold tabular-nums ${
                        tx.direction === 'in' ? 'text-[#00B876]' : 'text-[#111827]'
                      }`}
                    >
                      {tx.direction === 'in' ? '+' : '-'}
                      {formatNaira(tx.amount)}
                    </p>
                    <span className="inline-block mt-0.5 rounded bg-[#E7F8F1] px-1.5 py-0.5 text-[10px] font-medium text-[#008C5A]">
                      {tx.status}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPendingDelete(tx);
                  }}
                  className="absolute -right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-gray-400 opacity-0 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  aria-label={`Delete ${tx.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-gray-400">
                No transactions match your filter
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Analysis Modal */}
      {showAnalysis && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-display font-bold text-[#111827]">Spending Analysis</h3>
              <button
                onClick={() => setShowAnalysis(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="rounded-2xl bg-[#E7F8F1] p-3.5">
                <p className="text-xs text-[#008C5A]">Total Inflow</p>
                <p className="text-lg font-display font-bold text-[#111827] tabular-nums mt-1">
                  {formatNaira(totals.incoming)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F5F7] p-3.5">
                <p className="text-xs text-gray-500">Total Outflow</p>
                <p className="text-lg font-display font-bold text-[#111827] tabular-nums mt-1">
                  {formatNaira(totals.outgoing)}
                </p>
              </div>
            </div>

            <p className="text-xs font-semibold text-gray-600 mb-3">Outflow Breakdown</p>
            <div className="space-y-3">
              {categoryBreakdown.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[#111827]">{item.name}</span>
                    <span className="font-semibold text-gray-700 tabular-nums">
                      {formatNaira(item.amount)} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#00B876]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
              {categoryBreakdown.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">No outflow recorded yet</p>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#111827]">
                Delete Transaction?
              </h3>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
                aria-label="Close delete dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F4F5F7] p-3.5 space-y-1">
              <p className="text-sm font-semibold text-[#111827] truncate">
                {pendingDelete.title}
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="tabular-nums">{pendingDelete.displayDate}</span>
                <span className="font-bold text-[#111827] tabular-nums">
                  {pendingDelete.direction === 'in' ? '+' : '-'}
                  {formatNaira(pendingDelete.amount)}
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              This removes the record from your transaction history only. Your account balance will not change.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-11 rounded-full bg-[#F4F5F7] hover:bg-gray-200 text-gray-700 font-semibold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTransaction(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="h-11 rounded-full bg-red-600 hover:bg-red-700 text-white font-semibold text-sm cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
