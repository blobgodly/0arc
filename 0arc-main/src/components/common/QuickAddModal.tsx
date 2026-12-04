import React, { useEffect, useRef, useState } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import {
  X,
  Wrench,
  FileText,
  Film,
  KeyRound,
  Loader2,
  Check,
  Search,
  Eye,
  EyeOff,
  RefreshCw,
  Lock,
  Star,
} from 'lucide-react';
import { ToolCategory, MediaType, MediaStatus } from '../../types';
import { lookupMediaDetails, searchMedia, type MediaCandidate } from '../../lib/mediaLookup';
import { PosterImage } from '../watchlist/PosterImage';
import { generateStrongPassword } from '../../utils/passwordVaultCrypto';

type QuickAddType = 'tool' | 'note' | 'watchlist' | 'password';

interface MediaPreview {
  title?: string;
  type?: MediaType;
  posterUrl?: string;
  description?: string;
  genre?: string;
  releaseYear?: number;
  rating?: number;
}

const ADD_STATUSES: { value: MediaStatus; label: string }[] = [
  { value: 'want_to_watch', label: 'Watchlist' },
  { value: 'watching', label: 'Watching' },
  { value: 'completed', label: 'Completed' },
];

const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
};

export const QuickAddModal: React.FC = () => {
  const {
    quickAddModalOpen,
    quickAddInitialType,
    closeQuickAdd,
    addTool,
    addNote,
    addMedia,
    addPassword,
    hasPasswordLock,
    isPasswordVaultUnlocked,
    setActiveTab,
  } = useArchive();

  const [selectedType, setSelectedType] = useState<QuickAddType>('tool');

  // Tool
  const [toolTitle, setToolTitle] = useState('');
  const [toolDesc, setToolDesc] = useState('');
  const [toolUrl, setToolUrl] = useState('');
  const [toolCategory, setToolCategory] = useState<ToolCategory>('Productivity');
  const [toolTags, setToolTags] = useState('');

  // Note
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('General');
  const [noteContent, setNoteContent] = useState('');

  // Watchlist
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaStatus, setMediaStatus] = useState<MediaStatus>('want_to_watch');
  const [mediaLoading, setMediaLoading] = useState(false);
  const [imdbCandidates, setImdbCandidates] = useState<MediaCandidate[]>([]);
  const [isSearchingImdb, setIsSearchingImdb] = useState(false);
  const [showCandidates, setShowCandidates] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<MediaPreview | null>(null);
  const [pendingMedia, setPendingMedia] = useState<MediaPreview[]>([]);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Password
  const [pwName, setPwName] = useState('');
  const [pwLink, setPwLink] = useState('');
  const [pwUsername, setPwUsername] = useState('');
  const [pwSecret, setPwSecret] = useState('');
  const [pwShow, setPwShow] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  const resetForm = () => {
    setToolTitle('');
    setToolDesc('');
    setToolUrl('');
    setToolCategory('Productivity');
    setToolTags('');
    setNoteTitle('');
    setNoteCategory('General');
    setNoteContent('');
    setMediaTitle('');
    setMediaStatus('want_to_watch');
    setMediaPreview(null);
    setPendingMedia([]);
    setMediaLoading(false);
    setImdbCandidates([]);
    setShowCandidates(false);
    setPwName('');
    setPwLink('');
    setPwUsername('');
    setPwSecret('');
    setPwShow(false);
    setPwSaving(false);
  };

  useEffect(() => {
    if (!quickAddModalOpen) return;
    resetForm();
    if (quickAddInitialType === 'notes') setSelectedType('note');
    else if (quickAddInitialType === 'watchlist') setSelectedType('watchlist');
    else if (quickAddInitialType === 'passwords') setSelectedType('password');
    else setSelectedType('tool');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickAddModalOpen, quickAddInitialType]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  if (!quickAddModalOpen) return null;

  const isPasswordLocked = hasPasswordLock && !isPasswordVaultUnlocked;

  const searchImdbCandidates = async (queryToSearch: string) => {
    setIsSearchingImdb(true);
    try {
      const results = await searchMedia(queryToSearch);
      setImdbCandidates(results);
      setShowCandidates(results.length > 0);
    } catch {
      setImdbCandidates([]);
    } finally {
      setIsSearchingImdb(false);
    }
  };

  const handleMediaTitleChange = (value: string) => {
    setMediaTitle(value);
    setMediaPreview(null);

    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);

    const trimmed = value.trim();
    if (trimmed.length >= 2) {
      searchTimerRef.current = setTimeout(() => searchImdbCandidates(trimmed), 350);
    } else {
      setImdbCandidates([]);
      setShowCandidates(false);
    }
  };

  const fetchDetails = async (body: {
    title: string;
    year?: number;
    type?: MediaType;
    imdbId?: string;
    posterUrl?: string;
  }): Promise<MediaPreview | null> => {
    try {
      return await lookupMediaDetails(body);
    } catch {
      return null;
    }
  };

  const handleSelectCandidate = async (candidate: MediaCandidate) => {
    setShowCandidates(false);
    setMediaLoading(true);
    const details = await fetchDetails({
      title: candidate.title,
      year: candidate.year,
      type: candidate.type,
      imdbId: candidate.id,
      posterUrl: candidate.posterUrl,
    });
    const selected = details
      ? {
          ...details,
          title: details.title || candidate.title,
          type: details.type || candidate.type,
          posterUrl: details.posterUrl || candidate.posterUrl,
        }
      : { title: candidate.title, type: candidate.type, posterUrl: candidate.posterUrl };
    setPendingMedia((current) => [...current.filter((item) => item.title !== selected.title), selected]);
    setMediaTitle('');
    setMediaPreview(null);
    setImdbCandidates([]);
    setMediaLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedType === 'tool') {
      if (!toolTitle.trim() || !toolDesc.trim()) return;
      const tagsArray = toolTags
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean);
      addTool({
        title: toolTitle.trim(),
        description: toolDesc.trim(),
        url: toolUrl.trim() || undefined,
        category: toolCategory,
        tags: tagsArray.length > 0 ? tagsArray : [toolCategory.toLowerCase()],
        isFavorite: false,
      });
    } else if (selectedType === 'note') {
      if (!noteTitle.trim()) return;
      addNote({
        title: noteTitle.trim(),
        content: noteContent.trim(),
        category: noteCategory.trim() || 'General',
        tags: [],
        isFavorite: false,
      });
    } else if (selectedType === 'password') {
      if (isPasswordLocked) return;
      if (!pwName.trim() || !pwLink.trim() || !pwSecret) return;
      setPwSaving(true);
      try {
        await addPassword({
          name: pwName.trim(),
          link: pwLink.trim(),
          username: pwUsername.trim() || undefined,
          password: pwSecret,
        });
      } finally {
        setPwSaving(false);
      }
    } else {
      const title = mediaTitle.trim();
      let itemsToAdd = pendingMedia;

      if (title) {
        setMediaLoading(true);
        const manualPreview = (await fetchDetails({ title, type: mediaPreview?.type })) || mediaPreview;
        setMediaLoading(false);
        itemsToAdd = [...itemsToAdd, manualPreview || { title, type: 'movie' }];
      }

      if (itemsToAdd.length === 0) return;

      itemsToAdd.forEach((item) => {
        addMedia({
          title: item.title || 'Untitled',
          type: item.type || 'movie',
          description: item.description || 'Saved to your watchlist.',
          posterUrl: item.posterUrl,
          genre: item.genre || 'Uncategorized',
          releaseYear: item.releaseYear || new Date().getFullYear(),
          rating: item.rating || 0,
          status: mediaStatus,
          isFavorite: false,
        });
      });
    }

    closeQuickAdd();
  };

  const typeOptions: { id: QuickAddType; label: string; icon: React.ReactNode }[] = [
    { id: 'tool', label: 'Tool', icon: <Wrench className="w-4 h-4" strokeWidth={1.5} /> },
    { id: 'note', label: 'Note', icon: <FileText className="w-4 h-4" strokeWidth={1.5} /> },
    { id: 'watchlist', label: 'Watchlist', icon: <Film className="w-4 h-4" strokeWidth={1.5} /> },
    { id: 'password', label: 'Password', icon: <KeyRound className="w-4 h-4" strokeWidth={1.5} /> },
  ];

  const inputClass =
    'w-full h-10 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24]';
  const textareaClass =
    'w-full p-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24] resize-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
      onClick={closeQuickAdd}
    >
      <div
        className="w-full sm:max-w-lg bg-[#1b1e25] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col max-h-[92dvh] border border-[#eceef2]/[0.14] pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#eceef2]/15 sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 h-12 border-b border-[#eceef2]/[0.08] shrink-0">
          <h2 className="text-sm font-medium text-[#eceef2]">New Entry</h2>
          <button
            type="button"
            onClick={closeQuickAdd}
            className="text-[#717886] hover:text-[#eceef2] p-1.5 -mr-1.5 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Entry type selector */}
        <div className="px-5 py-3 border-b border-[#eceef2]/[0.08] shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#14161b] rounded-lg border border-[#eceef2]/[0.08]">
            {typeOptions.map((option) => {
              const active = selectedType === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setSelectedType(option.id);
                    setShowCandidates(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 h-8 px-2 rounded-md text-xs transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-[#eceef2] text-[#0d0e11] font-medium'
                      : 'text-[#9da3af] hover:text-[#eceef2]'
                  }`}
                >
                  {option.icon}
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-4">
            {selectedType === 'tool' && (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Name</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Linear, Raycast, Figma"
                    value={toolTitle}
                    onChange={(e) => setToolTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                    Description
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Why this tool is in your archive"
                    value={toolDesc}
                    onChange={(e) => setToolDesc(e.target.value)}
                    className={textareaClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                      URL (optional)
                    </label>
                    <input
                      type="url"
                      inputMode="url"
                      placeholder="https://example.com"
                      value={toolUrl}
                      onChange={(e) => setToolUrl(e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                      Category
                    </label>
                    <select
                      value={toolCategory}
                      onChange={(e) => setToolCategory(e.target.value as ToolCategory)}
                      className={inputClass}
                    >
                      <option value="Development">Development</option>
                      <option value="Design">Design</option>
                      <option value="Productivity">Productivity</option>
                      <option value="Websites">Websites</option>
                      <option value="Software">Software</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Learning">Learning</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="dev, design, utility"
                    value={toolTags}
                    onChange={(e) => setToolTags(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </>
            )}

            {selectedType === 'note' && (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Title</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Note title"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    placeholder="General"
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Content</label>
                  <textarea
                    rows={5}
                    placeholder="Write a note"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    className={textareaClass}
                  />
                </div>
              </>
            )}

            {selectedType === 'password' && (
              isPasswordLocked ? (
                <div className="p-6 text-center space-y-3 rounded-xl bg-[#14161b] border border-[#eceef2]/[0.08]">
                  <Lock className="w-5 h-5 text-[#9da3af] mx-auto" strokeWidth={1.5} />
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#eceef2]">Passwords Vault is Locked</p>
                    <p className="text-[11px] text-[#9da3af] leading-relaxed">
                      Unlock the Passwords section with your main lock password before adding a new entry
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeQuickAdd();
                      setActiveTab('passwords');
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#eceef2] text-[#0d0e11] hover:bg-white text-xs font-medium transition-colors duration-150"
                  >
                    <span>Open Passwords</span>
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                      Website Name <span className="text-[#d95358]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="GitHub, Gmail, Linear"
                      value={pwName}
                      onChange={(e) => setPwName(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                      Website Link <span className="text-[#d95358]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="url"
                      placeholder="https://github.com/login"
                      value={pwLink}
                      onChange={(e) => setPwLink(e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                      Username or Email (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="you@example.com"
                      value={pwUsername}
                      onChange={(e) => setPwUsername(e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-mono text-[#9da3af]">
                        Password <span className="text-[#d95358]">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setPwSecret(generateStrongPassword());
                          setPwShow(true);
                        }}
                        className="flex items-center gap-1.5 text-[11px] font-mono text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                      >
                        <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Generate</span>
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={pwShow ? 'text' : 'password'}
                        required
                        placeholder="Enter password"
                        value={pwSecret}
                        onChange={(e) => setPwSecret(e.target.value)}
                        className={`${inputClass} font-mono pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setPwShow((prev) => !prev)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                        aria-label={pwShow ? 'Hide password' : 'Show password'}
                      >
                        {pwShow ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )
            )}

            {selectedType === 'watchlist' && (
              <>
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
                      required={pendingMedia.length === 0}
                      autoFocus
                      placeholder="Dune, Severance, Frieren"
                      value={mediaTitle}
                      onChange={(e) => handleMediaTitleChange(e.target.value)}
                      onFocus={() => {
                        if (imdbCandidates.length > 0) setShowCandidates(true);
                      }}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => searchImdbCandidates(mediaTitle)}
                      disabled={isSearchingImdb || !mediaTitle.trim()}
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

                <div>
                  <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Status</label>
                  <select
                    value={mediaStatus}
                    onChange={(e) => setMediaStatus(e.target.value as MediaStatus)}
                    className={inputClass}
                  >
                    {ADD_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>

                {pendingMedia.length > 0 && (
                  <div className="space-y-2">
                    {pendingMedia.map((item) => (
                      <div
                        key={`${item.type}-${item.title}`}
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
                              <p className="mt-0.5 text-[11px] font-mono text-[#717886]">
                                {MEDIA_TYPE_LABELS[item.type || 'movie']}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingMedia((current) => current.filter((entry) => entry.title !== item.title))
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

                {mediaPreview?.description && (
                  <div className="p-3 rounded-xl bg-[#14161b] border border-[#eceef2]/[0.08] flex gap-3 items-start">
                    <PosterImage
                      src={mediaPreview.posterUrl}
                      alt=""
                      title={mediaPreview.title || mediaTitle}
                      year={mediaPreview.releaseYear}
                      type={mediaPreview.type}
                      className="w-14 h-20 object-cover rounded bg-[#0d0e11] shrink-0 border border-[#eceef2]/[0.08]"
                      fallback={
                        <div className="w-14 h-20 rounded bg-[#0d0e11] shrink-0 border border-[#eceef2]/[0.08] flex items-center justify-center">
                          <Film className="w-4 h-4 text-[#717886]" strokeWidth={1.5} />
                        </div>
                      }
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-medium text-[#eceef2] truncate">
                        {mediaPreview.title || mediaTitle}
                      </p>
                      <p className="text-[11px] font-mono text-[#9da3af] tabular-nums flex items-center gap-1 flex-wrap">
                        <span>{mediaPreview.releaseYear}</span>
                        {mediaPreview.genre && <span>· {mediaPreview.genre}</span>}
                        {mediaPreview.rating ? (
                          <span className="inline-flex items-center gap-1 text-[#d99b38]">
                            · <Star className="w-3 h-3 fill-[#d99b38]" strokeWidth={1.5} />
                            {mediaPreview.rating}/10
                          </span>
                        ) : null}
                      </p>
                      <p className="text-[11px] text-[#9da3af] line-clamp-2 leading-relaxed">
                        {mediaPreview.description}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#3fa876]">
                        <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Poster & synopsis added</span>
                      </div>
                    </div>
                  </div>
                )}

                {!mediaPreview?.description && (
                  <p className="text-[11px] text-[#717886] leading-relaxed">
                    Type a title to look up its poster, synopsis, and rating, or save with a title only
                  </p>
                )}
              </>
            )}
          </div>

          {/* Actions */}
          <div className="shrink-0 flex items-center justify-end gap-2 px-5 py-3 border-t border-[#eceef2]/[0.08]">
            <button
              type="button"
              onClick={closeQuickAdd}
              className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
            >
              Cancel
            </button>
            {!(selectedType === 'password' && isPasswordLocked) && (
              <button
                type="submit"
                disabled={mediaLoading || pwSaving}
                className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#eceef2] hover:bg-white rounded-lg transition-colors duration-150 disabled:opacity-40 flex items-center justify-center gap-1.5"
              >
                {(mediaLoading || pwSaving) && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                <span>{selectedType === 'watchlist' ? 'Done' : 'Save Entry'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
