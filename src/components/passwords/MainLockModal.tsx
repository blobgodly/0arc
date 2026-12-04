import React, { useState, useEffect } from 'react';
import { pickRandomSecurityQuestion } from '../../utils/passwordVaultCrypto';
import { X, Lock, ShieldCheck, Eye, EyeOff, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';

interface MainLockModalProps {
  mode: 'setup' | 'remove' | null;
  onClose: () => void;
  onSetupLock: (
    mainPassword: string,
    recoveryQuestion: string,
    recoveryAnswer: string
  ) => Promise<void>;
  onRemoveLock: (currentPassword: string) => Promise<void>;
}

export const MainLockModal: React.FC<MainLockModalProps> = ({
  mode,
  onClose,
  onSetupLock,
  onRemoveLock,
}) => {
  const [step, setStep] = useState<'password' | 'question'>('password');
  const [mainPassword, setMainPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [randomQuestion, setRandomQuestion] = useState(() => pickRandomSecurityQuestion());
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!mode) return;
    setStep('password');
    setMainPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setRandomQuestion(pickRandomSecurityQuestion());
    setRecoveryAnswer('');
    setError(null);
    setBusy(false);
  }, [mode]);

  if (!mode) return null;

  const inputClass =
    'w-full h-10 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.24] font-mono';

  const handleStepOneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mainPassword.length < 4) {
      setError('Main lock password must be at least 4 characters.');
      return;
    }
    if (mainPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setRandomQuestion(pickRandomSecurityQuestion());
    setStep('question');
  };

  const handleActivateLock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!recoveryAnswer.trim()) {
      setError('Please enter an answer so you can reset the lock if you forget it.');
      return;
    }
    setBusy(true);
    try {
      await onSetupLock(mainPassword, randomQuestion, recoveryAnswer);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enable main lock.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveLock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!mainPassword) {
      setError('Enter your current main lock password.');
      return;
    }
    setBusy(true);
    try {
      await onRemoveLock(mainPassword);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Incorrect main lock password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1e25] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col border border-[#eceef2]/[0.14] pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#eceef2]/15 sm:hidden shrink-0" />

        <div className="flex items-center justify-between px-5 h-12 border-b border-[#eceef2]/[0.08]">
          <div className="flex items-center gap-2">
            {mode === 'setup' ? (
              <ShieldCheck className="w-4 h-4 text-[#d99b38]" strokeWidth={1.5} />
            ) : (
              <Lock className="w-4 h-4 text-[#9da3af]" strokeWidth={1.5} />
            )}
            <h2 className="text-sm font-medium text-[#eceef2] tracking-tight">
              {mode === 'setup'
                ? step === 'password'
                  ? 'Set Passwords Main Lock'
                  : 'Recovery Security Question'
                : 'Remove Main Lock'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="text-[#717886] hover:text-[#eceef2] p-1.5 -mr-1.5 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {mode === 'setup' && step === 'password' && (
          <form onSubmit={handleStepOneSubmit} className="p-5 space-y-4">
            <p className="text-xs text-[#9da3af] leading-relaxed">
              Encrypts the Passwords section in local storage using AES-256-GCM and PBKDF2-SHA-512.
              Your lock password is saved once, followed by a recovery question
            </p>

            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                Main Lock Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  minLength={4}
                  placeholder="Choose a lock password"
                  value={mainPassword}
                  onChange={(e) => setMainPassword(e.target.value)}
                  className={`${inputClass} pr-10`}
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

            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                Confirm Lock Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={4}
                placeholder="Re-enter lock password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#d95358]/10 border border-[#d95358]/25 text-xs text-[#d95358] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#eceef2] hover:bg-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Save & Continue
              </button>
            </div>
          </form>
        )}

        {mode === 'setup' && step === 'question' && (
          <form onSubmit={handleActivateLock} className="p-5 space-y-4">
            <p className="text-xs text-[#9da3af] leading-relaxed">
              Answer a security question so you can reset your main lock if you ever forget the password
            </p>

            <div className="p-3.5 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#717886]">
                  Recovery question
                </span>
                <button
                  type="button"
                  onClick={() => setRandomQuestion((prev) => pickRandomSecurityQuestion(prev))}
                  className="flex items-center gap-1.5 text-[11px] font-mono text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                >
                  <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>New question</span>
                </button>
              </div>
              <p className="text-xs font-medium text-[#eceef2] leading-relaxed">{randomQuestion}</p>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                Your Answer (case-insensitive)
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter a memorable answer"
                value={recoveryAnswer}
                onChange={(e) => setRecoveryAnswer(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#d95358]/10 border border-[#d95358]/25 text-xs text-[#d95358] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || !recoveryAnswer.trim()}
                className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#eceef2] hover:bg-white disabled:opacity-40 rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                <span>{busy ? 'Encrypting Vault...' : 'Activate Main Lock'}</span>
              </button>
            </div>
          </form>
        )}

        {mode === 'remove' && (
          <form onSubmit={handleRemoveLock} className="p-5 space-y-4">
            <p className="text-xs text-[#9da3af] leading-relaxed">
              Enter your current main lock password to remove encryption from the Passwords section.
              Your saved credentials remain stored locally
            </p>

            <div>
              <label className="block text-[11px] font-mono text-[#9da3af] mb-1.5">
                Current Main Lock Password
              </label>
              <input
                type="password"
                required
                autoFocus
                placeholder="Enter main lock password"
                value={mainPassword}
                onChange={(e) => setMainPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#d95358]/10 border border-[#d95358]/25 text-xs text-[#d95358] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="flex-1 sm:flex-none h-9 px-4 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || !mainPassword}
                className="flex-1 sm:flex-none h-9 px-4 text-xs font-medium text-[#0d0e11] bg-[#d95358] hover:bg-[#e16469] disabled:opacity-40 rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                <span>{busy ? 'Verifying...' : 'Remove Main Lock'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
