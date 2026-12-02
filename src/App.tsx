/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  CreditCard,
  Gift,
  Home,
  Landmark,
  LineChart,
  Plus,
  ReceiptText,
  UserRound,
} from 'lucide-react';
import { BankProvider, useBank } from './context/BankContext';
import { OPayWordmark } from './components/OPayLogo';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';
import { ReceiptScreen } from './components/ReceiptScreen';
import { TransferSuccessScreen } from './components/TransferSuccessScreen';
import { CardsPage } from './pages/CardsPage';
import { HomePage } from './pages/HomePage';
import { MePage } from './pages/MePage';
import { RewardsPage } from './pages/RewardsPage';
import {
  AccountLimitsPage,
  AddMoneyPage,
  AirtimeDataPage,
  BankCardsAccountsPage,
  BillsPage,
  InvitationPage,
  LoanPage,
  OJuniorPage,
  PayMeQRPage,
  SecurityCenterPage,
  SmartAssistantPage,
  USSDPage,
} from './pages/ServicesPages';
import { TransactionsPage } from './pages/TransactionsPage';
import { TransferBankPage } from './pages/TransferBankPage';
import { WealthPage } from './pages/WealthPage';
import { MainTab } from './types/bank';

const NAV_TABS: { id: MainTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'wealth', label: 'Wealth', icon: LineChart },
  { id: 'cards', label: 'Cards', icon: CreditCard },
  { id: 'me', label: 'Me', icon: UserRound },
];

const AppRouter: React.FC = () => {
  const { state, currentScreen, navigate } = useBank();

  const renderScreen = () => {
    switch (currentScreen.type) {
      case 'tab':
        switch (currentScreen.tab) {
          case 'home':
            return <HomePage />;
          case 'rewards':
            return <RewardsPage />;
          case 'wealth':
            return <WealthPage />;
          case 'cards':
            return <CardsPage />;
          case 'me':
            return <MePage />;
        }
      case 'to-bank':
        return <TransferBankPage mode="bank" prefill={currentScreen.prefill} />;
      case 'to-opay':
        return (
          <TransferBankPage
            mode="opay"
            prefill={
              currentScreen.prefill
                ? { ...currentScreen.prefill, bankId: 'opay' }
                : undefined
            }
          />
        );
      case 'transactions':
        return <TransactionsPage initialType={currentScreen.filterType} />;
      case 'airtime-data':
        return <AirtimeDataPage initialMode={currentScreen.initialMode} />;
      case 'bills':
        return <BillsPage initialCategory={currentScreen.category} />;
      case 'add-money':
        return <AddMoneyPage />;
      case 'pay-me':
        return <PayMeQRPage initialMode={currentScreen.mode} />;
      case 'loan':
        return <LoanPage />;
      case 'account-limits':
        return <AccountLimitsPage />;
      case 'security-center':
        return <SecurityCenterPage />;
      case 'bank-cards-accounts':
        return <BankCardsAccountsPage />;
      case 'smart-assistant':
        return <SmartAssistantPage initialTopic={currentScreen.initialTopic} />;
      case 'ojunior':
        return <OJuniorPage />;
      case 'ussd':
        return <USSDPage />;
      case 'invitation':
        return <InvitationPage />;
      case 'transfer-success':
        return <TransferSuccessScreen transactionId={currentScreen.transactionId} />;
      case 'receipt':
        return <ReceiptScreen transactionId={currentScreen.transactionId} />;
    }
  };

  const isMainTab = currentScreen.type === 'tab';
  const activeTab = currentScreen.type === 'tab' ? currentScreen.tab : null;

  if (!isMainTab) {
    return (
      <>
        <OfflineIndicator />
        {renderScreen()}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col lg:flex-row max-w-7xl mx-auto">
      <OfflineIndicator />

      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-white border-r border-gray-100 p-5">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <OPayWordmark size="md" />
          </div>

          <nav className="space-y-1">
            {NAV_TABS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate({ type: 'tab', tab: item.id })}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E7F8F1] text-[#00B876]'
                      : 'text-gray-600 hover:bg-[#F4F5F7] hover:text-[#111827]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'me' && state.unreadNotifications > 0 && (
                    <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-gray-100 space-y-2">
            <p className="px-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Quick Actions
            </p>
            <button
              onClick={() => navigate({ type: 'to-bank' })}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#111827] hover:bg-[#F4F5F7] cursor-pointer"
            >
              <Landmark className="w-4 h-4 text-[#00B876]" />
              <span>Transfer to Bank</span>
            </button>
            <button
              onClick={() => navigate({ type: 'add-money' })}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#111827] hover:bg-[#F4F5F7] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#00B876]" />
              <span>Add Money</span>
            </button>
            <button
              onClick={() => navigate({ type: 'transactions' })}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#111827] hover:bg-[#F4F5F7] cursor-pointer"
            >
              <ReceiptText className="w-4 h-4 text-[#00B876]" />
              <span>Transactions</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <PWAInstallButton variant="sidebar" />
          <p className="text-[11px] text-gray-400 text-center">
            Licensed by CBN · Insured by NDIC
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 pt-3 pb-24 lg:px-8 lg:py-6">
        {renderScreen()}
      </main>

      {/* Mobile Fixed Bottom 5-Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-100 pb-safe"
        aria-label="Primary Navigation"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
          {NAV_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate({ type: 'tab', tab: item.id })}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                  isActive ? 'text-[#00B876]' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.id === 'me' && state.unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full bg-[#EF4444]" />
                  )}
                </div>
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <BankProvider>
      <AppRouter />
    </BankProvider>
  );
}
