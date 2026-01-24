import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MeritBadgeStatus } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import { Card, CardContent, Button, Chip } from '../components/primitives';

interface MeritBadgeWithTime {
  name: string;
  requirementsCompleted?: number;
  requirementsTotal?: number;
  longestTimeRequirement?: {
    code: string;
    description: string;
    minDays: number;
  } | null;
  comment?: string;
  isEagleRequired?: boolean;
}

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
      setError(`Failed to load merit badges: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const sortBadges = (badges: any[]): MeritBadgeWithTime[] => {
    // Sort by Eagle-required first, then alphabetically
    return [...badges].sort((a, b) => {
      // Eagle-required badges come first
      if (a.isEagleRequired && !b.isEagleRequired) return -1;
      if (!a.isEagleRequired && b.isEagleRequired) return 1;
      
      // Then sort alphabetically by name
      return a.name.localeCompare(b.name);
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading merit badges..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorMessage 
          message={error}
          onRetry={() => scoutId && loadMeritBadges(scoutId)}
        />
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}`)}>
          Back to Scout Details
        </Button>
      </div>
    );
  }

  if (!badgeStatus) {
    return (
      <div className="space-y-4">
        <ErrorMessage 
          message="Merit badge data not found"
        />
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}`)}>
          Back to Scout Details
        </Button>
      </div>
    );
  }

  const sortedCompleted = sortBadges(badgeStatus.completed);
  const sortedInProgress = sortBadges(badgeStatus.inProgress);
  const sortedNeeded = sortBadges(badgeStatus.needed);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={() => navigate(`/scouts/${scoutId}`)}>
          ← Back to Scout Details
        </Button>
      </div>

      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-text">{sortedCompleted.length}</div>
              <div className="text-sm text-muted mt-1">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-text">{sortedInProgress.length}</div>
              <div className="text-sm text-muted mt-1">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-text">{sortedNeeded.length}</div>
              <div className="text-sm text-muted mt-1">Needed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Completed Badges */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold">Completed Merit Badges ({sortedCompleted.length})</h3>
        {sortedCompleted.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-muted text-center">No merit badges completed yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedCompleted.map((badge: MeritBadgeWithTime, idx) => (
              <Card key={idx}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-text">{badge.name}</h4>
                    {badge.isEagleRequired && (
                      <Chip tone="warn" className="flex-shrink-0">Eagle Required</Chip>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-ok text-xl">✓</span>
                    <Chip tone="ok">Completed</Chip>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* In Progress Badges */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold">Merit Badges In Progress ({sortedInProgress.length})</h3>
        {sortedInProgress.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-muted text-center">No merit badges in progress</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedInProgress.map((badge: MeritBadgeWithTime, idx) => (
              <Card key={idx}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-text">{badge.name}</h4>
                    {badge.isEagleRequired && (
                      <Chip tone="warn" className="flex-shrink-0">Eagle Required</Chip>
                    )}
                  </div>
                  
                  {badge.requirementsCompleted !== undefined && badge.requirementsTotal !== undefined && (
                    <div className="space-y-2">
                      <div className="text-sm text-muted">
                        {badge.requirementsCompleted} / {badge.requirementsTotal} requirements
                      </div>
                      <div className="w-full bg-border rounded-full h-2">
                        <div 
                          className="bg-brand rounded-full h-2 transition-all"
                          style={{ 
                            width: `${(badge.requirementsCompleted / badge.requirementsTotal) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {badge.longestTimeRequirement && (
                    <div className="space-y-1 text-sm">
                      <div className="font-medium text-muted">Longest Time Requirement:</div>
                      <div className="space-y-1 pl-2 border-l-2 border-border">
                        <div className="font-mono text-xs text-brand">{badge.longestTimeRequirement.code}</div>
                        <div className="text-text">{badge.longestTimeRequirement.description}</div>
                        <Chip tone="info">{badge.longestTimeRequirement.minDays} days</Chip>
                      </div>
                    </div>
                  )}

                  {badge.comment && (
                    <div className="space-y-1 text-sm">
                      <div className="font-medium text-muted">Notes:</div>
                      <p className="text-text">{badge.comment}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Needed Badges */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold">Merit Badges Needed ({sortedNeeded.length})</h3>
        {sortedNeeded.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-muted text-center">All required merit badges are completed or in progress!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedNeeded.map((badge: MeritBadgeWithTime, idx) => (
              <Card key={idx}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-text">{badge.name}</h4>
                    {badge.isEagleRequired && (
                      <Chip tone="warn" className="flex-shrink-0">Eagle Required</Chip>
                    )}
                  </div>

                  {badge.longestTimeRequirement && (
                    <div className="space-y-1 text-sm">
                      <div className="font-medium text-muted">Longest Time Requirement:</div>
                      <div className="space-y-1 pl-2 border-l-2 border-border">
                        <div className="font-mono text-xs text-brand">{badge.longestTimeRequirement.code}</div>
                        <div className="text-text">{badge.longestTimeRequirement.description}</div>
                        <Chip tone="info">{badge.longestTimeRequirement.minDays} days</Chip>
                      </div>
                    </div>
                  )}

                  <Chip tone="neutral">Not Started</Chip>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Card>
        <CardContent className="space-y-3">
          <h3 className="text-lg font-bold">Legend</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span><Chip tone="warn" className="inline-flex">Eagle Required</Chip> indicates badges required for Eagle Scout rank</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span>Eagle-required badges are prioritized and shown first in each category</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span>Longest time requirement shows which requirement takes the most days to complete</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0">•</span>
              <span>Focus on completing time-sensitive requirements early</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
