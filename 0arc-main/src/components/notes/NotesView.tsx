import React, { useState, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { NoteItem } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import { NoteModal } from './NoteModal';
import { Plus, Search, Star, Trash2, FileText, ChevronLeft, Copy, Check } from 'lucide-react';

export const NotesView: React.FC = () => {
  const {
    notes,
    addNote,
    updateNote,
    deleteNote,
    toggleNoteFavorite,
    settings,
    addToast,
  } = useArchive();

  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [noteToDelete, setNoteToDelete] = useState<NoteItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);
  const [mobileEditorOpen, setMobileEditorOpen] = useState(false);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0] || null;

  const categories = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => {
      if (n.category) set.add(n.category);
    });
    return ['All', ...Array.from(set)];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === 'All' || n.category === selectedCategory;

      return matchesQuery && matchesCategory;
    });
  }, [notes, searchQuery, selectedCategory]);

  const handleCreateNewNote = () => {
    setAddModalOpen(true);
  };

  const handleSaveNewNote = (noteData: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote = addNote(noteData);
    setActiveNoteId(newNote.id);
    setMobileEditorOpen(true);
  };

  const handleTitleChange = (newTitle: string) => {
    if (!activeNote) return;
    setSaveStatus('saving');
    updateNote(activeNote.id, { title: newTitle });
    setTimeout(() => setSaveStatus('saved'), 350);
  };

  const handleContentChange = (newContent: string) => {
    if (!activeNote) return;
    setSaveStatus('saving');
    updateNote(activeNote.id, { content: newContent });
    setTimeout(() => setSaveStatus('saved'), 350);
  };

  const handleCategoryChange = (cat: string) => {
    if (!activeNote) return;
    updateNote(activeNote.id, { category: cat });
  };

  const handleCopyNote = async () => {
    if (!activeNote) return;
    const textToCopy = activeNote.content || activeNote.title;
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedNote(true);
      addToast('Copied', 'info', 'Note copied to clipboard');
      setTimeout(() => setCopiedNote(false), 1500);
    } catch {
      addToast('Copy Failed', 'error', 'Could not access clipboard');
    }
  };

  const wordCount = useMemo(() => {
    if (!activeNote || !activeNote.content) return 0;
    return activeNote.content.trim().split(/\s+/).filter(Boolean).length;
  }, [activeNote]);

  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const titleInputRef = React.useRef<HTMLTextAreaElement>(null);
  const bodyInputRef = React.useRef<HTMLTextAreaElement>(null);

  React.useLayoutEffect(() => {
    const el = titleInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [activeNote?.id, activeNote?.title]);

  return (
    <div className="h-full min-h-0 flex flex-col">
      {/* Two-Column Clean Notes Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 grid-rows-[minmax(0,1fr)] gap-0 border border-[#eceef2]/[0.08] rounded-xl overflow-hidden bg-[#14161b]">
        {/* Left Column: Note List / Headings */}
        <div
          className={`md:col-span-4 min-h-0 h-full overflow-hidden md:border-r border-[#eceef2]/[0.08] bg-[#101115] flex-col ${
            mobileEditorOpen ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header & Search */}
          <div className="p-4 border-b border-[#eceef2]/[0.08] space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#9da3af]">Notes</span>
              <button
                type="button"
                onClick={handleCreateNewNote}
                className="h-8 flex items-center gap-1.5 px-3 rounded-lg bg-[#eceef2] text-[#0d0e11] hover:bg-white text-xs font-medium transition-colors duration-150"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>New</span>
              </button>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#717886] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Search notes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.2]"
              />
            </div>

            {/* Category tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`h-7 px-2.5 rounded-md text-[11px] font-mono transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#1b1e25] text-[#eceef2] font-medium'
                        : 'text-[#717886] hover:text-[#eceef2]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes List */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-none divide-y divide-[#eceef2]/[0.05]">
            {filteredNotes.length === 0 ? (
              <div className="p-8 text-center text-[#717886] text-xs">
                <FileText className="w-6 h-6 mx-auto mb-2 text-[#717886]" strokeWidth={1.5} />
                <p>No notes found</p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isActive = activeNote?.id === note.id;
                const previewText = note.content.replace(/[#*`_>]/g, '').trim() || 'Empty note';
                const formattedDate = new Date(note.updatedAt || note.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      setActiveNoteId(note.id);
                      setMobileEditorOpen(true);
                    }}
                    className={`w-full text-left p-4 transition-colors duration-150 relative group block ${
                      isActive
                        ? 'bg-[#1b1e25] text-[#eceef2]'
                        : 'hover:bg-[#eceef2]/[0.03] text-[#9da3af]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`text-xs font-medium truncate ${
                          isActive ? 'text-[#eceef2]' : 'text-[#eceef2]/85 group-hover:text-[#eceef2]'
                        }`}
                      >
                        {note.title.trim() || 'Untitled Note'}
                      </h3>
                      {note.isFavorite && (
                        <Star className="w-3.5 h-3.5 fill-[#d99b38] text-[#d99b38] shrink-0" strokeWidth={1.5} />
                      )}
                    </div>

                    <p className="text-xs text-[#717886] line-clamp-1 mt-1">
                      {previewText}
                    </p>

                    <div className="flex items-center justify-between text-[11px] font-mono text-[#717886] mt-2 tabular-nums">
                      <span>{formattedDate}</span>
                      <span>{note.category}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Note Paper Canvas */}
        <div
          className={`md:col-span-8 min-h-0 h-full overflow-hidden flex-col bg-[#14161b] ${
            mobileEditorOpen ? 'flex' : 'hidden md:flex'
          }`}
        >
          {activeNote ? (
            <>
              {/* Document Header Controls */}
              <div className="px-4 sm:px-6 h-12 border-b border-[#eceef2]/[0.08] flex items-center justify-between gap-2 text-xs text-[#9da3af] select-none shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileEditorOpen(false)}
                    className="md:hidden p-1.5 -ml-1.5 rounded-lg text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150 shrink-0"
                    aria-label="Back to notes list"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                  </button>

                  <select
                    value={activeNote.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="h-7 bg-[#1b1e25] border border-[#eceef2]/[0.08] hover:border-[#eceef2]/[0.16] px-2 rounded-md text-[11px] font-mono text-[#eceef2] focus:outline-none cursor-pointer"
                    aria-label="Note category"
                  >
                    <option value="General">General</option>
                    <option value="Ideas">Ideas</option>
                    <option value="Design">Design</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Writing">Writing</option>
                    <option value="Inbox">Inbox</option>
                  </select>

                  <span className="text-[#717886]">·</span>

                  <span className="font-mono text-[11px] text-[#717886]">
                    {saveStatus === 'saving' ? 'Saving' : 'Saved'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-[#717886] hidden sm:inline tabular-nums mr-2">
                    {wordCount} words · {readTime} min read
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyNote}
                    className="p-1.5 rounded-lg text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                    title="Copy note"
                    aria-label="Copy note"
                  >
                    {copiedNote ? (
                      <Check className="w-4 h-4 text-[#3fa876]" strokeWidth={1.5} />
                    ) : (
                      <Copy className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleNoteFavorite(activeNote.id)}
                    className="p-1.5 rounded-lg text-[#9da3af] hover:text-[#d99b38] transition-colors duration-150"
                    title={activeNote.isFavorite ? 'Unfavorite' : 'Favorite'}
                    aria-label={activeNote.isFavorite ? 'Unfavorite' : 'Favorite'}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        activeNote.isFavorite ? 'fill-[#d99b38] text-[#d99b38]' : ''
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (settings.confirmBeforeDelete) {
                        setNoteToDelete(activeNote);
                      } else {
                        deleteNote(activeNote.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-[#717886] hover:text-[#d95358] transition-colors duration-150"
                    title="Delete note"
                    aria-label="Delete note"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Note Paper Canvas */}
              <div className="flex-1 min-h-0 p-4 sm:p-6 md:p-8 flex flex-col overflow-hidden">
                <textarea
                  ref={titleInputRef}
                  rows={1}
                  placeholder="Note title"
                  value={activeNote.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      bodyInputRef.current?.focus();
                    }
                  }}
                  className="w-full shrink-0 max-h-32 overflow-y-auto overscroll-contain scrollbar-none resize-none text-2xl md:text-3xl font-medium text-[#eceef2] bg-transparent outline-none placeholder:text-[#717886] tracking-tight leading-tight mb-4"
                />

                <textarea
                  ref={bodyInputRef}
                  placeholder="Write a note"
                  value={activeNote.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="w-full flex-1 min-h-0 bg-transparent resize-none outline-none overflow-y-auto overscroll-contain scrollbar-none text-[#eceef2]/90 text-base leading-relaxed placeholder:text-[#717886] font-sans"
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#717886]">
              <FileText className="w-8 h-8 mb-3 text-[#717886]" strokeWidth={1.5} />
              <p className="text-sm font-medium text-[#eceef2]">No note selected</p>
              <button
                type="button"
                onClick={handleCreateNewNote}
                className="mt-4 h-9 px-4 rounded-lg bg-[#eceef2] text-[#0d0e11] hover:bg-white text-xs font-medium transition-colors duration-150"
              >
                Create Note
              </button>
            </div>
          )}
        </div>
      </div>

      <NoteModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleSaveNewNote}
      />

      <ConfirmModal
        isOpen={Boolean(noteToDelete)}
        title="Delete Note"
        description={`Delete "${noteToDelete?.title || 'Untitled Note'}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            setNoteToDelete(null);
            setMobileEditorOpen(false);
          }
        }}
        onCancel={() => setNoteToDelete(null)}
      />
    </div>
  );
};
