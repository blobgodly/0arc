import React from 'react';
import { MediaItem } from '../../types';
import { PosterImage } from './PosterImage';
import { X, Shuffle, Play, ArrowUpRight, Star } from 'lucide-react';

interface PickTonightModalProps {
  item: MediaItem | null;
  poolSize: number;
  onClose: () => void;
  onPickAnother: () => void;
  onStartWatching: (item: MediaItem) => void;
  onViewDetails: (item: MediaItem) => void;
}

const TYPE_LABELS: Record<MediaItem['type'], string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

const STATUS_LABELS: Record<MediaItem['status'], string> = {
  want_to_watch: 'Watchlist',
  watching: 'Watching',
  completed: 'Completed',
  on_hold: 'On Hold',
  dropped: 'Dropped',
};

export const PickTonightModal: React.FC<PickTonightModalProps> = ({
  item,
  poolSize,
  onClose,
  onPickAnother,
  onStartWatching,
  onViewDetails,
}) => {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#1b1e25] border border-[#eceef2]/[0.14] rounded-t-2xl sm:rounded-xl overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 h-12 border-b border-[#eceef2]/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shuffle className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
            <span className="text-xs font-medium text-[#eceef2]">Tonight&apos;s Pick</span>
            <span className="text-[11px] font-mono text-[#717886] tabular-nums">
              · {poolSize} {poolSize === 1 ? 'candidate' : 'candidates'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -mr-1.5 text-[#717886] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
            aria-label="Close picker"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-5 flex gap-4">
          <div className="w-24 sm:w-28 aspect-[2/3] rounded-lg overflow-hidden bg-[#0d0e11] border border-[#eceef2]/[0.08] shrink-0">
            <PosterImage
              src={item.posterUrl}
              alt={item.title}
              title={item.title}
              year={item.releaseYear}
              type={item.type}
              className="w-full h-full object-cover"
              fallback={
                <div className="w-full h-full flex items-center justify-center text-[11px] font-mono text-[#717886]">
                  {TYPE_LABELS[item.type]}
                </div>
              }
            />
          </div>

          <div className="min-w-0 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <h2 className="text-base sm:text-lg font-medium text-[#eceef2] leading-snug">
                {item.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#9da3af] tabular-nums">
                <span>{TYPE_LABELS[item.type]}</span>
                {item.releaseYear > 0 && (
                  <>
                    <span className="text-[#717886]">·</span>
                    <span>{item.releaseYear}</span>
                  </>
                )}
                <span className="text-[#717886]">·</span>
                <span>{STATUS_LABELS[item.status]}</span>
                {item.rating > 0 && (
                  <>
                    <span className="text-[#717886]">·</span>
                    <span className="inline-flex items-center gap-1 text-[#d99b38]">
                      <Star className="w-3.5 h-3.5 fill-[#d99b38]" strokeWidth={1.5} />
                      {item.rating}
                    </span>
                  </>
                )}
              </div>

              {item.genre && (
                <p className="text-[11px] text-[#717886] truncate">{item.genre}</p>
              )}

              {item.description && (
                <p className="text-xs text-[#9da3af] leading-relaxed line-clamp-3 pt-1">
                  {item.description}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[#eceef2]/[0.08] bg-[#14161b] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onPickAnother}
            disabled={poolSize <= 1}
            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#eceef2]/[0.1] bg-[#1b1e25] hover:bg-[#eceef2]/[0.06] disabled:opacity-40 text-xs text-[#eceef2] transition-colors duration-150 whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#9da3af]" strokeWidth={1.5} />
            <span>Pick Another</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onViewDetails(item)}
              className="h-9 inline-flex items-center gap-1 px-3 rounded-lg border border-[#eceef2]/[0.1] hover:border-[#eceef2]/[0.2] text-xs text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150 whitespace-nowrap"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>

            {item.status !== 'watching' && (
              <button
                type="button"
                onClick={() => onStartWatching(item)}
                className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-[#0d0e11]" strokeWidth={1.5} />
                <span>Start Watching</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
