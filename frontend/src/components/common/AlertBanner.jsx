import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export default function AlertBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const icons = {
    error: <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />,
    success: <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />,
    warning: <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />,
    info: <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />,
  };

  return (
    <div className={`alert alert-${type}`} role="alert">
      {icons[type] || icons.info}
      <div style={{ flex: 1 }}>{message}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'inherit',
            padding: 2,
          }}
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
