import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ScoutListItem, ImportType } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import { Card, Button, Chip } from '../components/primitives';
import { formatTimeTo18 } from '../utils/time-format';

type SortColumn = keyof ScoutListItem;
type SortDirection = 'asc' | 'desc';

export default function HomePage() {
  const [scouts, setScouts] = useState<ScoutListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<SortColumn>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [dataFreshness, setDataFreshness] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }
      
      const [scoutList, freshness] = await Promise.all([
        window.electronAPI.scouts.getAll(),
        window.electronAPI.import.getDataFreshness()
      ]);
      
      setScouts(scoutList);
      
      // Calculate overall data freshness (most recent scout data import)
      const scoutDataTypes: ImportType[] = [
        ImportType.SCOUT_LIST,
        ImportType.SCOUT_RANK_REQUIREMENTS,
        ImportType.SCOUT_MERIT_BADGE_HISTORY,
        ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS,
        ImportType.SCOUT_SERVICE_LOG,
        ImportType.SCOUT_LEADERSHIP_LOG
      ];
      
      const scoutDataFreshness = scoutDataTypes
        .map(type => freshness[type])
        .filter((days): days is number => days !== null && days !== undefined);
      
      if (scoutDataFreshness.length > 0) {
        setDataFreshness(Math.min(...scoutDataFreshness));
      }
    } catch (err) {
      setError(`Failed to load data: ${err instanceof Error ? err.message : 'Unknown error'}`);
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

  const getCompletionStatus = (completed: number, total: number): string => {
    return `${completed}/${total}`;
  };

  const getFreshnessTone = (): "ok" | "warn" | "danger" | "neutral" => {
    if (dataFreshness === null) return 'neutral';
    if (dataFreshness === 0) return 'ok';
    if (dataFreshness <= 7) return 'ok';
    if (dataFreshness <= 30) return 'warn';
    return 'danger';
  };

  const getFreshnessText = (): string => {
    if (dataFreshness === null) return 'No data imported';
    if (dataFreshness === 0) return 'Data updated today';
    if (dataFreshness === 1) return 'Data updated 1 day ago';
    return `Data updated ${dataFreshness} days ago`;
  };

  if (loading) {
    return <LoadingSpinner message="Loading scout data..." />;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <h2 className="text-2xl font-bold mb-4">Home</h2>
        <ErrorMessage 
          message={error}
          onRetry={loadData}
        />
      </div>
    );
  }

  // No scouts - show welcome screen
  if (scouts.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] p-4 md:p-8">
        <div className="max-w-3xl text-center">
          <h2 className="text-3xl font-bold mb-4">Welcome to EyrieWatch</h2>
          <p className="text-lg text-muted mb-8">
            Get started by importing your scout advancement data from TroopWebHost.
          </p>
          
          <Card className="mb-8 text-left">
            <div className="p-6 md:p-8">
              <h3 className="text-xl font-bold mb-4">📊 Import Your Data</h3>
              <p className="text-muted mb-6">
                EyrieWatch needs scout data to display advancement status. 
                You'll need to export CSV files from TroopWebHost and import them here.
              </p>
              <Link to="/data">
                <Button variant="primary" className="w-full md:w-auto text-base px-8 py-3">
                  Go to Data Import →
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="text-left">
            <div className="p-6 md:p-8">
              <h4 className="text-lg font-semibold mb-4">What you'll be able to do:</h4>
              <ul className="space-y-2 text-muted">
                <li className="flex items-start gap-2">
                  <span className="text-brand mt-0.5">•</span>
                  <span>View all scouts and their advancement status at a glance</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand mt-0.5">•</span>
                  <span>Identify scouts who need attention</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand mt-0.5">•</span>
                  <span>Track progress toward Eagle Scout rank</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand mt-0.5">•</span>
                  <span>Generate email-ready status summaries</span>
                </li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Has scouts - show scout list with data freshness indicator
  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
      <Card className="mb-6">
        <div className="p-4 md:p-6 flex items-center gap-4 justify-center md:justify-between flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📅</span>
            <span className="font-medium">{getFreshnessText()}</span>
          </div>
          <Chip tone={getFreshnessTone()} className="text-sm px-3 py-1">
            {getFreshnessText()}
          </Chip>
          <Link to="/data">
            <Button variant="secondary" className="text-sm">
              Update Data →
            </Button>
          </Link>
        </div>
      </Card>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Scout Advancement Status</h2>
        <p className="text-muted">{scouts.length} scout{scouts.length !== 1 ? 's' : ''} in troop</p>
      </div>
      
      <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
        <Card>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-brand/10 border-b border-border">
                <th 
                  onClick={() => handleSort('name')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Name{getSortIndicator('name')}
                </th>
                <th 
                  onClick={() => handleSort('currentRank')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Current Rank{getSortIndicator('currentRank')}
                </th>
                <th 
                  onClick={() => handleSort('age')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Age{getSortIndicator('age')}
                </th>
                <th 
                  onClick={() => handleSort('daysTo18')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Time to 18{getSortIndicator('daysTo18')}
                </th>
                <th 
                  onClick={() => handleSort('rankRequirementsCompleted')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Rank Req.{getSortIndicator('rankRequirementsCompleted')}
                </th>
                <th 
                  onClick={() => handleSort('porDaysCompleted')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  POR Days{getSortIndicator('porDaysCompleted')}
                </th>
                <th 
                  onClick={() => handleSort('meritBadgesCompleted')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Merit Badges{getSortIndicator('meritBadgesCompleted')}
                </th>
                <th 
                  onClick={() => handleSort('serviceHoursCompleted')} 
                  className="px-3 py-3 text-left font-semibold cursor-pointer select-none hover:bg-brand/20 transition whitespace-nowrap"
                >
                  Service Hours{getSortIndicator('serviceHoursCompleted')}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedScouts.map((scout) => (
                <tr
                  key={scout.id}
                  onClick={() => handleScoutClick(scout.id)}
                  className={`cursor-pointer transition border-b border-border last:border-b-0 hover:bg-bg ${
                    scout.needsAttention ? 'bg-danger/10 border-l-4 border-l-danger' : ''
                  }`}
                >
                  <td className="px-3 py-3 font-medium whitespace-nowrap">{scout.name}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{scout.currentRank}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{scout.age}</td>
                  <td className={`px-3 py-3 whitespace-nowrap ${scout.daysTo18 < 365 ? 'text-warn font-semibold' : ''}`}>
                    {formatTimeTo18(scout.daysTo18)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {getCompletionStatus(scout.rankRequirementsCompleted, scout.rankRequirementsTotal)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {getCompletionStatus(scout.porDaysCompleted, scout.porDaysRequired)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {getCompletionStatus(scout.meritBadgesCompleted, scout.meritBadgesRequired)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {getCompletionStatus(scout.serviceHoursCompleted, scout.serviceHoursRequired)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      
      <Card className="mt-6">
        <div className="p-4 md:p-6">
          <h3 className="text-lg font-bold mb-4">Legend</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="inline-block w-4 h-4 bg-danger/10 border-l-4 border-l-danger rounded-sm mt-0.5 flex-shrink-0"></span>
              <span><span className="font-medium">Highlighted rows</span> indicate scouts who need attention (behind on requirements or approaching age 18)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="inline-block w-4 h-4 bg-warn/20 rounded-sm mt-0.5 flex-shrink-0"></span>
              <span><span className="font-medium text-warn">Yellow text</span> indicates less than 1 year until age 18</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-brand mt-0.5">•</span>
              <span>Click on any row to view detailed scout information</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-brand mt-0.5">•</span>
              <span>Click column headers to sort by that column</span>
            </li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
