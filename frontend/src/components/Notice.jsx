import { CheckCircle2, XCircle, X } from 'lucide-react';

export default function Notice({ notice, onClose }) {
  if (!notice) return null;
  const Icon = notice.type === 'error' ? XCircle : CheckCircle2;
  return (
    <div className={`notice notice-${notice.type || 'success'}`} role="status">
      <Icon size={19} />
      <span>{notice.message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss notification"><X size={16} /></button>
    </div>
  );
}

