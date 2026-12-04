import React from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useArchive();

  return (
    <div className="fixed z-50 flex flex-col gap-2 pointer-events-none left-3 right-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-sm sm:w-full">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const icons = {
            success: <CheckCircle2 className="w-4 h-4 text-[#3fa876] shrink-0" strokeWidth={1.5} />,
            info: <Info className="w-4 h-4 text-[#9da3af] shrink-0" strokeWidth={1.5} />,
            warning: <AlertTriangle className="w-4 h-4 text-[#d99b38] shrink-0" strokeWidth={1.5} />,
            error: <XCircle className="w-4 h-4 text-[#d95358] shrink-0" strokeWidth={1.5} />,
          };

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6, transition: { duration: 0.14 } }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-[#1b1e25] border border-[#eceef2]/[0.14] group"
            >
              <div className="mt-0.5">{icons[toast.type]}</div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-medium text-[#eceef2] leading-snug tracking-tight">
                  {toast.title}
                </h4>
                {toast.message && (
                  <p className="text-[11px] text-[#9da3af] mt-0.5 leading-relaxed break-words font-mono">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#717886] hover:text-[#eceef2] p-1.5 -mr-1.5 -mt-1.5 rounded-lg hover:bg-[#eceef2]/[0.06] transition-colors duration-150"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
