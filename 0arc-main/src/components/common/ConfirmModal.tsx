import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isDestructive = true,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d0e11]/85 sm:p-4"
      onClick={onCancel}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1e25] border border-[#eceef2]/[0.14] rounded-t-2xl sm:rounded-xl p-5 relative pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-3 right-3 text-[#717886] hover:text-[#eceef2] p-2 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
              isDestructive
                ? 'bg-[#d95358]/10 text-[#d95358] border-[#d95358]/25'
                : 'bg-[#14161b] text-[#9da3af] border-[#eceef2]/[0.08]'
            }`}
          >
            <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
          </div>

          <div className="flex-1 pr-6">
            <h3 className="text-sm font-medium text-[#eceef2] tracking-tight">{title}</h3>
            <p className="text-xs text-[#9da3af] mt-1 leading-relaxed">{description}</p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 pt-4 border-t border-[#eceef2]/[0.08]">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 sm:flex-none h-9 px-3.5 text-xs text-[#9da3af] hover:text-[#eceef2] rounded-lg hover:bg-[#eceef2]/[0.05] transition-colors duration-150"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 sm:flex-none h-9 px-4 text-xs font-medium rounded-lg transition-colors duration-150 ${
              isDestructive
                ? 'bg-[#d95358] hover:bg-[#e16469] text-[#0d0e11]'
                : 'bg-[#eceef2] hover:bg-white text-[#0d0e11]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
