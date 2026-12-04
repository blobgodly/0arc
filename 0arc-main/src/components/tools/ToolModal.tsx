import React, { useState, useEffect } from 'react';
import { ToolItem, ToolCategory } from '../../types';
import { X } from 'lucide-react';

interface ToolModalProps {
  isOpen: boolean;
  toolToEdit?: ToolItem | null;
  onClose: () => void;
  onSave: (toolData: Omit<ToolItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const ToolModal: React.FC<ToolModalProps> = ({
  isOpen,
  toolToEdit,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ToolCategory>('Development');
  const [tags, setTags] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (toolToEdit) {
      setTitle(toolToEdit.title);
      setDescription(toolToEdit.description);
      setUrl(toolToEdit.url || '');
      setCategory(toolToEdit.category);
      setTags(toolToEdit.tags.join(', '));
      setIsFavorite(toolToEdit.isFavorite);
    } else {
      setTitle('');
      setDescription('');
      setUrl('');
      setCategory('Development');
      setTags('');
      setIsFavorite(false);
    }
  }, [toolToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const tagsArray = tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    onSave({
      title: title.trim(),
      description: description.trim(),
      url: url.trim() || undefined,
      category,
      tags: tagsArray.length > 0 ? tagsArray : [category.toLowerCase()],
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
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-12 border-b border-[#eceef2]/[0.08] shrink-0">
          <h2 className="text-sm font-medium text-[#eceef2] tracking-tight">
            {toolToEdit ? 'Edit Tool' : 'Add Tool'}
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

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4"
        >
          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
              Name <span className="text-[#d95358]">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="Cursor, Linear, Raycast"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
              Description <span className="text-[#d95358]">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="Why this tool is in your archive"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                URL (optional)
              </label>
              <input
                type="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                inputMode="url"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ToolCategory)}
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
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="tool-modal-fav"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="rounded bg-[#14161b] border-[#eceef2]/[0.2] accent-[#eceef2]"
            />
            <label htmlFor="tool-modal-fav" className="text-xs text-[#9da3af] cursor-pointer select-none">
              Favorite
            </label>
          </div>

          {/* Action buttons */}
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
              {toolToEdit ? 'Save Changes' : 'Add Tool'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
