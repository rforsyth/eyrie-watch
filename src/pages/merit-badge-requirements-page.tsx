import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MeritBadgeRequirementsData } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import { Card, CardContent, Button } from '../components/primitives';

export default function MeritBadgeRequirementsPage() {
  const { scoutId, badgeName } = useParams<{ scoutId: string; badgeName: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<MeritBadgeRequirementsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (scoutId && badgeName) {
      loadRequirements(scoutId, decodeURIComponent(badgeName));
    }
  }, [scoutId, badgeName]);

  const loadRequirements = async (id: string, badge: string) => {
    try {
      setLoading(true);
      setError(null);

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      const result = await window.electronAPI.meritBadges.getRequirements(id, badge);
      setData(result);
    } catch (err) {
      setError(
        `Failed to load requirements: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusDisplay = (status: MeritBadgeRequirementsData['status']): string => {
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

  const getStatusClass = (status: MeritBadgeRequirementsData['status']): string => {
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
    return <LoadingSpinner message="Loading requirements..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorMessage
          message={error}
          onRetry={() => scoutId && badgeName && loadRequirements(scoutId, decodeURIComponent(badgeName))}
        />
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}/merit-badges`)}>
          Back to Merit Badges
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <ErrorMessage message="Requirements data not found" />
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}/merit-badges`)}>
          Back to Merit Badges
        </Button>
      </div>
    );
  }

  const decodedBadgeName = badgeName ? decodeURIComponent(badgeName) : '';
  const completedCount = data.requirements.filter((r) => r.completed).length;
  const totalCount = data.requirements.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}/merit-badges`)}>
          ← Back to Merit Badges
        </Button>
      </div>

      <Card>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">{decodedBadgeName}</h2>
              <p className={`text-lg ${getStatusClass(data.status)}`}>
                {getStatusDisplay(data.status)}
              </p>
            </div>
            {data.hasReferenceData && totalCount > 0 && (
              <div className="text-center">
                <div className="text-3xl font-bold text-text">
                  {completedCount}/{totalCount}
                </div>
                <div className="text-sm text-muted mt-1">Requirements</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {!data.hasReferenceData ? (
        <Card>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-muted text-lg">
                No reference data available for this merit badge.
              </p>
              <p className="text-muted mt-2">
                Reference data can be imported from the Data Import page.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : data.requirements.length === 0 ? (
        <Card>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-muted text-lg">No requirements found for this badge.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-brand/10 border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold w-20">Code</th>
                  <th className="px-4 py-3 text-left font-semibold">Requirement</th>
                  <th className="px-4 py-3 text-center font-semibold w-24">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.requirements.map((req, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-border last:border-b-0 ${
                      req.completed ? 'bg-ok/5' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-sm whitespace-nowrap">{req.code}</td>
                    <td className="px-4 py-3">{req.description}</td>
                    <td className="px-4 py-3 text-center">
                      {req.completed ? (
                        <span className="text-ok font-medium">✓</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {data.status === 'completed' && (
        <Card>
          <CardContent className="text-center py-4">
            <p className="text-ok font-medium">
              🎉 This merit badge has been completed!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
