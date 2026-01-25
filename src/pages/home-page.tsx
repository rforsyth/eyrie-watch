import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ScoutListItem } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import { Card, Button } from '../components/primitives';
import { formatTimeTo18 } from '../utils/time-format';
import { useToast } from '../hooks/use-toast';

type SortColumn = keyof ScoutListItem;
type SortDirection = 'asc' | 'desc';

export default function HomePage() {
  const [scouts, setScouts] = useState<ScoutListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<SortColumn>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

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

      const scoutList = await window.electronAPI.scouts.getAll();
      setScouts(scoutList);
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
      comparison = aValue === bValue ? 0 : aValue ? 1 : -1;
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

  const generateMarkdown = (): string => {
    const lines: string[] = [];
    const date = new Date().toLocaleDateString();

    lines.push('# Scout Advancement Status');
    lines.push('');
    lines.push(`Generated: ${date}`);
    lines.push('');
    lines.push('| Name | Current Rank | Age | Time to 18 | Rank Req. | POR Days | Merit Badges |');
    lines.push('|------|--------------|-----|------------|-----------|----------|--------------|');

    for (const scout of sortedScouts) {
      const hasAgeData = scout.age >= 0;
      const age = hasAgeData ? String(scout.age) : '';
      const timeTo18 = hasAgeData ? formatTimeTo18(scout.daysTo18) : '';
      const rankReq = getCompletionStatus(scout.rankRequirementsCompleted, scout.rankRequirementsTotal);
      const porDays = getCompletionStatus(scout.porDaysCompleted, scout.porDaysRequired);
      const meritBadges = `${scout.meritBadgesCompleted} total, ${scout.eagleBadgesCompleted}/${scout.eagleBadgesRequired} eagle`;

      lines.push(`| ${scout.name} | ${scout.currentRank} | ${age} | ${timeTo18} | ${rankReq} | ${porDays} | ${meritBadges} |`);
    }

    return lines.join('\n');
  };

  const handleExport = async () => {
    if (!window.electronAPI) {
      showToast('Export not available', 'error');
      return;
    }

    setExporting(true);
    try {
      const markdown = generateMarkdown();
      const date = new Date().toISOString().split('T')[0];
      const result = await window.electronAPI.export.saveMarkdown(markdown, `scout-status-${date}.md`);

      if (result.success) {
        showToast('Exported successfully', 'success');
      }
    } catch (err) {
      showToast('Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading scout data..." />;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <h2 className="text-2xl font-bold mb-4">Home</h2>
        <ErrorMessage message={error} onRetry={loadData} />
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
                EyrieWatch needs scout data to display advancement status. You'll need to export CSV
                files from TroopWebHost and import them here.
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

  // Has scouts - show scout list
  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
      <div className="flex justify-end mb-4">
        <Button variant="secondary" onClick={handleExport} disabled={exporting}>
          {exporting ? 'Exporting...' : 'Export to Markdown'}
        </Button>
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
              </tr>
            </thead>
            <tbody>
              {sortedScouts.map((scout) => {
                // Check if age data is available (age of -1 means no birthdate)
                const hasAgeData = scout.age >= 0;

                return (
                  <tr
                    key={scout.id}
                    onClick={() => handleScoutClick(scout.id)}
                    className="cursor-pointer transition border-b border-border last:border-b-0 hover:bg-bg"
                  >
                    <td className="px-3 py-3 font-medium whitespace-nowrap">{scout.name}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{scout.currentRank}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{hasAgeData ? scout.age : ''}</td>
                    <td
                      className={`px-3 py-3 whitespace-nowrap ${hasAgeData && scout.daysTo18 < 365 ? 'text-warn font-semibold' : ''}`}
                    >
                      {hasAgeData ? formatTimeTo18(scout.daysTo18) : ''}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {getCompletionStatus(
                        scout.rankRequirementsCompleted,
                        scout.rankRequirementsTotal
                      )}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {getCompletionStatus(scout.porDaysCompleted, scout.porDaysRequired)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {scout.meritBadgesCompleted} total, {scout.eagleBadgesCompleted}/{scout.eagleBadgesRequired} eagle
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
