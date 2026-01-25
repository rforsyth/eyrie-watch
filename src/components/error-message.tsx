import { Button } from './primitives';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ErrorMessage({ message, onRetry, onDismiss }: ErrorMessageProps) {
  return (
    <div
      className="flex items-start gap-4 p-4 bg-danger/10 border border-danger/30 rounded-lg"
      role="alert"
    >
      <span className="text-xl flex-shrink-0">⚠️</span>
      <div className="flex-1">
        <p className="text-danger mb-3">{message}</p>
        <div className="flex gap-2">
          {onRetry && (
            <Button variant="primary" onClick={onRetry}>
              Retry
            </Button>
          )}
          {onDismiss && (
            <Button variant="secondary" onClick={onDismiss}>
              Dismiss
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
