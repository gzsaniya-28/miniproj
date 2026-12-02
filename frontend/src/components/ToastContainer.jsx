import { useApp } from '../context/AppContext';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

const ICONS = {
  success: <CheckCircle size={18} color="#176B45" />,
  error: <AlertCircle size={18} color="#B91C1C" />,
  warning: <AlertTriangle size={18} color="#B45309" />,
  info: <Info size={18} color="#0F766E" />,
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {ICONS[t.type] || ICONS.info}
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            type="button"
            onClick={() => removeToast(t.id)}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', padding: 2 }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
