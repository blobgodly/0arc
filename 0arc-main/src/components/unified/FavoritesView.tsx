import React, { useState, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { Star, Wrench, FileText, Film, ExternalLink, Layers } from 'lucide-react';
import { MediaType, NavigationTab } from '../../types';

const TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

interface FavoriteEntry {
  id: string;
  category: 'tool' | 'note' | 'media';
  title: string;
  subtitle: string;
  description: string;
  url?: string;
  rating?: number;
  createdAt: string;
  targetTab: NavigationTab;
}

export const FavoritesView: React.FC = () => {
  const {
    tools,
    notes,
    media,
    setActiveTab,
    toggleToolFavorite,
    toggleNoteFavorite,
    toggleMediaFavorite,
  } = useArchive();

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'tool' | 'note' | 'media'>('all');

  const favoritesList: FavoriteEntry[] = useMemo(() => {
    const list: FavoriteEntry[] = [];

    tools
      .filter((t) => t.isFavorite)
      .forEach((t) => {
        list.push({
          id: t.id,
          category: 'tool',
          title: t.title,
          subtitle: `${t.category} · Tool`,
          description: t.description,
          url: t.url,
          createdAt: t.createdAt,
          targetTab: 'tools',
        });
      });

    notes
      .filter((n) => n.isFavorite)
      .forEach((n) => {
        list.push({
          id: n.id,
          category: 'note',
          title: n.title,
          subtitle: `${n.category} · Note`,
          description: n.content.replace(/[#*`_>]/g, '').slice(0, 100),
          createdAt: n.createdAt,
          targetTab: 'notes',
        });
      });

    media
      .filter((m) => m.isFavorite)
      .forEach((m) => {
        list.push({
          id: m.id,
          category: 'media',
          title: m.title,
          subtitle: `${TYPE_LABELS[m.type]} · ${m.genre} (${m.releaseYear})`,
          description: m.description,
          rating: m.rating,
          createdAt: m.createdAt,
          targetTab: 'watchlist',
        });
      });

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [tools, notes, media]);

  const filteredFavorites = useMemo(() => {
    if (categoryFilter === 'all') return favoritesList;
    return favoritesList.filter((item) => item.category === categoryFilter);
  }, [favoritesList, categoryFilter]);

  const handleUnfavorite = (e: React.MouseEvent, item: FavoriteEntry) => {
    e.stopPropagation();
    if (item.category === 'tool') toggleToolFavorite(item.id);
    else if (item.category === 'note') toggleNoteFavorite(item.id);
    else if (item.category === 'media') toggleMediaFavorite(item.id);
  };

  const handleOpenItem = (item: FavoriteEntry) => {
    setActiveTab(item.targetTab);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#eceef2]/[0.08]">
        <div>
          <h1 className="text-xl font-medium text-[#eceef2] tracking-tight">Favorites</h1>
          <p className="text-xs text-[#9da3af] mt-1 tabular-nums">
            {favoritesList.length} starred {favoritesList.length === 1 ? 'item' : 'items'} across your archive
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#14161b] border border-[#eceef2]/[0.08] rounded-lg overflow-x-auto self-start sm:self-auto">
          {[
            { id: 'all', label: 'All', icon: <Layers className="w-3.5 h-3.5" strokeWidth={1.5} /> },
            { id: 'tool', label: 'Tools', icon: <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} /> },
            { id: 'note', label: 'Notes', icon: <FileText className="w-3.5 h-3.5" strokeWidth={1.5} /> },
            { id: 'media', label: 'Watchlist', icon: <Film className="w-3.5 h-3.5" strokeWidth={1.5} /> },
          ].map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id as typeof categoryFilter)}
                className={`h-7 flex items-center gap-1.5 px-2.5 rounded-md text-xs font-mono whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-[#1b1e25] text-[#eceef2] font-medium'
                    : 'text-[#9da3af] hover:text-[#eceef2]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Favorites Feed */}
      {filteredFavorites.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center space-y-2">
          <Star className="w-6 h-6 text-[#717886] mx-auto" strokeWidth={1.5} />
          <h3 className="text-sm font-medium text-[#eceef2]">No favorites yet</h3>
          <p className="text-xs text-[#717886]">
            Star any tool, note, or watchlist entry to pin it here
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredFavorites.map((item) => {
            const icons = {
              tool: <Wrench className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />,
              note: <FileText className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />,
              media: <Film className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />,
            };

            return (
              <div
                key={`${item.category}-${item.id}`}
                onClick={() => handleOpenItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenItem(item);
                  }
                }}
                className="surface-card rounded-xl p-5 group flex flex-col justify-between cursor-pointer hover:border-[#eceef2]/[0.16] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#717886] mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {icons[item.category]}
                      <span className="text-[11px] font-mono text-[#9da3af] truncate">
                        {item.subtitle}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleUnfavorite(e, item)}
                      className="p-1.5 rounded-lg text-[#d99b38] hover:opacity-75 transition-opacity duration-150 shrink-0"
                      title="Remove favorite"
                      aria-label={`Remove ${item.title} from favorites`}
                    >
                      <Star className="w-4 h-4 fill-[#d99b38]" strokeWidth={1.5} />
                    </button>
                  </div>

                  <h3 className="text-sm font-medium text-[#eceef2] truncate">{item.title}</h3>
                  <p className="text-xs text-[#9da3af] line-clamp-2 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#eceef2]/[0.08] flex items-center justify-between text-[11px] font-mono text-[#717886] tabular-nums">
                  <span>
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>

                  {item.rating && item.rating > 0 && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#d99b38]">
                      <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
                      <span>{item.rating}/10</span>
                    </span>
                  )}

                  {item.url && (
                    <span className="flex items-center gap-1 text-[#9da3af]">
                      <span>Link</span>
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
