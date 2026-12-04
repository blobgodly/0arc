import React, { useState, useEffect } from 'react';
import { PasswordItem } from '../../types';
import { generateStrongPassword } from '../../utils/passwordVaultCrypto';
import { X, Eye, EyeOff, RefreshCw } from 'lucide-react';

interface PasswordModalProps {
  isOpen: boolean;
  entryToEdit?: PasswordItem | null;
  onClose: () => void;
  onSave: (data: Omit<PasswordItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void> | void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen,
  entryToEdit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (entryToEdit) {
      setName(entryToEdit.name);
      setLink(entryToEdit.link);
      setUsername(entryToEdit.username || '');
      setPassword(entryToEdit.password);
    } else {
      setName('');
      setLink('');
      setUsername('');
      setPassword('');
    }
    setShowPassword(false);
    setSubmitting(false);
  }, [entryToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !link.trim() || !password) return;
    setSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        link: link.trim(),
        username: username.trim() || undefined,
        password,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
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
          <h2 className="text-sm font-medium text-[#eceef2] tracking-tight">
            {entryToEdit ? 'Edit Password' : 'Add Password'}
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

        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4"
        >
          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
              Website Name <span className="text-[#d95358]">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="GitHub, Gmail, Linear"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={link}
              onChange={(e) => setLink(e.target.value)}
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
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
                  setPassword(generateStrongPassword());
                  setShowPassword(true);
                }}
                className="flex items-center gap-1.5 text-[11px] font-mono text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Generate</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} font-mono pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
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
              disabled={submitting || !name.trim() || !link.trim() || !password}
              className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#eceef2] hover:bg-white disabled:opacity-40 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {submitting ? 'Encrypting...' : entryToEdit ? 'Save Changes' : 'Save Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
