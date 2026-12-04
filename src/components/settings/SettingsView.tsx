import React, { useState, useRef, Suspense } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import {
  Download,
  RotateCcw,
  Trash2,
  FileJson,
  AlertTriangle,
  Check,
  Wrench,
  FileText,
  Film,
  KeyRound,
  Lock,
  Laptop,
  X,
} from 'lucide-react';
import { NavigationTab } from '../../types';
import {
  decryptEncryptedBackupFile,
  isEncryptedBackupContent,
} from '../../utils/encryptedBackup';

const DeviceSyncModal = React.lazy(() =>
  import('./DeviceSyncModal').then((m) => ({ default: m.DeviceSyncModal }))
);

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    tools,
    notes,
    media,
    passwordCount,
    hasPasswordLock,
    isPasswordVaultUnlocked,
    exportAllJSON,
    exportCollectionJSON,
    exportEncryptedBackup,
    importJSON,
    importVaultPayload,
    clearAllData,
    resetToSampleData,
    addToast,
  } = useArchive();

  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showClearModal, setShowClearModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');

  // Encrypted .0arc export modal
  const [showExport0arcModal, setShowExport0arcModal] = useState(false);
  const [backupPassphrase, setBackupPassphrase] = useState('');
  const [backupConfirm, setBackupConfirm] = useState('');
  const [export0arcBusy, setExport0arcBusy] = useState(false);
  const [export0arcError, setExport0arcError] = useState<string | null>(null);

  // Encrypted .0arc import passphrase prompt
  const [pending0arcContent, setPending0arcContent] = useState<string | null>(null);
  const [restorePassphrase, setRestorePassphrase] = useState('');
  const [restore0arcBusy, setRestore0arcBusy] = useState(false);
  const [restore0arcError, setRestore0arcError] = useState<string | null>(null);

  // Zero-server Device Sync modal
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  const totalItems = tools.length + notes.length + media.length + passwordCount;

  const handleConfirmToggle = (checked: boolean) => {
    updateSettings({ confirmBeforeDelete: checked });
  };

  const handleDefaultViewChange = (tab: NavigationTab) => {
    updateSettings({ defaultArchiveView: tab });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportSuccess(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) {
        setImportError('File is empty');
        return;
      }

      if (isEncryptedBackupContent(content)) {
        setPending0arcContent(content);
        setRestorePassphrase('');
        setRestore0arcError(null);
      } else {
        const result = importJSON(content, importMode);
        if (result.success) {
          setImportSuccess(result.message);
        } else {
          setImportError(result.message);
        }
      }

      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.onerror = () => {
      setImportError('Failed to read selected file');
    };

    reader.readAsText(file);
  };

  const handleCreate0arcBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setExport0arcError(null);
    if (backupPassphrase.length < 4) {
      setExport0arcError('Passphrase must be at least 4 characters');
      return;
    }
    if (backupPassphrase !== backupConfirm) {
      setExport0arcError('Passphrases do not match');
      return;
    }
    setExport0arcBusy(true);
    try {
      await exportEncryptedBackup(backupPassphrase);
      setShowExport0arcModal(false);
      setBackupPassphrase('');
      setBackupConfirm('');
    } catch (err: unknown) {
      setExport0arcError(
        err instanceof Error ? err.message : 'Failed to encrypt backup'
      );
    } finally {
      setExport0arcBusy(false);
    }
  };

  const handleRestore0arcBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pending0arcContent) return;
    setRestore0arcError(null);
    setRestore0arcBusy(true);

    try {
      const payload = await decryptEncryptedBackupFile(
        pending0arcContent,
        restorePassphrase
      );
      const result = await importVaultPayload(payload, importMode);
      setPending0arcContent(null);
      setRestorePassphrase('');
      if (result.success) {
        setImportSuccess(result.message);
      } else {
        setImportError(result.message);
      }
    } catch (err: unknown) {
      setRestore0arcError(
        err instanceof Error ? err.message : 'Incorrect passphrase or invalid file'
      );
    } finally {
      setRestore0arcBusy(false);
    }
  };

  const handleExecuteClear = () => {
    if (confirmInput.trim().toUpperCase() === 'CLEAR') {
      clearAllData();
      setShowClearModal(false);
      setConfirmInput('');
    } else {
      addToast('Confirmation Failed', 'error', 'Type CLEAR to confirm deletion');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl pb-8">
      {/* Header */}
      <div className="pb-4 border-b border-[#eceef2]/[0.08]">
        <h1 className="text-xl font-medium text-[#eceef2] tracking-tight">
          Settings
        </h1>
        <p className="text-xs text-[#9da3af] mt-1">
          Vault preferences, encrypted backups, and local device sync
        </p>
      </div>

      {/* Zero-Server Device Sync */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-[#eceef2]">Device Sync</h2>

        <div className="surface-card rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-medium text-[#eceef2]">Direct Device-to-Device Transfer</h3>
            <p className="text-xs text-[#9da3af] mt-1 leading-relaxed">
              Sync your archive between Windows, Linux, Android, and web browsers over local Wi-Fi P2P or encrypted QR codes without a server
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSyncModalOpen(true)}
            className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] text-[#0d0e11] hover:bg-white text-xs font-medium transition-colors duration-150 shrink-0 whitespace-nowrap"
          >
            <Laptop className="w-4 h-4" strokeWidth={1.5} />
            <span>Sync Device</span>
          </button>
        </div>
      </div>

      {/* Vault Preferences */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-[#eceef2]">Vault Preferences</h2>

        <div className="surface-card rounded-xl p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
              Default View on Launch
            </label>
            <select
              value={settings.defaultArchiveView}
              onChange={(e) => handleDefaultViewChange(e.target.value as NavigationTab)}
              className="w-full sm:w-64 h-9 px-3 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] focus:outline-none focus:border-[#eceef2]/[0.24]"
            >
              <option value="overview">Overview</option>
              <option value="tools">Tools & Resources</option>
              <option value="notes">Personal Notes</option>
              <option value="watchlist">Watchlist</option>
              <option value="passwords">Passwords</option>
              <option value="favorites">Favorites</option>
            </select>
          </div>

          <div className="pt-4 border-t border-[#eceef2]/[0.08] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#eceef2]">Confirm Deletions</p>
              <p className="text-xs text-[#9da3af] mt-1">
                Show a confirmation dialog before deleting an archive item
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.confirmBeforeDelete}
              aria-label="Confirm deletions"
              onClick={() => handleConfirmToggle(!settings.confirmBeforeDelete)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-150 shrink-0 ${
                settings.confirmBeforeDelete ? 'bg-[#eceef2]' : 'bg-[#1b1e25] border border-[#eceef2]/[0.14]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full transition-transform duration-150 ${
                  settings.confirmBeforeDelete ? 'bg-[#0d0e11] translate-x-5' : 'bg-[#717886] translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Export Data */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-[#eceef2]">Export Data</h2>

        <div className="surface-card rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-medium text-[#eceef2]">Complete Archive Snapshot</h3>
              <p className="text-xs text-[#9da3af] mt-1 tabular-nums leading-relaxed">
                Download an encrypted <span className="font-mono text-[#eceef2]">.0arc</span> backup (including Passwords and Main Lock) or plaintext JSON of {totalItems} items
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setBackupPassphrase('');
                  setBackupConfirm('');
                  setExport0arcError(null);
                  setShowExport0arcModal(true);
                }}
                className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-[#eceef2] text-[#0d0e11] hover:bg-white text-xs font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Export .0arc Backup</span>
              </button>

              <button
                type="button"
                onClick={exportAllJSON}
                className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-[#1b1e25] hover:bg-[#eceef2]/[0.08] border border-[#eceef2]/[0.08] text-[#eceef2] text-xs font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>JSON</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#eceef2]/[0.08]">
            <p className="text-[11px] font-mono text-[#717886] mb-2.5">
              Export by section{hasPasswordLock && !isPasswordVaultUnlocked ? ' (unlock Passwords for plain JSON)' : ''}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => exportCollectionJSON('tools')}
                className="h-9 flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0d0e11] hover:bg-[#1b1e25] text-[#9da3af] hover:text-[#eceef2] border border-[#eceef2]/[0.08] transition-colors duration-150 font-mono text-[11px]"
              >
                <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Tools JSON</span>
              </button>
              <button
                type="button"
                onClick={() => exportCollectionJSON('notes')}
                className="h-9 flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0d0e11] hover:bg-[#1b1e25] text-[#9da3af] hover:text-[#eceef2] border border-[#eceef2]/[0.08] transition-colors duration-150 font-mono text-[11px]"
              >
                <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Notes JSON</span>
              </button>
              <button
                type="button"
                onClick={() => exportCollectionJSON('watchlist')}
                className="h-9 flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0d0e11] hover:bg-[#1b1e25] text-[#9da3af] hover:text-[#eceef2] border border-[#eceef2]/[0.08] transition-colors duration-150 font-mono text-[11px]"
              >
                <Film className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Watchlist JSON</span>
              </button>
              <button
                type="button"
                onClick={() => exportCollectionJSON('passwords')}
                className="h-9 flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0d0e11] hover:bg-[#1b1e25] text-[#9da3af] hover:text-[#eceef2] border border-[#eceef2]/[0.08] transition-colors duration-150 font-mono text-[11px]"
              >
                <KeyRound className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Passwords JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Import Data */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-[#eceef2]">Import Data</h2>

        <div className="surface-card rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-xs font-medium text-[#eceef2]">Restore from Backup</h3>
            <p className="text-xs text-[#9da3af] mt-1">
              Load an encrypted <span className="font-mono text-[#eceef2]">.0arc</span> vault backup or a <span className="font-mono text-[#eceef2]">.json</span> snapshot
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.08]">
            <span className="text-[11px] font-mono text-[#9da3af]">Mode</span>
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-[#eceef2]">
                <input
                  type="radio"
                  name="import-mode"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="accent-[#eceef2]"
                />
                <span>Merge (keep existing)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-[#eceef2]">
                <input
                  type="radio"
                  name="import-mode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="accent-[#eceef2]"
                />
                <span>Replace All</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".0arc,.json,application/json,application/octet-stream"
              onChange={handleFileUpload}
              className="hidden"
              id="json-file-picker"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 flex items-center gap-2 px-3.5 rounded-lg bg-[#1b1e25] hover:bg-[#eceef2]/[0.08] text-[#eceef2] border border-[#eceef2]/[0.1] text-xs font-mono transition-colors duration-150"
            >
              <FileJson className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
              <span>Select .0arc / .json File</span>
            </button>
            <span className="text-[11px] font-mono text-[#717886]">.0arc encrypted or .json</span>
          </div>

          {importSuccess && (
            <div className="p-3 rounded-lg bg-[#3fa876]/10 border border-[#3fa876]/25 text-xs text-[#3fa876] flex items-center gap-2 font-mono">
              <Check className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{importSuccess}</span>
            </div>
          )}

          {importError && (
            <div className="p-3 rounded-lg bg-[#d95358]/10 border border-[#d95358]/25 text-xs text-[#d95358] flex items-center gap-2 font-mono">
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{importError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-[#d95358]">Danger Zone</h2>

        <div className="surface-card rounded-xl p-5 space-y-4 border-[#d95358]/25">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-medium text-[#eceef2]">Reset Vault Preferences</h3>
              <p className="text-xs text-[#9da3af] mt-1">
                Restores default launch view and deletion confirmation settings
              </p>
            </div>

            <button
              type="button"
              onClick={resetToSampleData}
              className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-[#1b1e25] hover:bg-[#eceef2]/[0.08] border border-[#eceef2]/[0.08] text-xs font-mono text-[#eceef2] transition-colors duration-150 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#9da3af]" strokeWidth={1.5} />
              <span>Reset Preferences</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#eceef2]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-medium text-[#d95358]">Clear All Vault Data</h3>
              <p className="text-xs text-[#9da3af] mt-1">
                Permanently wipes all saved tools, notes, watchlist items, and passwords from local storage
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmInput('');
                setShowClearModal(true);
              }}
              className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-[#d95358]/10 hover:bg-[#d95358]/20 border border-[#d95358]/25 text-xs font-mono text-[#d95358] transition-colors duration-150 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Erase All</span>
            </button>
          </div>
        </div>
      </div>

      {/* Export Encrypted .0arc Modal */}
      {showExport0arcModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
          onClick={() => setShowExport0arcModal(false)}
        >
          <form
            onSubmit={handleCreate0arcBackup}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[#1b1e25] border border-[#eceef2]/[0.14] rounded-t-2xl sm:rounded-xl p-5 sm:p-6 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-[#eceef2] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-[#eceef2]">Export Encrypted .0arc Backup</h3>
                  <p className="text-xs text-[#9da3af] mt-0.5 leading-relaxed">
                    Protected with PBKDF2-SHA-512 and AES-256-GCM. Includes Passwords and your Main Lock
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExport0arcModal(false)}
                className="p-1.5 -mr-1.5 text-[#717886] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                  Backup Passphrase
                </label>
                <input
                  type="password"
                  autoFocus
                  required
                  value={backupPassphrase}
                  onChange={(e) => setBackupPassphrase(e.target.value)}
                  placeholder="At least 4 characters"
                  className="w-full h-10 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                  Confirm Passphrase
                </label>
                <input
                  type="password"
                  required
                  value={backupConfirm}
                  onChange={(e) => setBackupConfirm(e.target.value)}
                  placeholder="Re-enter passphrase"
                  className="w-full h-10 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24]"
                />
              </div>
            </div>

            {export0arcError && (
              <p className="text-[11px] font-mono text-[#d95358]">{export0arcError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={() => setShowExport0arcModal(false)}
                className="h-9 px-3.5 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={export0arcBusy}
                className="h-9 px-4 text-xs font-medium bg-[#eceef2] text-[#0d0e11] hover:bg-white disabled:opacity-50 rounded-lg transition-colors duration-150"
              >
                {export0arcBusy ? 'Encrypting...' : 'Download .0arc'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Restore Encrypted .0arc Modal */}
      {pending0arcContent && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
          onClick={() => setPending0arcContent(null)}
        >
          <form
            onSubmit={handleRestore0arcBackup}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[#1b1e25] border border-[#eceef2]/[0.14] rounded-t-2xl sm:rounded-xl p-5 sm:p-6 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-[#eceef2] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-[#eceef2]">Decrypt .0arc Vault</h3>
                  <p className="text-xs text-[#9da3af] mt-0.5 leading-relaxed">
                    Enter the passphrase used when this encrypted backup was created ({importMode === 'replace' ? 'Replace All' : 'Merge'} mode)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPending0arcContent(null)}
                className="p-1.5 -mr-1.5 text-[#717886] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                Backup Passphrase
              </label>
              <input
                type="password"
                autoFocus
                required
                value={restorePassphrase}
                onChange={(e) => setRestorePassphrase(e.target.value)}
                placeholder="Enter backup passphrase"
                className="w-full h-10 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24]"
              />
            </div>

            {restore0arcError && (
              <p className="text-[11px] font-mono text-[#d95358]">{restore0arcError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={() => setPending0arcContent(null)}
                className="h-9 px-3.5 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={restore0arcBusy}
                className="h-9 px-4 text-xs font-medium bg-[#eceef2] text-[#0d0e11] hover:bg-white disabled:opacity-50 rounded-lg transition-colors duration-150"
              >
                {restore0arcBusy ? 'Decrypting...' : 'Restore Vault'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Zero-Server Device Sync Modal */}
      {syncModalOpen && (
        <Suspense fallback={null}>
          <DeviceSyncModal
            isOpen={syncModalOpen}
            onClose={() => setSyncModalOpen(false)}
          />
        </Suspense>
      )}

      {/* Clear All Confirmation Modal */}
      {showClearModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
          onClick={() => setShowClearModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-[#1b1e25] border border-[#d95358]/30 rounded-t-2xl sm:rounded-xl p-5 sm:p-6 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#d95358]/10 border border-[#d95358]/25 text-[#d95358] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#eceef2]">Erase Local Vault Data?</h3>
                <p className="text-xs text-[#9da3af] mt-1 leading-relaxed">
                  This action cannot be undone. All entries in browser local storage will be permanently deleted
                </p>
              </div>
            </div>

            <div className="p-3 bg-[#14161b] rounded-lg border border-[#eceef2]/[0.08]">
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                Type <span className="text-[#d95358] font-medium">CLEAR</span> to confirm
              </label>
              <input
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder="CLEAR"
                className="w-full h-10 px-3 rounded-lg bg-[#0d0e11] border border-[#eceef2]/[0.1] text-xs font-mono text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#d95358]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteClear}
                disabled={confirmInput.trim().toUpperCase() !== 'CLEAR'}
                className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#d95358] hover:bg-[#e16469] disabled:opacity-40 rounded-lg transition-colors duration-150"
              >
                Permanently Erase
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
