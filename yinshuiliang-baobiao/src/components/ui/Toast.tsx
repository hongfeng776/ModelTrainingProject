import { useEffect } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useSettingsStore } from '@/store';
import { cn } from '@/lib/utils';

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: 'bg-success-50 border-success-200 text-success-800',
  error: 'bg-danger-50 border-danger-200 text-danger-800',
  warning: 'bg-warning-50 border-warning-200 text-warning-800',
  info: 'bg-primary-50 border-primary-200 text-primary-800',
};

const iconColorMap = {
  success: 'text-success-500',
  error: 'text-danger-500',
  warning: 'text-warning-500',
  info: 'text-primary-500',
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useSettingsStore();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.type];
        return (
          <div
            key={toast.id}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg animate-slide-up min-w-[300px] max-w-md',
              colorMap[toast.type]
            )}
          >
            <Icon className={cn('w-5 h-5 flex-shrink-0', iconColorMap[toast.type])} />
            <div className="flex-1 flex items-center gap-3">
              <p className="text-sm">{toast.message}</p>
              {toast.action && (
                <button
                  onClick={toast.action.onClick}
                  className="px-2 py-1 text-xs font-medium bg-white/80 hover:bg-white rounded border border-black/10 transition-colors whitespace-nowrap"
                >
                  {toast.action.label}
                </button>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-black/5 rounded transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export const useToast = () => {
  const { addToast, removeToast } = useSettingsStore();
  return { addToast, removeToast };
};
