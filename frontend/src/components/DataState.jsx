import { AlertTriangle, Inbox, LoaderCircle } from 'lucide-react';

export function LoadingState({ label = 'Loading…' }) {
  return <div className="data-state"><LoaderCircle className="spin" size={24} /><span>{label}</span></div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="data-state error-state">
      <AlertTriangle size={24} />
      <span>{message}</span>
      {onRetry && <button type="button" className="button button-secondary button-small" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Inbox size={26} /></div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

