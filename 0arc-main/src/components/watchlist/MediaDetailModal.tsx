import React from 'react';
import { MediaItem, MediaStatus, MediaType } from '../../types';
import { PosterImage } from './PosterImage';
import { X, Star, Film, Edit2, Trash2 } from 'lucide-react';

interface MediaDetailModalProps {
  media: MediaItem | null;
  onClose: () => void;
  onEdit: (media: MediaItem) => void;
  onDelete: (media: MediaItem) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateStatus: (id: string, status: MediaStatus) => void;
  onUpdateType: (id: string, type: MediaType) => void;
}

const STATUS_OPTIONS: { value: MediaStatus; label: string }[] = [
  { value: 'want_to_watch', label: 'Watchlist' },
  { value: 'watching', label: 'Watching' },
  { value: 'completed', label: 'Completed' },
];

const TYPE_LABELS: Record<MediaItem['type'], string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

export const MediaDetailModal: React.FC<MediaDetailModalProps> = ({
  media,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  onUpdateStatus,
  onUpdateType,
}) => {
  if (!media) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-[#1b1e25] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col sm:flex-row max-h-[92dvh] border border-[#eceef2]/[0.14] pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Poster */}
        <div className="sm:w-5/12 bg-[#0d0e11] relative h-44 sm:h-auto sm:min-h-[400px] shrink-0 overflow-hidden flex items-center justify-center">
          <PosterImage
            src={media.posterUrl}
            alt={media.title}
            title={media.title}
            year={media.releaseYear}
            type={media.type}
            className="w-full h-full object-cover"
            fallback={
              <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-[#717886]">
                <div className="w-12 h-12 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] flex items-center justify-center">
                  <Film className="w-5 h-5 text-[#9da3af]" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono">{TYPE_LABELS[media.type]}</span>
              </div>
            }
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e11]/70 via-transparent to-transparent sm:hidden pointer-events-none" />

          {media.rating > 0 && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0d0e11]/85 border border-[#eceef2]/[0.12] text-xs font-mono font-medium text-[#d99b38] tabular-nums">
              <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
              <span>{media.rating}/10</span>
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto overscroll-contain">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#9da3af] mb-1 font-mono tabular-nums">
                  <span className="text-[#eceef2] font-medium">{TYPE_LABELS[media.type]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{media.releaseYear}</span>
                  {media.genre && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{media.genre}</span>
                    </>
                  )}
                </div>
                <h2 className="text-lg font-medium text-[#eceef2] tracking-tight break-words">
                  {media.title}
                </h2>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(media.id)}
                  className="p-2 rounded-lg text-[#717886] hover:text-[#d99b38] hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
                  aria-label={media.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star
                    className={`w-4 h-4 ${
                      media.isFavorite ? 'fill-[#d99b38] text-[#d99b38]' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-lg text-[#717886] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Type and status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08]">
              <label className="flex items-center justify-between gap-2 text-xs text-[#9da3af] font-mono">
                Type
                <select
                  value={media.type}
                  onChange={(e) => onUpdateType(media.id, e.target.value as MediaType)}
                  className="h-8 px-2.5 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] focus:outline-none focus:border-[#eceef2]/[0.24]"
                  aria-label="Media type"
                >
                  <option value="movie">Movie</option>
                  <option value="series">Series</option>
                  <option value="anime">Anime</option>
                </select>
              </label>
              <label className="flex items-center justify-between gap-2 text-xs text-[#9da3af] font-mono">
                Status
                <select
                  value={media.status}
                  onChange={(e) => onUpdateStatus(media.id, e.target.value as MediaStatus)}
                  className="h-8 px-2.5 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] focus:outline-none focus:border-[#eceef2]/[0.24]"
                  aria-label="Watchlist status"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <h4 className="text-[11px] font-mono text-[#717886] mb-1">
                Synopsis
              </h4>
              <p className="text-xs text-[#9da3af] leading-relaxed break-words">
                {media.description}
              </p>
            </div>

            {media.notes && (
              <div className="p-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08]">
                <h4 className="text-[11px] font-mono text-[#717886] mb-1">
                  Personal notes
                </h4>
                <p className="text-xs text-[#eceef2] leading-relaxed break-words">
                  {media.notes}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#eceef2]/[0.08] mt-5">
            <span className="text-[11px] font-mono text-[#717886] tabular-nums">
              Saved {new Date(media.createdAt).toLocaleDateString()}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(media)}
                className="flex-1 sm:flex-none h-9 flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-[#14161b] hover:bg-[#eceef2]/[0.06] text-xs font-medium text-[#eceef2] border border-[#eceef2]/[0.08] transition-colors duration-150"
              >
                <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(media)}
                className="flex-1 sm:flex-none h-9 flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-[#d95358]/10 hover:bg-[#d95358]/20 text-xs font-medium text-[#d95358] border border-[#d95358]/25 transition-colors duration-150"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
