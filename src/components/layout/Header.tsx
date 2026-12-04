import React from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { Search, Plus } from 'lucide-react';

export const Header: React.FC = () => {
  const { activeTab, openSearchModal, openQuickAdd } = useArchive();

  const sectionTitles: Record<string, string> = {
    overview: 'Overview',
    favorites: 'Favorites',
    tools: 'Tools & Resources',
    notes: 'Notes',
    watchlist: 'Watchlist',
    passwords: 'Passwords',
    settings: 'Settings',
  };

  const title = sectionTitles[activeTab] || 'Archive';

  return (
    <header className="h-14 shrink-0 border-b border-[#eceef2]/[0.08] bg-[#101115]/95 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 select-none">
      {/* Left: Section Context */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="inline-flex md:hidden items-center gap-2 text-sm font-medium text-[#9da3af] shrink-0">
          <span>0arc</span>
          <span className="text-[#717886]">/</span>
        </span>
        <span className="text-sm font-medium text-[#eceef2] truncate">{title}</span>
      </div>

      {/* Middle: Command Search */}
      <button
        type="button"
        onClick={openSearchModal}
        className="hidden sm:flex items-center justify-between gap-3 h-9 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] hover:border-[#eceef2]/[0.16] text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150 text-xs max-w-sm w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="w-4 h-4 text-[#717886] shrink-0" strokeWidth={1.5} />
          <span className="truncate">Search archive</span>
        </span>
        <kbd className="kbd-shortcut shrink-0">⌘K</kbd>
      </button>

      {/* Right: Primary Action */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={openSearchModal}
          className="sm:hidden h-9 w-9 flex items-center justify-center text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
          aria-label="Search archive"
        >
          <Search className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={() => openQuickAdd(activeTab === 'passwords' ? 'passwords' : undefined)}
          className="h-9 flex items-center gap-2 px-3.5 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium transition-colors duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/40"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>New Entry</span>
        </button>
      </div>
    </header>
  );
};
