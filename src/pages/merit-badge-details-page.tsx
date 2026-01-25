import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MeritBadgeStatus, MeritBadgeInfo } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import { Card, CardContent, Button } from '../components/primitives';

export default function MeritBadgeDetailsPage() {
  const { scoutId } = useParams<{ scoutId: string }>();
  const navigate = useNavigate();
  const [badgeStatus, setBadgeStatus] = useState<MeritBadgeStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (scoutId) {
      loadMeritBadges(scoutId);
    }
  }, [scoutId]);

  const loadMeritBadges = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      const status = await window.electronAPI.meritBadges.getForScout(id);
      setBadgeStatus(status);
    } catch (err) {
      setError(
        `Failed to load merit badges: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusDisplay = (status: MeritBadgeInfo['status']): string => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'not_started':
        return 'Not Started';
      default:
        return status;
    }
  };

  const getStatusClass = (status: MeritBadgeInfo['status']): string => {
    switch (status) {
      case 'completed':
        return 'text-ok';
      case 'in_progress':
        return 'text-brand';
      case 'not_started':
        return 'text-muted';
      default:
        return '';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading merit badges..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={error} onRetry={() => scoutId && loadMeritBadges(scoutId)} />
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}`)}>
          Back to Scout Details
        </Button>
      </div>
    );
  }

  if (!badgeStatus) {
    return (
      <div className="space-y-4">
        <ErrorMessage message="Merit badge data not found" />
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}`)}>
          Back to Scout Details
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}`)}>
          ← Back to Scout Details
        </Button>
      </div>

      <Card>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-text">{badgeStatus.summary.completed}</div>
              <div className="text-sm text-muted mt-1">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-text">{badgeStatus.summary.inProgress}</div>
              <div className="text-sm text-muted mt-1">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-text">
                {badgeStatus.summary.completed + badgeStatus.summary.inProgress}
              </div>
              <div className="text-sm text-muted mt-1">Total</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-text">
                {badgeStatus.summary.eagleCompleted}/{badgeStatus.summary.eagleRequired}
              </div>
              <div className="text-sm text-muted mt-1">Eagle Required</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-brand/10 border-b border-border">
                <th className="px-4 py-3 text-left font-semibold">Name</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Requirements</th>
              </tr>
            </thead>
            <tbody>
              {badgeStatus.badges.map((badge, idx) => (
                <tr
                  key={idx}
                  className={`border-b border-border last:border-b-0 ${
                    badge.isEagleRequired ? 'bg-warn/10' : ''
                  } cursor-pointer hover:bg-bg`}
                  onClick={() => {
                    navigate(`/scouts/${scoutId}/merit-badges/${encodeURIComponent(badge.name)}`);
                  }}
                >
                  <td className="px-4 py-3">
                    <span className="font-medium">{badge.name}</span>
                    {badge.isEagleRequired && (
                      <span className="ml-2 text-xs text-warn font-medium">(Eagle)</span>
                    )}
                  </td>
                  <td className={`px-4 py-3 ${getStatusClass(badge.status)}`}>
                    {getStatusDisplay(badge.status)}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {badge.status !== 'not_started' && badge.requirementsTotal > 0
                      ? `${badge.requirementsCompleted}/${badge.requirementsTotal}`
                      : badge.status === 'not_started'
                        ? '—'
                        : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <h3 className="text-lg font-bold">Legend</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span>
                Rows with <span className="bg-warn/10 px-1">yellow background</span> are Eagle-required badges
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span>Click on any badge to view its requirements</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span>
                For Eagle choice groups (e.g., Emergency Preparedness OR Lifesaving), only one option is shown if neither has been started
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
