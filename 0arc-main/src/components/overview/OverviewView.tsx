import React from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { Wrench, FileText, Film, KeyRound, Star, ArrowRight, ExternalLink, Lock } from 'lucide-react';
import { MediaType } from '../../types';
import { PosterImage } from '../watchlist/PosterImage';

const TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

export const OverviewView: React.FC = () => {
  const {
    tools,
    notes,
    media,
    passwordCount,
    hasPasswordLock,
    isPasswordVaultUnlocked,
    setActiveTab,
    toggleMediaFavorite,
  } = useArchive();

  const totalArchives = tools.length + notes.length + media.length + passwordCount;
  const favoritesCount =
    tools.filter((t) => t.isFavorite).length +
    notes.filter((n) => n.isFavorite).length +
    media.filter((m) => m.isFavorite).length;

  const toolCategoriesCount = new Set(tools.map((t) => t.category)).size;
  const noteCategoriesCount = new Set(notes.map((n) => n.category)).size;

  const recentTools = [...tools]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const recentNotes = [...notes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const currentlyConsumingMedia = media
    .filter((m) => m.status === 'watching')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const currentlyWatchingCount = currentlyConsumingMedia.length;

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#eceef2]/[0.08]">
        <div>
          <h1 className="text-2xl font-medium text-[#eceef2] tracking-tight">Personal Archive</h1>
          <p className="text-xs text-[#9da3af] mt-1 tabular-nums">
            {totalArchives} {totalArchives === 1 ? 'item' : 'items'} stored locally on this device
          </p>
        </div>
        <div className="text-xs font-mono text-[#717886] tabular-nums">{todayFormatted}</div>
      </div>

      {/* Summary Figures */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('tools')}
          className="surface-card rounded-xl p-5 text-left group hover:border-[#eceef2]/[0.16] transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9da3af] font-medium">Tools</span>
            <Wrench className="w-4 h-4 text-[#717886] group-hover:text-[#eceef2] transition-colors duration-150" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[#eceef2]">
              {tools.length}
            </div>
            <p className="text-xs text-[#717886] mt-2 tabular-nums">
              {toolCategoriesCount} {toolCategoriesCount === 1 ? 'category' : 'categories'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          className="surface-card rounded-xl p-5 text-left group hover:border-[#eceef2]/[0.16] transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9da3af] font-medium">Notes</span>
            <FileText className="w-4 h-4 text-[#717886] group-hover:text-[#eceef2] transition-colors duration-150" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[#eceef2]">
              {notes.length}
            </div>
            <p className="text-xs text-[#717886] mt-2 tabular-nums">
              {noteCategoriesCount} {noteCategoriesCount === 1 ? 'folder' : 'folders'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('watchlist')}
          className="surface-card rounded-xl p-5 text-left group hover:border-[#eceef2]/[0.16] transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9da3af] font-medium">Watchlist</span>
            <Film className="w-4 h-4 text-[#717886] group-hover:text-[#eceef2] transition-colors duration-150" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[#eceef2]">
              {media.length}
            </div>
            <p className="text-xs text-[#717886] mt-2 tabular-nums">
              {currentlyWatchingCount} in progress
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('passwords')}
          className="surface-card rounded-xl p-5 text-left group hover:border-[#eceef2]/[0.16] transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9da3af] font-medium">Passwords</span>
            {hasPasswordLock && !isPasswordVaultUnlocked ? (
              <Lock className="w-4 h-4 text-[#d99b38]" strokeWidth={1.5} />
            ) : (
              <KeyRound className="w-4 h-4 text-[#717886] group-hover:text-[#eceef2] transition-colors duration-150" strokeWidth={1.5} />
            )}
          </div>
          <div className="mt-4">
            <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[#eceef2]">
              {passwordCount}
            </div>
            <p className="text-xs text-[#717886] mt-2">
              {hasPasswordLock
                ? isPasswordVaultUnlocked
                  ? 'Vault unlocked'
                  : 'Vault locked'
                : 'Local storage'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('favorites')}
          className="surface-card rounded-xl p-5 text-left group hover:border-[#eceef2]/[0.16] transition-colors duration-150 flex flex-col justify-between col-span-2 lg:col-span-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9da3af] font-medium">Favorites</span>
            <Star className="w-4 h-4 text-[#d99b38]" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[#eceef2]">
              {favoritesCount}
            </div>
            <p className="text-xs text-[#717886] mt-2">Starred items</p>
          </div>
        </button>
      </div>

      {/* Currently In-Progress Shelf */}
      {currentlyWatchingCount > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-medium text-[#eceef2]">Currently Watching</h2>
              <span className="font-mono text-xs text-[#717886] tabular-nums">
                {currentlyWatchingCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('watchlist')}
              className="text-xs font-mono text-[#9da3af] hover:text-[#eceef2] flex items-center gap-1.5 transition-colors duration-150"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {currentlyConsumingMedia.map((m, index) => (
              <div
                key={m.id}
                className="surface-card rounded-xl overflow-hidden flex flex-col justify-between group relative hover:border-[#eceef2]/[0.16] transition-colors duration-150"
              >
                <div className="aspect-[16/10] bg-[#101115] relative overflow-hidden flex items-center justify-center">
                  <PosterImage
                    src={m.posterUrl}
                    alt={m.title}
                    title={m.title}
                    year={m.releaseYear}
                    type={m.type}
                    loading={index < 4 ? 'eager' : 'lazy'}
                    fetchPriority={index < 2 ? 'high' : 'auto'}
                    className="w-full h-full object-cover"
                    fallback={
                      <div className="p-4 text-[#717886] font-mono text-[11px]">
                        {TYPE_LABELS[m.type]}
                      </div>
                    }
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#14161b] via-transparent to-black/30 pointer-events-none" />

                  {m.rating > 0 && (
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#0d0e11]/85 border border-[#eceef2]/[0.1] text-[11px] font-mono font-medium text-[#d99b38] inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
                      <span>{m.rating}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMediaFavorite(m.id);
                    }}
                    className="absolute top-2 right-2 p-2 rounded-lg bg-[#0d0e11]/85 border border-[#eceef2]/[0.1] text-[#9da3af] hover:text-[#d99b38] transition-colors duration-150"
                    aria-label="Toggle favorite"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${m.isFavorite ? 'fill-[#d99b38] text-[#d99b38]' : ''}`}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>

                <div className="p-4">
                  <p className="text-xs font-medium text-[#eceef2] truncate">{m.title}</p>
                  <p className="text-[11px] text-[#9da3af] truncate mt-1">
                    {TYPE_LABELS[m.type]}
                    {m.genre ? ` · ${m.genre}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Split Feeds: Recent Tools & Recent Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tools Section */}
        <section className="surface-card rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#eceef2]/[0.08]">
              <h2 className="text-sm font-medium text-[#eceef2]">Recent Tools</h2>
              <button
                type="button"
                onClick={() => setActiveTab('tools')}
                className="text-xs font-mono text-[#9da3af] hover:text-[#eceef2] flex items-center gap-1.5 transition-colors duration-150 tabular-nums"
              >
                <span>All ({tools.length})</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {recentTools.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#717886]">No tools saved yet</p>
            ) : (
              <div className="divide-y divide-[#eceef2]/[0.06]">
                {recentTools.map((t) => (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-3 group">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-[#eceef2] truncate">
                          {t.title}
                        </span>
                        <span className="text-[11px] font-mono text-[#717886] shrink-0">
                          · {t.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#9da3af] line-clamp-1 mt-0.5">{t.description}</p>
                    </div>

                    {t.url && (
                      <a
                        href={t.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg text-[#717886] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.04] transition-colors duration-150 shrink-0"
                        title="Open link"
                        aria-label={`Open ${t.title}`}
                      >
                        <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Notes Section */}
        <section className="surface-card rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#eceef2]/[0.08]">
              <h2 className="text-sm font-medium text-[#eceef2]">Recent Notes</h2>
              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className="text-xs font-mono text-[#9da3af] hover:text-[#eceef2] flex items-center gap-1.5 transition-colors duration-150 tabular-nums"
              >
                <span>All ({notes.length})</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {recentNotes.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#717886]">No notes saved yet</p>
            ) : (
              <div className="divide-y divide-[#eceef2]/[0.06]">
                {recentNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className="w-full py-3 text-left group hover:bg-[#eceef2]/[0.02] transition-colors duration-150 block"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#eceef2] group-hover:text-white transition-colors duration-150 truncate">
                        {n.title || 'Untitled Note'}
                      </span>
                      <span className="text-[11px] font-mono text-[#717886] shrink-0 tabular-nums">
                        {new Date(n.updatedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[#9da3af] line-clamp-1 mt-0.5 font-mono">
                      {n.content.replace(/[#*`_>]/g, '').slice(0, 75) || 'Empty note'}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
