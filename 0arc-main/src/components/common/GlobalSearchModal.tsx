import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { Search, X, Wrench, FileText, Film, KeyRound, ArrowRight, ExternalLink } from 'lucide-react';
import { MediaType, NavigationTab } from '../../types';

const TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

interface SearchResultItem {
  id: string;
  category: 'tool' | 'note' | 'media' | 'password';
  title: string;
  subtitle: string;
  detail?: string;
  targetTab: NavigationTab;
  url?: string;
}

export const GlobalSearchModal: React.FC = () => {
  const {
    searchModalOpen,
    closeSearchModal,
    tools,
    notes,
    media,
    passwords,
    hasPasswordLock,
    isPasswordVaultUnlocked,
    setActiveTab,
  } = useArchive();

  const [query, setQuery] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<
    'all' | 'tool' | 'note' | 'media' | 'password'
  >('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchModalOpen) {
      setQuery('');
      setActiveCategoryFilter('all');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchModalOpen]);

  const canSearchPasswords = !hasPasswordLock || isPasswordVaultUnlocked;

  const results: SearchResultItem[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: SearchResultItem[] = [];

    for (const tool of tools) {
      if (
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some((t) => t.toLowerCase().includes(q)) ||
        tool.category.toLowerCase().includes(q)
      ) {
        items.push({
          id: tool.id,
          category: 'tool',
          title: tool.title,
          subtitle: `${tool.category} · Tool`,
          detail: tool.description,
          targetTab: 'tools',
          url: tool.url,
        });
      }
    }

    for (const note of notes) {
      if (
        !q ||
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        note.category.toLowerCase().includes(q) ||
        note.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        items.push({
          id: note.id,
          category: 'note',
          title: note.title || 'Untitled Note',
          subtitle: `${note.category} · Note`,
          detail: note.content.slice(0, 90),
          targetTab: 'notes',
        });
      }
    }

    for (const m of media) {
      if (
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.notes && m.notes.toLowerCase().includes(q))
      ) {
        items.push({
          id: m.id,
          category: 'media',
          title: m.title,
          subtitle: `${TYPE_LABELS[m.type]} · ${m.genre} (${m.releaseYear})`,
          detail: m.description,
          targetTab: 'watchlist',
        });
      }
    }

    if (canSearchPasswords) {
      for (const pw of passwords) {
        if (
          !q ||
          pw.name.toLowerCase().includes(q) ||
          pw.link.toLowerCase().includes(q) ||
          (pw.username && pw.username.toLowerCase().includes(q))
        ) {
          items.push({
            id: pw.id,
            category: 'password',
            title: pw.name,
            subtitle: `Password · ${pw.link}`,
            detail: pw.username || 'Encrypted credential',
            targetTab: 'passwords',
            url: pw.link,
          });
        }
      }
    }

    const filtered =
      activeCategoryFilter === 'all'
        ? items
        : items.filter((item) => item.category === activeCategoryFilter);

    return q ? filtered : filtered.slice(0, 8);
  }, [query, activeCategoryFilter, tools, notes, media, passwords, canSearchPasswords]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeSearchModal();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelectItem(results[selectedIndex]);
      }
    }
  };

  const handleSelectItem = (item: SearchResultItem) => {
    setActiveTab(item.targetTab);
    closeSearchModal();
  };

  if (!searchModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-0 sm:pt-20 px-0 sm:px-4 bg-[#0d0e11]/85"
      onClick={closeSearchModal}
    >
      <div
        className="w-full max-w-2xl h-[100dvh] sm:h-auto sm:max-h-[80vh] bg-[#1b1e25] rounded-none sm:rounded-xl overflow-hidden flex flex-col border border-[#eceef2]/[0.14]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 h-12 border-b border-[#eceef2]/[0.08] gap-3">
          <Search className="w-4 h-4 text-[#717886] shrink-0" strokeWidth={1.5} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search tools, notes, watchlist, and passwords"
            className="w-full bg-transparent text-[#eceef2] placeholder-[#717886] text-sm focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[#717886] hover:text-[#eceef2] p-1.5 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          ) : (
            <kbd className="kbd-shortcut hidden sm:inline-flex shrink-0">esc</kbd>
          )}
        </div>

        <div className="px-4 py-2 border-b border-[#eceef2]/[0.08] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Results' },
            { id: 'tool', label: 'Tools' },
            { id: 'note', label: 'Notes' },
            { id: 'media', label: 'Watchlist' },
            { id: 'password', label: 'Passwords' },
          ].map((cat) => {
            const active = activeCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategoryFilter(cat.id as typeof activeCategoryFilter);
                  setSelectedIndex(0);
                }}
                className={`h-8 px-3 rounded-lg text-xs transition-colors duration-150 whitespace-nowrap ${
                  active
                    ? 'bg-[#eceef2]/[0.1] text-[#eceef2] font-medium border border-[#eceef2]/[0.14]'
                    : 'text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.04] border border-transparent'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2">
          {results.length === 0 ? (
            <div className="p-8 text-center text-[#717886] text-xs space-y-1">
              <p className="font-medium text-[#eceef2]">No matching items found</p>
              <p>
                {activeCategoryFilter === 'password' && !canSearchPasswords
                  ? 'Unlock the Passwords section to search saved entries'
                  : 'Try different keywords or clear category filters'}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2.5 py-1 text-[11px] font-mono text-[#717886] flex justify-between tabular-nums">
                <span>{query ? `${results.length} matches` : 'Recent entries'}</span>
                <span className="hidden sm:inline">Press ↵ to open</span>
              </div>
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const categoryIcons = {
                  tool: <Wrench className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />,
                  note: <FileText className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />,
                  media: <Film className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />,
                  password: <KeyRound className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />,
                };

                return (
                  <button
                    key={`${item.category}-${item.id}`}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full text-left p-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#eceef2]/[0.08] text-[#eceef2]'
                        : 'text-[#9da3af] hover:bg-[#eceef2]/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] flex items-center justify-center shrink-0">
                        {categoryIcons[item.category]}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#eceef2] truncate">{item.title}</span>
                          <span className="text-[11px] font-mono text-[#717886] truncate tabular-nums">
                            · {item.subtitle}
                          </span>
                        </div>
                        {item.detail && (
                          <p className="text-[11px] text-[#9da3af] line-clamp-1 mt-0.5 font-mono">
                            {item.detail}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isSelected ? (
                        <div className="flex items-center gap-1 text-[11px] font-mono text-[#eceef2]">
                          <span>Open</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </div>
                      ) : (
                        item.url && <ExternalLink className="w-3.5 h-3.5 text-[#717886]" strokeWidth={1.5} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#eceef2]/[0.08] hidden sm:flex items-center justify-between text-[11px] font-mono text-[#717886]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <kbd className="kbd-shortcut">↑</kbd>
              <kbd className="kbd-shortcut">↓</kbd>
              <span>navigate</span>
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="kbd-shortcut">↵</kbd>
              <span>select</span>
            </span>
          </div>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd-shortcut">esc</kbd>
            <span>close</span>
          </span>
        </div>
      </div>
    </div>
  );
};
