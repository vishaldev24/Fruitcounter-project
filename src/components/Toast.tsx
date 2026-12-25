import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Info } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastProps {
  message: string | null;
  variant?: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
}

export function Toast({
  message,
  variant = 'success',
  actionLabel,
  onAction,
}: ToastProps) {
  const bg =
    variant === 'error'
      ? '#A22933'
      : variant === 'info'
      ? '#1D2930'
      : '#0D3829';

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role={variant === 'error' ? 'alert' : 'status'}
          aria-live={variant === 'error' ? 'assertive' : 'polite'}
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          style={{ backgroundColor: bg }}
          className="fixed bottom-4 left-1/2 z-[70] flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 text-[12.5px] font-medium text-[#FBF9F5] shadow-[0_14px_34px_rgba(16,25,32,0.3)] sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0 sm:px-5 sm:py-3 sm:text-[13.5px]"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/18">
            {variant === 'error' ? (
              <AlertCircle className="h-3.5 w-3.5" />
            ) : variant === 'info' ? (
              <Info className="h-3.5 w-3.5" />
            ) : (
              <Check className="h-3 w-3" />
            )}
          </span>
          <span className="truncate">{message}</span>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="ml-1 shrink-0 border-l border-white/25 pl-3 text-[12.5px] font-semibold text-[#FFE333] hover:underline cursor-pointer"
            >
              {actionLabel}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
