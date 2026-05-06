import { useApp } from '../context/AppContext';
import { X, CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';

const icons = {
  success: <CheckCircle className="w-5 h-5 text-[#00FFAB]" />,
  warning: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
  error: <XCircle className="w-5 h-5 text-red-400" />,
  info: <Info className="w-5 h-5 text-blue-400" />,
};

const colors = {
  success: 'border-[#00FFAB33] bg-[#00FFAB11]',
  warning: 'border-yellow-500/20 bg-yellow-500/10',
  error: 'border-red-500/20 bg-red-500/10',
  info: 'border-blue-500/20 bg-blue-500/10',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border glass animate-slide-up ${colors[toast.type]} shadow-2xl max-w-sm`}
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          {icons[toast.type]}
          <span className="text-sm text-textPrimary flex-1">{toast.message}</span>
          <button onClick={() => removeToast(toast.id)} className="text-textSecondary hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
