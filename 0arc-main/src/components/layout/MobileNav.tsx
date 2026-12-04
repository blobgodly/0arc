import React from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { NavigationTab } from '../../types';
import { LayoutDashboard, Wrench, FileText, Film, KeyRound, Star, Settings } from 'lucide-react';

const NAV_ITEMS: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Home', icon: <LayoutDashboard className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'tools', label: 'Tools', icon: <Wrench className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'notes', label: 'Notes', icon: <FileText className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'watchlist', label: 'Watchlist', icon: <Film className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'passwords', label: 'Keys', icon: <KeyRound className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'favorites', label: 'Saved', icon: <Star className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" strokeWidth={1.5} /> },
];

/** Bottom tab bar shown on phones only; the workspace sidebar takes over from md upwards. */
export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab } = useArchive();

  return (
    <nav
      className="md:hidden shrink-0 w-full z-40 border-t border-[#eceef2]/[0.08] bg-[#101115]/95 pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <div className="flex items-stretch h-16">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-1 text-[11px] leading-none transition-colors duration-150 ${
                isActive ? 'text-[#eceef2] font-medium' : 'text-[#717886] active:text-[#9da3af]'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded-sm bg-[#d99b38]" />
              )}
              {item.icon}
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
