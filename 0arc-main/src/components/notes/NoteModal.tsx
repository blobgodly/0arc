import React, { useState, useEffect } from 'react';
import { NoteItem } from '../../types';
import { X } from 'lucide-react';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (noteData: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const NOTE_CATEGORIES = ['General', 'Ideas', 'Design', 'Engineering', 'Writing', 'Inbox'];

export const NoteModal: React.FC<NoteModalProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [content, setContent] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle('');
    setCategory('General');
    setContent('');
    setIsFavorite(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      content: content.trim(),
      category: category.trim() || 'General',
      tags: [],
      isFavorite,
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
          <h2 className="text-sm font-medium text-[#eceef2] tracking-tight">Add Note</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[#717886] hover:text-[#eceef2] p-1.5 -mr-1.5 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4"
        >
          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
              Title <span className="text-[#d95358]">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Category</label>
            <input
              type="text"
              list="note-category-suggestions"
              placeholder="General"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
            <datalist id="note-category-suggestions">
              {NOTE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Content</label>
            <textarea
              rows={5}
              placeholder="Write a note"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24] resize-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="note-modal-fav"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="rounded bg-[#14161b] border-[#eceef2]/[0.2] accent-[#eceef2]"
            />
            <label htmlFor="note-modal-fav" className="text-xs text-[#9da3af] cursor-pointer select-none">
              Favorite
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#eceef2]/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#eceef2] hover:bg-white rounded-lg transition-colors duration-150"
            >
              Add Note
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
