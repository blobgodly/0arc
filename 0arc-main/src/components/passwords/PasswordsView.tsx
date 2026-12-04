import React, { useState, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { PasswordItem } from '../../types';
import { PasswordModal } from './PasswordModal';
import { MainLockModal } from './MainLockModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Plus,
  Search,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  Edit2,
  Trash2,
  ShieldCheck,
  LayoutGrid,
  List,
  Loader2,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';

const normalizeHref = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const getHostLabel = (rawUrl: string): string => {
  try {
    return new URL(normalizeHref(rawUrl)).hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
};

export const PasswordsView: React.FC = () => {
  const {
    passwords,
    passwordCount,
    hasPasswordLock,
    isPasswordVaultUnlocked,
    passwordRecoveryQuestion,
    addPassword,
    updatePassword,
    deletePassword,
    unlockPasswordVault,
    lockPasswordVault,
    enablePasswordMainLock,
    resetPasswordMainLock,
    disablePasswordMainLock,
    settings,
    addToast,
  } = useArchive();

  const [unlockInput, setUnlockInput] = useState('');
  const [showUnlockPassword, setShowUnlockPassword] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockBusy, setUnlockBusy] = useState(false);

  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [newLockPassword, setNewLockPassword] = useState('');
  const [confirmNewLockPassword, setConfirmNewLockPassword] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PasswordItem | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<PasswordItem | null>(null);
  const [lockModalMode, setLockModalMode] = useState<'setup' | 'remove' | null>(null);

  const filteredPasswords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return passwords.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.link.toLowerCase().includes(q) ||
        (item.username && item.username.toLowerCase().includes(q))
    );
  }, [passwords, searchQuery]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    setUnlockBusy(true);
    try {
      await unlockPasswordVault(unlockInput);
      setUnlockInput('');
      setRecoveryMode(false);
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Incorrect main lock password');
    } finally {
      setUnlockBusy(false);
    }
  };

  const handleResetLockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (newLockPassword.length < 4) {
      setUnlockError('New main lock password must be at least 4 characters');
      return;
    }
    if (newLockPassword !== confirmNewLockPassword) {
      setUnlockError('New passwords do not match');
      return;
    }
    setUnlockBusy(true);
    try {
      await resetPasswordMainLock(recoveryAnswer, newLockPassword);
      setRecoveryAnswer('');
      setNewLockPassword('');
      setConfirmNewLockPassword('');
      setRecoveryMode(false);
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Incorrect recovery answer');
    } finally {
      setUnlockBusy(false);
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPassword = async (item: PasswordItem) => {
    try {
      await navigator.clipboard.writeText(item.password);
      setCopiedId(item.id);
      addToast('Password Copied', 'info', `Copied password for ${item.name}`);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2000);
    } catch {
      addToast('Clipboard Unavailable', 'error', 'Could not access system clipboard');
    }
  };

  const handleSaveEntry = async (data: Omit<PasswordItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingEntry) {
      await updatePassword(editingEntry.id, data);
      setEditingEntry(null);
    } else {
      await addPassword(data);
    }
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    await deletePassword(entryToDelete.id);
    setEntryToDelete(null);
  };

  if (hasPasswordLock && !isPasswordVaultUnlocked) {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-[#eceef2]/[0.08] flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium text-[#eceef2] tracking-tight">Passwords</h1>
            <p className="text-xs text-[#9da3af] mt-1 tabular-nums">
              {passwordCount} encrypted {passwordCount === 1 ? 'entry' : 'entries'} · Locked
            </p>
          </div>
        </div>

        <div className="max-w-md mx-auto pt-4 sm:pt-8">
          <div className="surface-card rounded-xl p-6 space-y-5">
            {!recoveryMode ? (
              <>
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08] text-[#eceef2] shrink-0">
                    <Lock className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-sm font-medium text-[#eceef2]">Passwords Locked</h2>
                    <p className="text-xs text-[#9da3af] mt-1 leading-relaxed">
                      Enter your main lock password to decrypt saved logins from local storage.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleUnlockSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-[#9da3af] mb-1.5">
                      Main Lock Password
                    </label>
                    <div className="relative">
                      <input
                        type={showUnlockPassword ? 'text' : 'password'}
                        required
                        autoFocus
                        placeholder="Enter main lock password"
                        value={unlockInput}
                        onChange={(e) => setUnlockInput(e.target.value)}
                        className="w-full h-10 px-3 pr-10 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowUnlockPassword((prev) => !prev)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#9da3af] hover:text-[#eceef2]"
                        aria-label={showUnlockPassword ? 'Hide password' : 'Show password'}
                      >
                        {showUnlockPassword ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>

                  {unlockError && (
                    <div className="p-3 rounded-lg bg-[#d95358]/10 border border-[#d95358]/20 text-xs text-[#d95358] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                      <span>{unlockError}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUnlockError(null);
                        setRecoveryMode(true);
                      }}
                      className="text-xs text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                    >
                      Forgot password?
                    </button>

                    <button
                      type="submit"
                      disabled={unlockBusy || !unlockInput}
                      className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium disabled:opacity-40 transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {unlockBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                      ) : (
                        <Unlock className="w-4 h-4" strokeWidth={1.5} />
                      )}
                      <span>{unlockBusy ? 'Decrypting' : 'Unlock'}</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08] text-[#eceef2] shrink-0">
                    <KeyRound className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-sm font-medium text-[#eceef2]">Reset Main Lock Password</h2>
                    <p className="text-xs text-[#9da3af] mt-1 leading-relaxed">
                      Answer your security question to reset the main lock without losing saved passwords.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleResetLockSubmit} className="space-y-4">
                  <div className="p-3 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08]">
                    <p className="text-xs font-mono text-[#717886] mb-1">Security question</p>
                    <p className="text-xs font-medium text-[#eceef2] leading-relaxed">
                      {passwordRecoveryQuestion || 'Security question not available'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#9da3af] mb-1.5">
                      Your Answer
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="Enter your recovery answer"
                      value={recoveryAnswer}
                      onChange={(e) => setRecoveryAnswer(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/30"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-mono text-[#9da3af] mb-1.5">
                        New Lock Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={4}
                        placeholder="At least 4 chars"
                        value={newLockPassword}
                        onChange={(e) => setNewLockPassword(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#9da3af] mb-1.5">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={4}
                        placeholder="Repeat password"
                        value={confirmNewLockPassword}
                        onChange={(e) => setConfirmNewLockPassword(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/30"
                      />
                    </div>
                  </div>

                  {unlockError && (
                    <div className="p-3 rounded-lg bg-[#d95358]/10 border border-[#d95358]/20 text-xs text-[#d95358] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                      <span>{unlockError}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#eceef2]/[0.08]">
                    <button
                      type="button"
                      onClick={() => {
                        setUnlockError(null);
                        setRecoveryMode(false);
                      }}
                      className="flex items-center gap-1.5 text-xs text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                    >
                      <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                      <span>Back to unlock</span>
                    </button>

                    <button
                      type="submit"
                      disabled={
                        unlockBusy ||
                        !recoveryAnswer.trim() ||
                        !newLockPassword ||
                        !confirmNewLockPassword
                      }
                      className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium disabled:opacity-40 transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {unlockBusy && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                      <span>{unlockBusy ? 'Resetting' : 'Reset Lock'}</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#eceef2]/[0.08]">
        <div>
          <h1 className="text-xl font-medium text-[#eceef2] tracking-tight">Passwords</h1>
          <p className="text-xs text-[#9da3af] mt-1 tabular-nums">
            {passwords.length} saved locally ·{' '}
            {hasPasswordLock ? 'Main lock active (AES-256-GCM)' : 'No main lock set'}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 shrink-0">
          {!hasPasswordLock ? (
            <button
              type="button"
              onClick={() => setLockModalMode('setup')}
              className="h-9 flex items-center gap-2 px-3 rounded-lg bg-[#14161b] hover:bg-[#1b1e25] border border-[#eceef2]/[0.08] text-[#eceef2] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
              <span>Set Main Lock</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={lockPasswordVault}
                className="h-9 flex items-center gap-2 px-3 rounded-lg bg-[#14161b] hover:bg-[#1b1e25] border border-[#eceef2]/[0.08] text-[#eceef2] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <Lock className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
                <span>Lock</span>
              </button>
              <button
                type="button"
                onClick={() => setLockModalMode('remove')}
                className="h-9 flex items-center gap-2 px-3 rounded-lg bg-[#14161b] hover:bg-[#1b1e25] border border-[#eceef2]/[0.08] text-[#9da3af] hover:text-[#eceef2] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Remove Lock</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingEntry(null);
              setEntryModalOpen(true);
            }}
            className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Add Password</span>
          </button>
        </div>
      </div>

      {/* Search & View Toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#717886] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search saved websites or usernames"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.2]"
          />
        </div>

        <div className="flex items-center self-end sm:self-auto p-1 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded transition-colors duration-150 ${
              viewMode === 'grid' ? 'bg-[#1b1e25] text-[#eceef2]' : 'text-[#717886] hover:text-[#eceef2]'
            }`}
            title="Grid view"
            aria-label="Grid view"
          >
            <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded transition-colors duration-150 ${
              viewMode === 'list' ? 'bg-[#1b1e25] text-[#eceef2]' : 'text-[#717886] hover:text-[#eceef2]'
            }`}
            title="List view"
            aria-label="List view"
          >
            <List className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Entries */}
      {filteredPasswords.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center space-y-3">
          <KeyRound className="w-6 h-6 text-[#717886] mx-auto" strokeWidth={1.5} />
          <h3 className="text-sm font-medium text-[#eceef2]">
            {passwords.length === 0 ? 'No passwords saved yet' : 'No matching entries found'}
          </h3>
          <p className="text-xs text-[#717886]">
            {passwords.length === 0
              ? 'Save a website name, link, and password directly to local storage'
              : 'Try adjusting your search query'}
          </p>
          {passwords.length === 0 && (
            <button
              type="button"
              onClick={() => {
                setEditingEntry(null);
                setEntryModalOpen(true);
              }}
              className="mt-2 h-9 inline-flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium transition-colors duration-150"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Add First Password</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPasswords.map((entry) => {
            const revealed = Boolean(revealedIds[entry.id]);
            const host = getHostLabel(entry.link);
            const href = normalizeHref(entry.link);

            return (
              <div
                key={entry.id}
                className="surface-card rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#eceef2]/[0.16] transition-colors duration-150"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08] flex items-center justify-center text-[#eceef2] shrink-0 font-mono text-xs font-medium">
                        {entry.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-[#eceef2] truncate">{entry.name}</h3>
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150 truncate max-w-full"
                        >
                          <span className="truncate">{host}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEntry(entry);
                          setEntryModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                        title="Edit"
                        aria-label={`Edit ${entry.name}`}
                      >
                        <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (settings.confirmBeforeDelete) {
                            setEntryToDelete(entry);
                          } else {
                            void deletePassword(entry.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-[#717886] hover:text-[#d95358] transition-colors duration-150"
                        title="Delete"
                        aria-label={`Delete ${entry.name}`}
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  {entry.username && (
                    <div className="text-xs font-mono text-[#9da3af] truncate">{entry.username}</div>
                  )}

                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08]">
                    <span className="text-xs font-mono text-[#eceef2] truncate select-all">
                      {revealed ? entry.password : '••••••••••••'}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleReveal(entry.id)}
                        className="p-1.5 rounded-lg text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                        title={revealed ? 'Hide password' : 'Show password'}
                        aria-label={revealed ? 'Hide password' : 'Show password'}
                      >
                        {revealed ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyPassword(entry)}
                        className="p-1.5 rounded-lg text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                        title="Copy password"
                        aria-label={`Copy password for ${entry.name}`}
                      >
                        {copiedId === entry.id ? (
                          <Check className="w-4 h-4 text-[#3fa876]" strokeWidth={1.5} />
                        ) : (
                          <Copy className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#eceef2]/[0.08] flex items-center justify-between text-[11px] font-mono text-[#717886] tabular-nums">
                  <span>
                    Saved{' '}
                    {new Date(entry.updatedAt || entry.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#9da3af] hover:text-[#eceef2] flex items-center gap-1 transition-colors duration-150"
                  >
                    <span>Visit</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface-card rounded-xl divide-y divide-[#eceef2]/[0.06] overflow-hidden">
          {filteredPasswords.map((entry) => {
            const revealed = Boolean(revealedIds[entry.id]);
            const host = getHostLabel(entry.link);
            const href = normalizeHref(entry.link);

            return (
              <div
                key={entry.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#eceef2]/[0.02] transition-colors duration-150"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08] flex items-center justify-center font-mono text-xs text-[#eceef2] font-medium shrink-0">
                    {entry.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#eceef2] truncate">
                        {entry.name}
                      </span>
                      <span className="text-[11px] font-mono text-[#717886] truncate">
                        · {host}
                      </span>
                    </div>
                    {entry.username && (
                      <p className="text-[11px] font-mono text-[#9da3af] truncate mt-0.5">
                        {entry.username}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="text-xs font-mono text-[#eceef2] px-3 py-1 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] max-w-[160px] truncate">
                    {revealed ? entry.password : '••••••••••'}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleReveal(entry.id)}
                    className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                    aria-label={revealed ? 'Hide password' : 'Show password'}
                  >
                    {revealed ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyPassword(entry)}
                    className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                    aria-label={`Copy password for ${entry.name}`}
                  >
                    {copiedId === entry.id ? (
                      <Check className="w-4 h-4 text-[#3fa876]" strokeWidth={1.5} />
                    ) : (
                      <Copy className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                    aria-label={`Open ${entry.name}`}
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEntry(entry);
                      setEntryModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                    aria-label={`Edit ${entry.name}`}
                  >
                    <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (settings.confirmBeforeDelete) {
                        setEntryToDelete(entry);
                      } else {
                        void deletePassword(entry.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-[#717886] hover:text-[#d95358] transition-colors duration-150"
                    aria-label={`Delete ${entry.name}`}
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PasswordModal
        isOpen={entryModalOpen}
        entryToEdit={editingEntry}
        onClose={() => {
          setEntryModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={handleSaveEntry}
      />

      <MainLockModal
        mode={lockModalMode}
        onClose={() => setLockModalMode(null)}
        onSetupLock={enablePasswordMainLock}
        onRemoveLock={disablePasswordMainLock}
      />

      <ConfirmModal
        isOpen={Boolean(entryToDelete)}
        title="Delete Password"
        description={`Remove the saved password for "${entryToDelete?.name}"?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setEntryToDelete(null)}
      />
    </div>
  );
};
