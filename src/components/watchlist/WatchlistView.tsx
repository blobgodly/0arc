import React, { useState, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { MediaItem, MediaStatus } from '../../types';
import { MediaModal } from './MediaModal';
import { MediaDetailModal } from './MediaDetailModal';
import { PosterImage } from './PosterImage';
import { ConfirmModal } from '../common/ConfirmModal';
import { Plus, Search, Star, Film, Shuffle } from 'lucide-react';
import { PickTonightModal } from './PickTonightModal';

const STATUS_LABELS: Partial<Record<MediaStatus, string>> = {
  want_to_watch: 'Watchlist',
  watching: 'Watching',
  completed: 'Completed',
};

const TYPE_LABELS: Record<MediaItem['type'], string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

export const WatchlistView: React.FC = () => {
  const {
    media,
    addMedia,
    updateMedia,
    deleteMedia,
    toggleMediaFavorite,
    settings,
  } = useArchive();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MediaStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | MediaItem['type']>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'year' | 'alpha'>('recent');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingMedia, setEditingMedia] = useState<MediaItem | null>(null);
  const [mediaToDelete, setMediaToDelete] = useState<MediaItem | null>(null);
  const [tonightPick, setTonightPick] = useState<MediaItem | null>(null);

  const filteredMedia = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return media
      .filter((item) => {
        const matchesQuery =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.genre.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query);

        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        const matchesType = typeFilter === 'all' || item.type === typeFilter;
        const matchesFavorite = !favoritesOnly || item.isFavorite;

        return matchesQuery && matchesStatus && matchesType && matchesFavorite;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'year') return (b.releaseYear || 0) - (a.releaseYear || 0);
        if (sortBy === 'alpha') return a.title.localeCompare(b.title);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [media, searchQuery, statusFilter, typeFilter, sortBy, favoritesOnly]);

  const handleSaveMedia = (mediaData: Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingMedia) {
      updateMedia(editingMedia.id, mediaData);
      setEditingMedia(null);
    } else {
      addMedia(mediaData);
      setAddModalOpen(false);
    }
  };

  const handleSaveManyMedia = (items: Array<Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>>) => {
    items.forEach((item) => addMedia(item));
    setAddModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!mediaToDelete) return;
    deleteMedia(mediaToDelete.id);
    if (selectedMedia?.id === mediaToDelete.id) setSelectedMedia(null);
    setMediaToDelete(null);
  };

  const tonightPool = useMemo(() => {
    if (statusFilter === 'all') {
      const unwatched = filteredMedia.filter((item) => item.status === 'want_to_watch');
      if (unwatched.length > 0) return unwatched;
    }
    return filteredMedia;
  }, [filteredMedia, statusFilter]);

  const handlePickTonight = () => {
    if (tonightPool.length === 0) return;
    const candidates =
      tonightPool.length > 1 && tonightPick
        ? tonightPool.filter((item) => item.id !== tonightPick.id)
        : tonightPool;
    const rnd = new Uint32Array(1);
    crypto.getRandomValues(rnd);
    setTonightPick(candidates[rnd[0] % candidates.length]);
  };

  const selectClass =
    'h-9 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] focus:outline-none focus:border-[#eceef2]/[0.2]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#eceef2]/[0.08]">
        <div>
          <h1 className="text-xl font-medium text-[#eceef2] tracking-tight">Watchlist</h1>
          <p className="text-xs text-[#9da3af] mt-1 tabular-nums">
            {media.length} {media.length === 1 ? 'title' : 'titles'} saved to watch or in progress
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {tonightPool.length > 0 && (
            <button
              type="button"
              onClick={handlePickTonight}
              className="h-9 flex items-center gap-2 px-3 rounded-lg bg-[#14161b] hover:bg-[#1b1e25] border border-[#eceef2]/[0.08] text-[#eceef2] text-xs font-medium transition-colors duration-150 whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
              <span>Pick Tonight</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingMedia(null);
              setAddModalOpen(true);
            }}
            className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium transition-colors duration-150 shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Search + filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#717886] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="search"
            placeholder="Filter titles or genres"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.2]"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | MediaStatus)}
            className={selectClass}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            {(Object.keys(STATUS_LABELS) as MediaStatus[]).map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | MediaItem['type'])}
            className={selectClass}
            aria-label="Filter by media type"
          >
            <option value="all">All types</option>
            <option value="movie">Movies</option>
            <option value="series">Series</option>
            <option value="anime">Anime</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'rating' | 'year' | 'alpha')}
            className={selectClass}
            aria-label="Sort watchlist"
          >
            <option value="recent">Recent</option>
            <option value="rating">Highest rated</option>
            <option value="year">Release year</option>
            <option value="alpha">A–Z</option>
          </select>

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`h-9 flex items-center justify-center gap-2 px-3 rounded-lg border text-xs font-medium transition-colors duration-150 col-span-2 sm:col-span-1 sm:w-auto ${
              favoritesOnly
                ? 'bg-[#d99b38]/10 border-[#d99b38]/30 text-[#d99b38]'
                : 'bg-[#14161b] border-[#eceef2]/[0.08] text-[#9da3af] hover:text-[#eceef2]'
            }`}
            aria-pressed={favoritesOnly}
          >
            <Star
              className={`w-4 h-4 ${favoritesOnly ? 'fill-[#d99b38] text-[#d99b38]' : ''}`}
              strokeWidth={1.5}
            />
            <span>Favorites</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {filteredMedia.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center space-y-2">
          <Film className="w-6 h-6 text-[#717886] mx-auto" strokeWidth={1.5} />
          <h3 className="text-sm font-medium text-[#eceef2]">
            {media.length === 0 ? 'Your watchlist is empty' : 'No titles found'}
          </h3>
          <p className="text-xs text-[#717886]">
            {media.length === 0
              ? 'Use Add to save a movie, series, or anime'
              : 'Try a different search or filter'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredMedia.map((item, index) => (
            <div
              key={item.id}
              onClick={() => setSelectedMedia(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedMedia(item);
                }
              }}
              className="surface-card rounded-xl overflow-hidden group flex flex-col justify-between cursor-pointer relative hover:border-[#eceef2]/[0.18] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eceef2]/25"
            >
              <div className="aspect-[2/3] w-full bg-[#101115] relative overflow-hidden flex items-center justify-center">
                <PosterImage
                  src={item.posterUrl}
                  alt={item.title}
                  title={item.title}
                  year={item.releaseYear}
                  type={item.type}
                  loading={index < 4 ? 'eager' : 'lazy'}
                  fetchPriority={index < 2 ? 'high' : 'auto'}
                  className="w-full h-full object-cover"
                  fallback={
                    <div className="p-4 text-center text-[#717886] font-mono text-xs">
                      {TYPE_LABELS[item.type]}
                    </div>
                  }
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#14161b] via-transparent to-black/30 pointer-events-none" />

                {item.rating > 0 && (
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#0d0e11]/85 border border-[#eceef2]/[0.1] text-[11px] font-mono font-medium text-[#d99b38] inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
                    <span>{item.rating}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMediaFavorite(item.id);
                  }}
                  className="absolute top-2 right-2 p-2 rounded-lg bg-[#0d0e11]/85 border border-[#eceef2]/[0.1] text-[#9da3af] hover:text-[#d99b38] transition-colors duration-150"
                  aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      item.isFavorite ? 'fill-[#d99b38] text-[#d99b38]' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                  <span className="text-[#eceef2] truncate font-medium">
                    {STATUS_LABELS[item.status] || 'Watchlist'}
                  </span>
                  <span className="text-[#9da3af] shrink-0">{item.releaseYear}</span>
                </div>
              </div>

              <div className="p-3">
                <h3 className="text-xs font-medium text-[#eceef2] truncate">{item.title}</h3>
                <p className="text-[11px] text-[#717886] truncate mt-1">
                  {TYPE_LABELS[item.type]}
                  {item.genre ? ` · ${item.genre}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <MediaDetailModal
        media={selectedMedia}
        onClose={() => setSelectedMedia(null)}
        onEdit={(item) => {
          setSelectedMedia(null);
          setEditingMedia(item);
        }}
        onDelete={(item) => {
          if (settings.confirmBeforeDelete) {
            setMediaToDelete(item);
          } else {
            deleteMedia(item.id);
            setSelectedMedia(null);
          }
        }}
        onToggleFavorite={toggleMediaFavorite}
        onUpdateStatus={(id, status) => {
          updateMedia(id, { status });
          setSelectedMedia((selected) => (selected ? { ...selected, status } : selected));
        }}
        onUpdateType={(id, type) => {
          updateMedia(id, { type });
          setSelectedMedia((selected) => (selected ? { ...selected, type } : selected));
        }}
      />

      <MediaModal
        isOpen={addModalOpen || Boolean(editingMedia)}
        mediaToEdit={editingMedia}
        onClose={() => {
          setAddModalOpen(false);
          setEditingMedia(null);
        }}
        onSave={handleSaveMedia}
        onSaveMany={handleSaveManyMedia}
      />

      <PickTonightModal
        item={tonightPick}
        poolSize={tonightPool.length}
        onClose={() => setTonightPick(null)}
        onPickAnother={handlePickTonight}
        onStartWatching={(item) => {
          updateMedia(item.id, { status: 'watching' });
          setTonightPick(null);
        }}
        onViewDetails={(item) => {
          setTonightPick(null);
          setSelectedMedia(item);
        }}
      />

      <ConfirmModal
        isOpen={Boolean(mediaToDelete)}
        title="Remove Title"
        description={`Remove "${mediaToDelete?.title}" from your watchlist?`}
        confirmLabel="Remove"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setMediaToDelete(null)}
      />
    </div>
  );
};
