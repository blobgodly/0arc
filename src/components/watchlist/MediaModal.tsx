import React, { useEffect, useRef, useState } from 'react';
import { MediaItem, MediaType, MediaStatus } from '../../types';
import { lookupMediaDetails, searchMedia, type MediaCandidate } from '../../lib/mediaLookup';
import { PosterImage } from './PosterImage';
import { X, Search, Loader2, Check, Film, Star } from 'lucide-react';

type MediaDraft = Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>;

interface MediaModalProps {
  isOpen: boolean;
  mediaToEdit: MediaItem | null;
  onClose: () => void;
  onSave: (mediaData: MediaDraft) => void;
  onSaveMany?: (items: MediaDraft[]) => void;
}

interface PendingMediaPreview {
  title?: string;
  type?: MediaType;
  posterUrl?: string;
  description?: string;
  genre?: string;
  releaseYear?: number;
  rating?: number;
  progressTotal?: number;
}

const STATUS_OPTIONS: { value: MediaStatus; label: string }[] = [
  { value: 'want_to_watch', label: 'Watchlist' },
  { value: 'watching', label: 'Watching' },
  { value: 'completed', label: 'Completed' },
];

const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

export const MediaModal: React.FC<MediaModalProps> = ({
  isOpen,
  mediaToEdit,
  onClose,
  onSave,
  onSaveMany,
}) => {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<MediaStatus>('want_to_watch');
  const [type, setType] = useState<MediaType>('movie');
  const [description, setDescription] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [genre, setGenre] = useState('');
  const [releaseYear, setReleaseYear] = useState<number>(new Date().getFullYear());
  const [rating, setRating] = useState<number>(0);
  const [pendingMedia, setPendingMedia] = useState<PendingMediaPreview[]>([]);

  const [imdbCandidates, setImdbCandidates] = useState<MediaCandidate[]>([]);
  const [isSearchingImdb, setIsSearchingImdb] = useState(false);
  const [showCandidates, setShowCandidates] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (mediaToEdit) {
      setTitle(mediaToEdit.title);
      setStatus(mediaToEdit.status);
      setType(mediaToEdit.type);
      setDescription(mediaToEdit.description);
      setPosterUrl(mediaToEdit.posterUrl || '');
      setGenre(mediaToEdit.genre);
      setReleaseYear(mediaToEdit.releaseYear);
      setRating(mediaToEdit.rating);
      setPendingMedia([]);
    } else {
      setTitle('');
      setStatus('want_to_watch');
      setType('movie');
      setDescription('');
      setPosterUrl('');
      setGenre('');
      setReleaseYear(new Date().getFullYear());
      setRating(0);
      setPendingMedia([]);
    }
    setImdbCandidates([]);
    setShowCandidates(false);
    setIsLoadingDetails(false);
  }, [mediaToEdit, isOpen]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const isAddMode = !mediaToEdit;

  const performImdbSearch = async (query: string) => {
    setIsSearchingImdb(true);
    try {
      const results = await searchMedia(query, mediaToEdit ? type : undefined);
      setImdbCandidates(results);
      setShowCandidates(results.length > 0);
    } catch {
      setImdbCandidates([]);
    } finally {
      setIsSearchingImdb(false);
    }
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    const trimmed = value.trim();
    if (trimmed.length >= 2) {
      searchTimerRef.current = setTimeout(() => {
        performImdbSearch(trimmed);
      }, 350);
    } else {
      setImdbCandidates([]);
      setShowCandidates(false);
    }
  };

  const fillMediaFieldsFromApi = async (
    targetTitle: string,
    targetType?: MediaType,
    existingPoster?: string,
    imdbId?: string,
    year?: number
  ) => {
    setIsLoadingDetails(true);
    try {
      return await lookupMediaDetails({
        title: targetTitle,
        year,
        type: targetType,
        posterUrl: existingPoster || undefined,
        imdbId,
      });
    } catch {
      return undefined;
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleSelectCandidate = async (candidate: MediaCandidate) => {
    setShowCandidates(false);

    if (isAddMode) {
      const details = await fillMediaFieldsFromApi(
        candidate.title,
        candidate.type,
        candidate.posterUrl,
        candidate.id,
        candidate.year
      );
      const selected: PendingMediaPreview = details
        ? {
            ...details,
            title: details.title || candidate.title,
            type: details.type || candidate.type,
            posterUrl: details.posterUrl || candidate.posterUrl,
          }
        : {
            title: candidate.title,
            type: candidate.type,
            releaseYear: candidate.year,
            posterUrl: candidate.posterUrl,
          };

      setPendingMedia((current) => [
        ...current.filter(
          (item) => !(item.title === selected.title && item.type === selected.type)
        ),
        selected,
      ]);
      setTitle('');
      setImdbCandidates([]);
      return;
    }

    const chosenTitle = candidate.title;
    setTitle(chosenTitle);
    setType(candidate.type);
    if (candidate.year) setReleaseYear(candidate.year);
    if (candidate.posterUrl) setPosterUrl(candidate.posterUrl);

    const detailsOrUndefined = await fillMediaFieldsFromApi(
      chosenTitle,
      candidate.type,
      candidate.posterUrl,
      candidate.id,
      candidate.year
    );
    if (detailsOrUndefined) {
      if (detailsOrUndefined.title) setTitle(detailsOrUndefined.title);
      if (detailsOrUndefined.description) setDescription(detailsOrUndefined.description);
      if (detailsOrUndefined.posterUrl) setPosterUrl(detailsOrUndefined.posterUrl);
      if (detailsOrUndefined.genre) setGenre(detailsOrUndefined.genre);
      if (detailsOrUndefined.releaseYear) setReleaseYear(Number(detailsOrUndefined.releaseYear));
      setRating(Number(detailsOrUndefined.rating || 0));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();

    if (isAddMode) {
      let itemsToAdd = [...pendingMedia];

      if (cleanTitle) {
        const manualDetails = await fillMediaFieldsFromApi(cleanTitle);
        itemsToAdd.push(manualDetails || { title: cleanTitle, type: 'movie' });
      }

      if (itemsToAdd.length === 0) return;

      const drafts: MediaDraft[] = itemsToAdd.map((item) => ({
        title: item.title || 'Untitled',
        type: item.type || 'movie',
        description: item.description || 'Saved to your watchlist.',
        posterUrl: item.posterUrl || undefined,
        genre: item.genre || 'Uncategorized',
        releaseYear: item.releaseYear || new Date().getFullYear(),
        rating: item.rating || 0,
        status,
        progressTotal: item.progressTotal,
        isFavorite: false,
      }));

      if (onSaveMany) {
        onSaveMany(drafts);
      } else {
        drafts.forEach((draft) => onSave(draft));
      }
      onClose();
      return;
    }

    if (!cleanTitle) return;

    let finalDesc = description.trim();
    let finalPoster = posterUrl.trim();
    let finalGenre = genre.trim();
    let finalYear = releaseYear;
    let finalRating = rating;

    if (!finalDesc || !finalPoster || finalRating === 0) {
      const fillResult = await fillMediaFieldsFromApi(
        cleanTitle,
        type,
        posterUrl,
        undefined,
        releaseYear
      );
      if (fillResult?.description && !finalDesc) finalDesc = fillResult.description;
      if (fillResult?.posterUrl && !finalPoster) finalPoster = fillResult.posterUrl;
      if (fillResult?.genre && !finalGenre) finalGenre = fillResult.genre;
      if (fillResult?.releaseYear && !finalYear) finalYear = Number(fillResult.releaseYear);
      if (fillResult?.rating) finalRating = Number(fillResult.rating);
    }

    onSave({
      title: cleanTitle,
      type,
      status,
      description: finalDesc || 'Saved to your watchlist.',
      posterUrl: finalPoster || undefined,
      genre: finalGenre || 'Uncategorized',
      releaseYear: finalYear || new Date().getFullYear(),
      rating: finalRating || 0,
      isFavorite: mediaToEdit.isFavorite,
    });
    onClose();
  };

  const inputClass =
    'w-full h-10 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#1b1e25] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col max-h-[92dvh] border border-[#eceef2]/[0.14] pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#eceef2]/15 sm:hidden shrink-0" />

        <div className="flex items-center justify-between px-5 h-12 border-b border-[#eceef2]/[0.08] shrink-0">
          <h2 className="text-sm font-medium text-[#eceef2]">
            {isAddMode ? 'Add to Watchlist' : 'Edit Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[#717886] hover:text-[#eceef2] p-1.5 -mr-1.5 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-4">
            <div className="relative">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-mono text-[#9da3af]">Title</label>
                {isSearchingImdb && (
                  <span className="flex items-center gap-1.5 text-[11px] font-mono text-[#9da3af]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                    <span>Searching</span>
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  required={isAddMode ? pendingMedia.length === 0 : true}
                  autoFocus={isAddMode}
                  placeholder={isAddMode ? 'Dune, Severance, Frieren' : 'Title'}
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  onFocus={() => {
                    if (imdbCandidates.length > 0) setShowCandidates(true);
                  }}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => performImdbSearch(title)}
                  disabled={isSearchingImdb || !title.trim()}
                  className="h-10 flex items-center gap-1.5 px-3 rounded-lg bg-[#14161b] hover:bg-[#eceef2]/[0.06] border border-[#eceef2]/[0.1] text-xs font-medium text-[#eceef2] transition-colors duration-150 disabled:opacity-40 shrink-0"
                  aria-label="Search for a match"
                >
                  {isSearchingImdb ? (
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  ) : (
                    <Search className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
                  )}
                  <span className="hidden sm:inline">Find</span>
                </button>
              </div>

              {showCandidates && imdbCandidates.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl border border-[#eceef2]/[0.14] bg-[#14161b] overflow-hidden max-h-56 overflow-y-auto overscroll-contain divide-y divide-[#eceef2]/[0.06]">
                  <div className="px-3 py-2 text-[11px] font-mono text-[#9da3af] bg-[#1b1e25] flex items-center justify-between sticky top-0">
                    <span>Pick the exact match</span>
                    <button
                      type="button"
                      onClick={() => setShowCandidates(false)}
                      className="text-[#9da3af] hover:text-[#eceef2] px-2 py-0.5"
                    >
                      Close
                    </button>
                  </div>
                  {imdbCandidates.map((candidate) => (
                    <button
                      key={candidate.id}
                      type="button"
                      onClick={() => handleSelectCandidate(candidate)}
                      className="w-full text-left p-2.5 flex items-center gap-3 hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
                    >
                      <PosterImage
                        src={candidate.posterUrl}
                        alt=""
                        title={candidate.title}
                        year={candidate.year}
                        type={candidate.type}
                        className="w-9 h-12 object-cover rounded bg-[#0d0e11] shrink-0 border border-[#eceef2]/[0.08]"
                        fallback={
                          <div className="w-9 h-12 rounded bg-[#0d0e11] shrink-0 border border-[#eceef2]/[0.08] flex items-center justify-center">
                            <Film className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />
                          </div>
                        }
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#eceef2] truncate">
                            {candidate.title}
                          </span>
                          {candidate.year && (
                            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#1b1e25] text-[#9da3af] tabular-nums shrink-0">
                              {candidate.year}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#717886] truncate mt-0.5 font-mono">
                          {MEDIA_TYPE_LABELS[candidate.type]}
                          {candidate.stars ? ` · ${candidate.stars}` : ''}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isAddMode ? (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as MediaStatus)}
                    className={inputClass}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {pendingMedia.length > 0 && (
                  <div className="space-y-2">
                    {pendingMedia.map((item) => (
                      <div
                        key={`${item.type}-${item.title}-${item.releaseYear ?? ''}`}
                        className="flex gap-3 rounded-xl border border-[#eceef2]/[0.08] bg-[#14161b] p-3"
                      >
                        <div className="h-16 w-11 shrink-0 overflow-hidden rounded-md bg-[#0d0e11] flex items-center justify-center border border-[#eceef2]/[0.08]">
                          <PosterImage
                            src={item.posterUrl}
                            alt=""
                            title={item.title}
                            year={item.releaseYear}
                            type={item.type}
                            className="h-full w-full object-cover"
                            fallback={<Film className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="truncate text-sm font-medium text-[#eceef2]">{item.title}</p>
                              <p className="mt-0.5 text-[11px] font-mono text-[#717886] tabular-nums flex items-center gap-1 flex-wrap">
                                <span>{MEDIA_TYPE_LABELS[item.type || 'movie']}</span>
                                {item.releaseYear && <span>· {item.releaseYear}</span>}
                                {item.rating && item.rating > 0 ? (
                                  <span className="inline-flex items-center gap-1 text-[#d99b38]">
                                    · <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
                                    {item.rating}
                                  </span>
                                ) : null}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingMedia((current) =>
                                  current.filter(
                                    (entry) =>
                                      !(entry.title === item.title && entry.type === item.type)
                                  )
                                )
                              }
                              className="shrink-0 p-1 text-[#717886] hover:text-[#eceef2] rounded transition-colors duration-150"
                              aria-label={`Remove ${item.title}`}
                            >
                              <X className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9da3af]">
                            {item.description || 'No synopsis available'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-[#717886] leading-relaxed">
                  Type a title to look up its poster, synopsis, and rating. Pick multiple titles to save together, or save with a title only
                </p>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as MediaType)}
                      className={inputClass}
                    >
                      <option value="movie">Movie</option>
                      <option value="series">Series</option>
                      <option value="anime">Anime</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as MediaStatus)}
                      className={inputClass}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Year</label>
                    <input
                      type="number"
                      min={1888}
                      max={2100}
                      inputMode="numeric"
                      value={releaseYear}
                      onChange={(e) => setReleaseYear(Number(e.target.value))}
                      className={`${inputClass} font-mono tabular-nums`}
                    />
                  </div>
                </div>

                {(posterUrl || description || isLoadingDetails) && (
                  <div className="p-3 rounded-xl bg-[#14161b] border border-[#eceef2]/[0.08] flex gap-3 items-start">
                    <PosterImage
                      src={posterUrl}
                      alt=""
                      title={title}
                      year={releaseYear}
                      type={type}
                      className="w-14 h-20 object-cover rounded bg-[#0d0e11] shrink-0 border border-[#eceef2]/[0.08]"
                      fallback={
                        <div className="w-14 h-20 rounded bg-[#0d0e11] shrink-0 border border-[#eceef2]/[0.08] flex items-center justify-center">
                          <Film className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />
                        </div>
                      }
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-medium text-[#eceef2] truncate">{title || 'Preview'}</p>
                      <p className="text-[11px] font-mono text-[#9da3af] tabular-nums flex items-center gap-1 flex-wrap">
                        <span>{releaseYear}</span>
                        {genre && <span>· {genre}</span>}
                        {rating > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#d99b38]">
                            · <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
                            {rating}/10
                          </span>
                        )}
                      </p>

                      {isLoadingDetails ? (
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#9da3af] py-1">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#eceef2]" strokeWidth={1.5} />
                          <span>Loading details</span>
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#9da3af] line-clamp-3 leading-relaxed">
                          {description}
                        </p>
                      )}

                      {!isLoadingDetails && (posterUrl || description) && (
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#3fa876] pt-0.5">
                          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Poster & synopsis</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="shrink-0 flex items-center justify-end gap-2 px-5 py-3 border-t border-[#eceef2]/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isLoadingDetails ||
                (isAddMode ? pendingMedia.length === 0 && !title.trim() : !title.trim())
              }
              className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#eceef2] hover:bg-white rounded-lg transition-colors duration-150 disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {isLoadingDetails && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
              <span>
                {isLoadingDetails
                  ? 'Loading'
                  : isAddMode
                    ? 'Done'
                    : 'Save Changes'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
