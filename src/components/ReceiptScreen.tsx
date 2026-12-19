import React, { useState } from 'react';
import { ChevronLeft, Check, FileText, Image as ImageIcon, Sparkles, Trash2, X } from 'lucide-react';
import { useBank } from '../context/BankContext';
import { formatNaira } from '../data/banks';
import { ReceiptThemeId } from '../types/bank';
import { OPayWordmark } from './OPayLogo';

interface ReceiptScreenProps {
  transactionId: string;
}

const THEMES: {
  id: ReceiptThemeId;
  label: string;
  bg: string;
  accent: string;
  badgeText: string;
  banner?: string;
}[] = [
  { id: 'default', label: 'Default', bg: '#FFFFFF', accent: '#00B876', badgeText: 'OPay' },
  { id: 'chop-life', label: 'Chop Life', bg: '#F0FDF4', accent: '#16A34A', badgeText: 'Chop Life', banner: 'Chop Life Enjoyment!' },
  { id: 'urgent-2k', label: 'Urgent 2k', bg: '#EFF6FF', accent: '#1D4ED8', badgeText: 'Urgent 2k', banner: 'Urgent 2k Cleared!' },
  { id: 'christmas', label: 'Christmas', bg: '#FEF2F2', accent: '#DC2626', badgeText: 'Festive', banner: 'Season Greetings!' },
  { id: 'ramadan', label: 'Ramadan', bg: '#ECFDF5', accent: '#047857', badgeText: 'Ramadan', banner: 'Ramadan Kareem!' },
];

export const ReceiptScreen: React.FC<ReceiptScreenProps> = ({ transactionId }) => {
  const { state, goBack, deleteTransaction } = useBank();
  const [selectedTheme, setSelectedTheme] = useState<ReceiptThemeId>('default');
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tx = state.transactions.find((t) => t.id === transactionId) || state.transactions[0];
  const theme = THEMES.find((t) => t.id === selectedTheme) || THEMES[0];

  if (!tx) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex flex-col">
        <header className="sticky top-0 z-30 bg-[#F4F5F7]/95 backdrop-blur-md px-4 h-14 flex items-center justify-between">
          <button
            onClick={goBack}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-[#111827] hover:bg-black/5 rounded-full cursor-pointer"
            aria-label="Go back"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-base font-display font-bold text-[#111827]">Share Receipt</h1>
          <div className="w-10" />
        </header>
        <div className="flex-1 flex items-center justify-center px-6 text-center">
          <p className="text-sm text-gray-500">This transaction is no longer in your history.</p>
        </div>
      </div>
    );
  }

  const handleShareAsImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle diagonal watermark
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
    ctx.font = 'bold 34px sans-serif';
    for (let y = 80; y < 1100; y += 160) {
      for (let x = -40; x < 900; x += 220) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.35);
        ctx.fillText('OPay', 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();

    // Header
    ctx.fillStyle = '#00B876';
    ctx.beginPath();
    ctx.arc(92, 92, 22, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#00B876';
    ctx.stroke();
    ctx.fillStyle = '#1D1B54';
    ctx.fillRect(62, 86, 24, 12);
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('Pay', 124, 106);

    ctx.fillStyle = '#374151';
    ctx.font = '600 28px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Transaction Receipt', 830, 102);

    // Amount
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(formatNaira(tx.amount), 450, 220);

    ctx.fillStyle = '#111827';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(tx.status, 450, 270);

    ctx.fillStyle = '#6B7280';
    ctx.font = '22px sans-serif';
    ctx.fillText(tx.receiptDate, 450, 315);

    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 360);
    ctx.lineTo(840, 360);
    ctx.stroke();

    const rows = [
      ['Recipient Details', tx.recipientName || tx.title, `${tx.recipientBank || 'OPay'} | ${tx.recipientAccount || ''}`],
      ['Sender Details', tx.senderName || state.userProfile.fullName, `${tx.senderBank || 'OPay'} | ${tx.senderAccount || state.userProfile.maskedPhone}`],
      ['Transaction No.', tx.transactionNo, ''],
      ['Session ID', tx.sessionId, ''],
    ];

    let curY = 430;
    rows.forEach(([label, primary, secondary]) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6B7280';
      ctx.font = '24px sans-serif';
      ctx.fillText(label, 60, curY);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#111827';
      ctx.font = '600 24px sans-serif';
      ctx.fillText(primary, 840, curY);
      if (secondary) {
        ctx.fillStyle = '#6B7280';
        ctx.font = '22px sans-serif';
        ctx.fillText(secondary, 840, curY + 34);
        curY += 105;
      } else {
        curY += 80;
      }
    });

    ctx.strokeStyle = '#E5E7EB';
    ctx.beginPath();
    ctx.moveTo(60, curY + 10);
    ctx.lineTo(840, curY + 10);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6B7280';
    ctx.font = '18px sans-serif';
    ctx.fillText('OPay is licensed by the Central Bank of Nigeria and insured by the NDIC.', 60, curY + 60);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `OPay-Receipt-${tx.transactionNo.slice(-8)}.png`;
    a.click();
    setDownloadMsg('Receipt image saved to device');
    setTimeout(() => setDownloadMsg(null), 2600);
  };

  const handleShareAsPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F4F5F7]/95 backdrop-blur-md px-4 h-14 flex items-center justify-between">
        <button
          onClick={goBack}
          className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-[#111827] hover:bg-black/5 rounded-full cursor-pointer"
          aria-label="Go back"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-base font-display font-bold text-[#111827]">Share Receipt</h1>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-gray-400 opacity-0 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded-full"
          aria-label="Delete transaction"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 px-4 pb-6 max-w-xl w-full mx-auto flex flex-col justify-between gap-5">
        {/* Scalloped Receipt Paper */}
        <div id="printable-receipt" className="relative shadow-sm rounded-sm overflow-hidden" style={{ backgroundColor: theme.bg }}>
          <div className="h-3 w-full receipt-scallop-top" />

          {/* Diagonal subtle watermark pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035] select-none overflow-hidden flex flex-wrap gap-12 p-6 rotate-[-18deg] scale-125"
            aria-hidden="true"
          >
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="text-xl font-display font-extrabold tracking-tight text-gray-900">
                OPay
              </span>
            ))}
          </div>

          <div className="relative z-10 px-5 sm:px-7 py-5">
            {theme.banner && (
              <div
                className="mb-4 rounded-xl px-3.5 py-2 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                style={{ backgroundColor: theme.accent }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{theme.banner}</span>
              </div>
            )}

            {/* Header Row */}
            <div className="flex items-center justify-between mb-6">
              <OPayWordmark size="md" />
              <span className="text-sm font-medium text-gray-700">Transaction Receipt</span>
            </div>

            {/* Amount & Status */}
            <div className="text-center pb-6 border-b border-dashed border-gray-200">
              <p
                className="text-3xl font-display font-extrabold tabular-nums tracking-tight"
                style={{ color: theme.accent }}
              >
                {formatNaira(tx.amount)}
              </p>
              <p className="mt-1.5 text-base font-semibold text-[#111827]">{tx.status}</p>
              <p className="mt-1 text-xs text-gray-500 tabular-nums">{tx.receiptDate}</p>
            </div>

            {/* Details Rows */}
            <div className="py-5 space-y-4 text-sm border-b border-dashed border-gray-200">
              <div className="flex items-start justify-between gap-4">
                <span className="text-gray-500 shrink-0">Recipient Details</span>
                <div className="text-right">
                  <p className="font-semibold text-[#111827] uppercase">{tx.recipientName || tx.title}</p>
                  {(tx.recipientBank || tx.recipientAccount) && (
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      {tx.recipientBank} | {tx.recipientAccount}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-gray-500 shrink-0">Sender Details</span>
                <div className="text-right">
                  <p className="font-semibold text-[#111827] uppercase">
                    {tx.senderName || state.userProfile.fullName}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                    {tx.senderBank || 'OPay'} | {tx.senderAccount || state.userProfile.maskedPhone}
                  </p>
                </div>
              </div>

              {tx.remark && (
                <div className="flex items-start justify-between gap-4">
                  <span className="text-gray-500 shrink-0">Remark</span>
                  <span className="text-right font-medium text-[#111827]">{tx.remark}</span>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <span className="text-gray-500 shrink-0">Transaction No.</span>
                <span className="text-right font-mono-num text-xs text-[#111827] break-all">
                  {tx.transactionNo}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-gray-500 shrink-0">Session ID</span>
                <span className="text-right font-mono-num text-xs text-[#111827] break-all">
                  {tx.sessionId}
                </span>
              </div>
            </div>

            {/* CBN / NDIC Footer */}
            <p className="pt-4 text-[11px] leading-relaxed text-gray-500">
              Enjoy a better life with OPay. Get free transfers, withdrawals, bill payments, instant loans,
              and good annual interest On your savings. OPay is licensed by the Central Bank of Nigeria and
              insured by the NDIC.
            </p>
          </div>

          <div className="h-3 w-full receipt-scallop-bottom" />
        </div>

        {downloadMsg && (
          <div className="flex items-center justify-center gap-2 rounded-xl bg-[#1D1B54] text-white py-2.5 px-4 text-xs font-medium shadow-md">
            <Check className="w-4 h-4 text-[#00B876]" />
            <span>{downloadMsg}</span>
          </div>
        )}

        {/* Receipt Theme Picker Strip */}
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-2">
            {THEMES.map((item) => {
              const active = selectedTheme === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedTheme(item.id)}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div
                    className={`w-full aspect-square rounded-xl flex items-center justify-center border-2 transition-all ${
                      active ? 'border-[#00B876] shadow-sm scale-[1.03]' : 'border-transparent bg-white'
                    }`}
                    style={{ backgroundColor: item.id === 'default' ? '#FFFFFF' : item.bg }}
                  >
                    {item.id === 'default' ? (
                      <OPayWordmark size="sm" />
                    ) : (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-md text-white text-center leading-tight"
                        style={{ backgroundColor: item.accent }}
                      >
                        {item.badgeText}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] whitespace-nowrap ${
                      active ? 'font-semibold text-[#00B876]' : 'text-gray-600'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Share Actions */}
          <div className="bg-white rounded-2xl grid grid-cols-2 divide-x divide-gray-100 shadow-2xs overflow-hidden">
            <button
              onClick={handleShareAsImage}
              className="flex items-center justify-center gap-2 py-3.5 text-sm font-semibold text-[#00B876] hover:bg-[#E7F8F1]/50 transition-colors min-h-[48px] cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Share as image</span>
            </button>
            <button
              onClick={handleShareAsPDF}
              className="flex items-center justify-center gap-2 py-3.5 text-sm font-semibold text-[#00B876] hover:bg-[#E7F8F1]/50 transition-colors min-h-[48px] cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Share as PDF</span>
            </button>
          </div>
        </div>
      </main>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#111827]">
                Delete Transaction?
              </h3>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
                aria-label="Close delete dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              This removes the record from your transaction history only. Your account balance will not change.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-11 rounded-full bg-[#F4F5F7] hover:bg-gray-200 text-gray-700 font-semibold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTransaction(tx.id);
                  setConfirmDelete(false);
                  goBack();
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
