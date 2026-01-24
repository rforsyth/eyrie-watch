import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScoutListItem } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import { Card } from '../components/primitives';
import { Chip } from '../components/primitives';
import { formatTimeTo18 } from '../utils/time-format';

type SortColumn = keyof ScoutListItem;
type SortDirection = 'asc' | 'desc';

export default function ScoutListPage() {
  const [scouts, setScouts] = useState<ScoutListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<SortColumn>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const navigate = useNavigate();

  useEffect(() => {
    loadScouts();
  }, []);

  const loadScouts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }
      
      const scoutList = await window.electronAPI.scouts.getAll();
      setScouts(scoutList);
    } catch (err) {
      setError(`Failed to load scouts: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const sortedScouts = [...scouts].sort((a, b) => {
    const aValue = a[sortColumn];
    const bValue = b[sortColumn];
    
    let comparison = 0;
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      comparison = aValue.localeCompare(bValue);
    } else if (typeof aValue === 'number' && typeof bValue === 'number') {
      comparison = aValue - bValue;
    } else if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
      comparison = (aValue === bValue) ? 0 : aValue ? 1 : -1;
    }
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const handleScoutClick = (scoutId: string) => {
    navigate(`/scouts/${scoutId}`);
  };

  const getSortIndicator = (column: SortColumn) => {
    if (sortColumn !== column) return '';
    return sortDirection === 'asc' ? ' ▲' : ' ▼';
  };

  const getCompletionStatus = (completed: number, total: number) => {
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    let tone: 'ok' | 'warn' | 'danger' = 'ok';
    
    if (percentage < 50) {
      tone = 'danger';
    } else if (percentage < 100) {
      tone = 'warn';
    }
    
    return { text: `${completed}/${total}`, tone };
  };

  if (loading) {
    return <LoadingSpinner message="Loading scouts..." />;
  }

  if (error) {
    return (
      <ErrorMessage 
        message={error}
        onRetry={loadScouts}
      />
    );
  }

  return (
    <div className="space-y-4">
      {scouts.length === 0 ? (
        <Card>
          <div className="p-8 text-center">
            <p className="text-muted">No scouts found. Please import scout data from the Data Import page.</p>
          </div>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-bg border-b border-border">
                  <tr>
                    <th 
                      onClick={() => handleSort('name')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Name{getSortIndicator('name')}
                    </th>
                    <th 
                      onClick={() => handleSort('currentRank')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Current Rank{getSortIndicator('currentRank')}
                    </th>
                    <th 
                      onClick={() => handleSort('age')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Age{getSortIndicator('age')}
                    </th>
                    <th 
                      onClick={() => handleSort('daysTo18')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Time to 18{getSortIndicator('daysTo18')}
                    </th>
                    <th 
                      onClick={() => handleSort('rankRequirementsCompleted')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Rank Req.{getSortIndicator('rankRequirementsCompleted')}
                    </th>
                    <th 
                      onClick={() => handleSort('porDaysCompleted')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      POR Days{getSortIndicator('porDaysCompleted')}
                    </th>
                    <th 
                      onClick={() => handleSort('meritBadgesCompleted')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Merit Badges{getSortIndicator('meritBadgesCompleted')}
                    </th>
                    <th 
                      onClick={() => handleSort('serviceHoursCompleted')} 
                      className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide cursor-pointer hover:bg-border/50 transition"
                    >
                      Service Hours{getSortIndicator('serviceHoursCompleted')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sortedScouts.map((scout) => {
                    const rankReq = getCompletionStatus(scout.rankRequirementsCompleted, scout.rankRequirementsTotal);
                    const porDays = getCompletionStatus(scout.porDaysCompleted, scout.porDaysRequired);
                    const meritBadges = getCompletionStatus(scout.meritBadgesCompleted, scout.meritBadgesRequired);
                    const serviceHours = getCompletionStatus(scout.serviceHoursCompleted, scout.serviceHoursRequired);
                    
                    return (
                      <tr
                        key={scout.id}
                        onClick={() => handleScoutClick(scout.id)}
                        className={`cursor-pointer hover:bg-bg transition ${
                          scout.needsAttention ? 'bg-warn/5' : ''
                        }`}
                      >
                        <td className="px-4 py-3 font-medium text-text">{scout.name}</td>
                        <td className="px-4 py-3 text-sm text-text">{scout.currentRank}</td>
                        <td className="px-4 py-3 text-sm text-text">{scout.age}</td>
                        <td className="px-4 py-3 text-sm">
                          {scout.daysTo18 < 365 ? (
                            <Chip tone="warn">{formatTimeTo18(scout.daysTo18)}</Chip>
                          ) : (
                            <span className="text-text">{formatTimeTo18(scout.daysTo18)}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <Chip tone={rankReq.tone}>{rankReq.text}</Chip>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <Chip tone={porDays.tone}>{porDays.text}</Chip>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <Chip tone={meritBadges.tone}>{meritBadges.text}</Chip>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <Chip tone={serviceHours.tone}>{serviceHours.text}</Chip>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          
          <Card>
            <div className="p-4 md:p-6">
              <h3 className="text-sm font-semibold text-text mb-3">Legend</h3>
              <ul className="space-y-2 text-sm text-muted">
                <li className="flex items-start gap-2">
                  <span className="inline-block w-4 h-4 bg-warn/5 border border-warn/30 rounded mt-0.5 flex-shrink-0"></span>
                  <span>Highlighted rows indicate scouts who need attention (behind on requirements or approaching age 18)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Chip tone="warn" className="mt-0.5">Example</Chip>
                  <span>Yellow badges indicate less than 1 year until age 18 or incomplete requirements</span>
                </li>
                <li className="flex items-start gap-2">
                  <Chip tone="danger" className="mt-0.5">Example</Chip>
                  <span>Red badges indicate significantly incomplete requirements</span>
                </li>
                <li className="flex items-start gap-2">
                  <Chip tone="ok" className="mt-0.5">Example</Chip>
                  <span>Green badges indicate completed requirements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-text">•</span>
                  <span>Click on any row to view detailed scout information</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-text">•</span>
                  <span>Click column headers to sort by that column</span>
                </li>
              </ul>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
