import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ScoutDetails, DetailLevel } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import Toast from '../components/toast';
import { useToast } from '../hooks/use-toast';
import { formatTimeTo18 } from '../utils/time-format';
import { Card, CardContent, Button, Chip, Select } from '../components/primitives';

export default function ScoutDetailsPage() {
  const { scoutId } = useParams<{ scoutId: string }>();
  const navigate = useNavigate();
  const [details, setDetails] = useState<ScoutDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailLevel, setDetailLevel] = useState<DetailLevel>(DetailLevel.Medium);
  const [summary, setSummary] = useState<string>('');
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const { toasts, hideToast, showSuccess, showError } = useToast();

  useEffect(() => {
    if (scoutId) {
      loadScoutDetails(scoutId);
    }
  }, [scoutId]);

  const loadScoutDetails = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      const scoutDetails = await window.electronAPI.scouts.getDetails(id);
      setDetails(scoutDetails);
    } catch (err) {
      setError(
        `Failed to load scout details: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!scoutId) return;

    try {
      setGeneratingSummary(true);

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      const summaryText = await window.electronAPI.summary.generate(scoutId, detailLevel);
      setSummary(summaryText);
      showSuccess('Status summary generated successfully');
    } catch (err) {
      const errorMsg = `Failed to generate summary: ${err instanceof Error ? err.message : 'Unknown error'}`;
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleCopySummary = () => {
    navigator.clipboard.writeText(summary);
    showSuccess('Summary copied to clipboard');
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading scout details..." />;
  }

  if (error && !details) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={error} onRetry={() => scoutId && loadScoutDetails(scoutId)} />
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to Scout List
        </Button>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="space-y-4">
        <ErrorMessage message="Scout not found" />
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to Scout List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => hideToast(toast.id)}
          />
        ))}
      </div>

      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={() => navigate('/')}>
          ← Back to Scout List
        </Button>
        <h2 className="text-2xl font-bold">{details.scout.name}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Basic Information */}
        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Current Rank:</span>
                <span className="text-sm font-medium">{details.currentRank}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Rank Earned:</span>
                <span className="text-sm font-medium">{formatDate(details.currentRankDate)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Age:</span>
                <span className="text-sm font-medium">{details.age} years</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Time to 18:</span>
                <span
                  className={`text-sm font-medium ${details.daysTo18 < 365 ? 'text-warn' : ''}`}
                >
                  {formatTimeTo18(details.daysTo18)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Patrol:</span>
                <span className="text-sm font-medium">{details.scout.patrol || 'N/A'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Position of Responsibility */}
        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold mb-4">Position of Responsibility (POR)</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Current Position:</span>
                <span className="text-sm font-medium">
                  {details.porStatus.currentPosition || 'None'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Total Days (since rank):</span>
                <span className="text-sm font-medium">
                  {details.porStatus.daysCompleted} / {details.porStatus.daysRequired}
                </span>
              </div>
              {details.porStatus.positions.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold mb-2">Positions Since Current Rank:</h4>
                  <ul className="space-y-2">
                    {details.porStatus.positions.map((pos, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-lg bg-bg border border-border"
                      >
                        <div>
                          <span className="text-sm font-medium">{pos.positionName}</span>
                          <span className="text-xs text-muted ml-2">
                            {formatDate(pos.startDate)} - {pos.endDate ? formatDate(pos.endDate) : 'Present'}
                          </span>
                        </div>
                        <span className="text-sm text-muted">{pos.daysCountedForRank} days</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Service Hours */}
        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold mb-4">Service Hours (Since Current Rank)</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Service Hours:</span>
                <span className="text-sm font-medium">
                  {details.serviceHoursStatus.serviceHours} /{' '}
                  {details.serviceHoursStatus.serviceRequired}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Conservation Hours:</span>
                <span className="text-sm font-medium">
                  {details.serviceHoursStatus.conservationHours} /{' '}
                  {details.serviceHoursStatus.conservationRequired}
                </span>
              </div>
              {details.serviceHoursStatus.projects.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold mb-2">Service Projects:</h4>
                  <ul className="space-y-2">
                    {details.serviceHoursStatus.projects.map((project, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-lg bg-bg border border-border"
                      >
                        <div>
                          <span className="text-sm font-medium">{project.activityName}</span>
                          {project.isConservation && (
                            <Chip tone="info" className="ml-2 text-xs">Conservation</Chip>
                          )}
                          <span className="text-xs text-muted ml-2">
                            {formatDate(project.activityDate)}
                          </span>
                        </div>
                        <span className="text-sm text-muted">{project.hourCount} hrs</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Merit Badges Summary */}
        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold mb-4">Merit Badges</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Completed:</span>
                <span className="text-sm font-medium">{details.meritBadgesSummary.completed}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Required for Next Rank:</span>
                <span className="text-sm font-medium">{details.meritBadgesSummary.required}</span>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate(`/scouts/${scoutId}/merit-badges`)}
                className="w-full mt-2"
              >
                View Merit Badge Details
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rank Progress */}
      <Card>
        <CardContent>
          <h3 className="text-lg font-semibold mb-4">Progress to Next Rank</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted">Activity Time:</span>
                <span className="text-sm font-medium">
                  {details.rankProgress.activityTimeCompleted} /{' '}
                  {details.rankProgress.activityTimeRequired} months
                </span>
              </div>
              <div className="w-full h-2 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (details.rankProgress.activityTimeCompleted / details.rankProgress.activityTimeRequired) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <h4 className="text-md font-semibold mb-3">Requirements Completed</h4>
              {details.rankProgress.requirementsCompleted.length === 0 ? (
                <p className="text-sm text-muted">No requirements completed yet</p>
              ) : (
                <ul className="space-y-2">
                  {details.rankProgress.requirementsCompleted.map((req, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-2 rounded-lg bg-ok/10 border border-ok/30"
                    >
                      <Chip tone="ok" className="flex-shrink-0">
                        {req.code}
                      </Chip>
                      <span className="text-sm text-ok flex-1">{req.description}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h4 className="text-md font-semibold mb-3">Requirements Needed</h4>
              {details.rankProgress.requirementsNeeded.length === 0 ? (
                <p className="text-sm text-muted">All requirements completed!</p>
              ) : (
                <ul className="space-y-2">
                  {details.rankProgress.requirementsNeeded.map((req, idx) => {
                    const isLongest =
                      details.rankProgress.longestTimeRequirement &&
                      req.code === details.rankProgress.longestTimeRequirement.code;
                    return (
                      <li
                        key={idx}
                        className={`flex items-start gap-3 p-2 rounded-lg ${
                          isLongest
                            ? 'bg-warn/10 border border-warn/30'
                            : 'bg-bg border border-border'
                        }`}
                      >
                        <Chip tone={isLongest ? 'warn' : 'neutral'} className="flex-shrink-0">
                          {req.code}
                        </Chip>
                        <span className="text-sm flex-1">{req.description}</span>
                        {req.minDays > 0 && (
                          <span
                            className={`text-xs font-medium flex-shrink-0 ${isLongest ? 'text-warn' : 'text-muted'}`}
                          >
                            {req.minDays} days
                            {isLongest && ' (Longest)'}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Eagle Merit Badges */}
      <Card>
        <CardContent>
          <h3 className="text-lg font-semibold mb-4">Eagle-Required Merit Badges</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <h4 className="text-md font-semibold mb-3">
                Completed ({details.eagleMeritBadges.completed.length})
              </h4>
              <ul className="space-y-2">
                {details.eagleMeritBadges.completed.map((badge, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Chip tone="ok">{badge}</Chip>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-md font-semibold mb-3">
                In Progress ({details.eagleMeritBadges.inProgress.length})
              </h4>
              <ul className="space-y-2">
                {details.eagleMeritBadges.inProgress.map((badge, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Chip tone="info">{badge}</Chip>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-md font-semibold mb-3">
                Needed ({details.eagleMeritBadges.needed.length})
              </h4>
              <ul className="space-y-2">
                {details.eagleMeritBadges.needed.map((badge, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Chip tone="neutral">{badge}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Summary Generator */}
      <Card>
        <CardContent>
          <h3 className="text-lg font-semibold mb-2">Generate Status Summary</h3>
          <p className="text-sm text-muted mb-4">
            Create an email-ready summary of this scout's advancement status
          </p>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-4">
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted">Detail Level:</span>
              <Select
                value={detailLevel}
                onChange={(e) => setDetailLevel(e.target.value as DetailLevel)}
                className="w-40"
              >
                <option value={DetailLevel.High}>High Detail</option>
                <option value={DetailLevel.Medium}>Medium Detail</option>
                <option value={DetailLevel.Low}>Low Detail</option>
              </Select>
            </label>

            <Button variant="primary" onClick={handleGenerateSummary} disabled={generatingSummary}>
              {generatingSummary ? 'Generating...' : 'Generate Summary'}
            </Button>
          </div>

          {summary && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-semibold">Status Summary</h4>
                <Button variant="secondary" onClick={handleCopySummary}>
                  Copy to Clipboard
                </Button>
              </div>
              <pre className="p-4 bg-bg border border-border rounded-lg text-sm whitespace-pre-wrap overflow-x-auto">
                {summary}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
