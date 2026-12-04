import React from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { NavigationTab } from '../../types';
import {
  LayoutDashboard,
  Wrench,
  FileText,
  Film,
  KeyRound,
  Star,
  Settings,
  Lock,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    tools,
    notes,
    media,
    passwordCount,
    hasPasswordLock,
    isPasswordVaultUnlocked,
    openSearchModal,
    openQuickAdd,
  } = useArchive();

  const favoritesCount =
    tools.filter((t) => t.isFavorite).length +
    notes.filter((n) => n.isFavorite).length +
    media.filter((m) => m.isFavorite).length;

  const totalCount = tools.length + notes.length + media.length + passwordCount;

  const archiveItems: {
    id: NavigationTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
    locked?: boolean;
  }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" strokeWidth={1.5} />,
      count: totalCount,
    },
    {
      id: 'tools',
      label: 'Tools',
      icon: <Wrench className="w-4 h-4" strokeWidth={1.5} />,
      count: tools.length,
    },
    {
      id: 'notes',
      label: 'Notes',
      icon: <FileText className="w-4 h-4" strokeWidth={1.5} />,
      count: notes.length,
    },
    {
      id: 'watchlist',
      label: 'Watchlist',
      icon: <Film className="w-4 h-4" strokeWidth={1.5} />,
      count: media.length,
    },
    {
      id: 'passwords',
      label: 'Passwords',
      icon: <KeyRound className="w-4 h-4" strokeWidth={1.5} />,
      count: passwordCount,
      locked: hasPasswordLock && !isPasswordVaultUnlocked,
    },
  ];

  const libraryItems: {
    id: NavigationTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'favorites',
      label: 'Favorites',
      icon: <Star className="w-4 h-4" strokeWidth={1.5} />,
      count: favoritesCount,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" strokeWidth={1.5} />,
    },
  ];

  const renderNavRow = (item: {
    id: NavigationTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
    locked?: boolean;
  }) => {
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveTab(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`w-full h-9 px-3 rounded-lg flex items-center justify-between gap-2 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25 ${
          isActive
            ? 'bg-[#1b1e25] text-[#eceef2] font-medium border border-[#eceef2]/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
            : 'text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.04] border border-transparent'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-4 h-4 flex items-center justify-center shrink-0 ${
              isActive ? 'text-[#eceef2]' : 'text-[#717886]'
            }`}
          >
            {item.icon}
          </span>
          <span className="truncate whitespace-nowrap">{item.label}</span>
        </span>

        <span className="flex items-center gap-1.5 shrink-0">
          {item.locked && <Lock className="w-3 h-3 text-[#d99b38]" strokeWidth={1.5} />}
          {typeof item.count === 'number' && (
            <span
              className={`font-mono text-xs tabular-nums ${
                isActive ? 'text-[#9da3af]' : 'text-[#717886]'
              }`}
            >
              {item.count}
            </span>
          )}
        </span>
      </button>
    );
  };

  return (
    <aside className="hidden md:flex w-60 shrink-0 bg-[#101115] border-r border-[#eceef2]/[0.08] flex-col justify-between p-4 select-none z-30">
      <div>
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className="w-full px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left hover:bg-[#eceef2]/[0.04] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <span className="text-base font-medium tracking-tight text-[#eceef2]">0arc</span>
          <span className="text-[11px] font-mono text-[#717886]">Local</span>
        </button>

        {/* Archive Navigation */}
        <div className="mt-6">
          <p className="px-3 mb-2 text-xs font-medium text-[#717886]">Archive</p>
          <nav className="flex flex-col gap-1" aria-label="Archive sections">
            {archiveItems.map(renderNavRow)}
          </nav>
        </div>

        {/* Library Navigation */}
        <div className="mt-6">
          <p className="px-3 mb-2 text-xs font-medium text-[#717886]">Library</p>
          <nav className="flex flex-col gap-1" aria-label="Library sections">
            {libraryItems.map(renderNavRow)}
          </nav>
        </div>
      </div>

      {/* Bottom Keyboard Shortcuts */}
      <div className="pt-4 border-t border-[#eceef2]/[0.08] space-y-1">
        <button
          type="button"
          onClick={openSearchModal}
          className="w-full h-8 px-2.5 rounded-lg flex items-center justify-between text-xs text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.04] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <span>Quick search</span>
          <kbd className="kbd-shortcut">⌘K</kbd>
        </button>
        <button
          type="button"
          onClick={() => openQuickAdd(activeTab === 'passwords' ? 'passwords' : undefined)}
          className="w-full h-8 px-2.5 rounded-lg flex items-center justify-between text-xs text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.04] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <span>New entry</span>
          <kbd className="kbd-shortcut">C</kbd>
        </button>
      </div>
    </aside>
  );
};
