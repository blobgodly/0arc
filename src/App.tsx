/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { Header } from './components/layout/Header';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { QuickAddModal } from './components/common/QuickAddModal';
import { ToastContainer } from './components/common/ToastContainer';
import { OverviewView } from './components/overview/OverviewView';
import { ToolsView } from './components/tools/ToolsView';
import { NotesView } from './components/notes/NotesView';
import { WatchlistView } from './components/watchlist/WatchlistView';
import { PasswordsView } from './components/passwords/PasswordsView';
import { FavoritesView } from './components/unified/FavoritesView';
import { SettingsView } from './components/settings/SettingsView';

const MainContent: React.FC = () => {
  const { activeTab } = useArchive();

  const renderActiveView = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewView />;
      case 'favorites':
        return <FavoritesView />;
      case 'tools':
        return <ToolsView />;
      case 'notes':
        return <NotesView />;
      case 'watchlist':
        return <WatchlistView />;
      case 'passwords':
        return <PasswordsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col md:flex-row w-full bg-[#0d0e11] text-[#eceef2] overflow-hidden selection:bg-[#eceef2]/15 selection:text-white pt-[env(safe-area-inset-top)]">
      {/* Archival Workspace Sidebar (desktop) */}
      <Sidebar />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <Header />

        <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 md:p-8 max-w-[1440px] w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* Bottom tab bar (phones) */}
      <MobileNav />

      {/* Modals & Overlays */}
      <GlobalSearchModal />
      <QuickAddModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ArchiveProvider>
      <MainContent />
    </ArchiveProvider>
  );
}
