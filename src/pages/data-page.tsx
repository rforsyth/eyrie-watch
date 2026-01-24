import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImportType, ImportResult } from '../types/electron';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import Toast from '../components/toast';
import { useToast } from '../hooks/use-toast';
import { Card, CardContent, Button, Chip } from '../components/primitives';

const DATA_TYPE_LABELS: Partial<Record<ImportType, string>> = {
  [ImportType.SCOUT_LIST]: 'Scout Birthday List',
  [ImportType.SCOUT_RANK_REQUIREMENTS]: 'Scout Rank Requirements',
  [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 'Merit Badge History By Scout',
  [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 'Uncompleted Merit Badge Requirements',
  [ImportType.SCOUT_SERVICE_LOG]: 'Scout Community Service Report',
  [ImportType.SCOUT_LEADERSHIP_LOG]: 'Scout Leadership Report'
};

export default function DataPage() {
  const navigate = useNavigate();
  const [dataFreshness, setDataFreshness] = useState<Record<ImportType, number | null>>({} as Record<ImportType, number | null>);
  const [loading, setLoading] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toasts, hideToast, showSuccess, showError } = useToast();

  useEffect(() => {
    loadImportData();
  }, []);

  const loadImportData = async () => {
    try {
      setPageLoading(true);
      setError(null);
      
      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }
      
      const freshness = await window.electronAPI.import.getDataFreshness();
      setDataFreshness(freshness);
    } catch (err) {
      const errorMsg = 'Failed to load import data';
      setError(errorMsg);
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const handleImport = async (dataType: ImportType) => {
    try {
      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }
      
      setLoading(dataType);
      setError(null);

      const filePath = await window.electronAPI.import.selectFile();
      
      if (!filePath) {
        setLoading(null);
        return;
      }

      const result: ImportResult = await window.electronAPI.import.importFile(filePath, dataType);
      
      if (result.success) {
        if (result.recordsFailed > 0) {
          showSuccess(
            `Imported ${result.recordsImported} records successfully. ` +
            `${result.recordsFailed} records failed. Check console for details.`
          );
          console.warn('Failed records:', result.errors);
        } else {
          showSuccess(`Successfully imported ${result.recordsImported} records`);
        }
        await loadImportData();
      } else {
        const errorMsg = result.recordsImported > 0
          ? `Partial import: ${result.recordsImported} records imported, ${result.recordsFailed} failed`
          : `Import failed: ${result.errors.slice(0, 3).join(', ')}${result.errors.length > 3 ? '...' : ''}`;
        setError(errorMsg);
        showError(errorMsg);
        if (result.errors.length > 0) {
          console.error('Import errors:', result.errors);
        }
      }
    } catch (err) {
      const errorMsg = `Import error: ${err instanceof Error ? err.message : 'Unknown error'}`;
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(null);
    }
  };

  const getDaysSinceImport = (dataType: ImportType): string => {
    const days = dataFreshness[dataType];
    if (days === null || days === undefined) return 'Never imported';
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  };

  const getFreshnessClass = (dataType: ImportType): 'ok' | 'warn' | 'neutral' => {
    const days = dataFreshness[dataType];
    if (days === null || days === undefined) return 'neutral';
    if (days === 0) return 'ok';
    if (days <= 7) return 'ok';
    return 'warn';
  };

  return (
    <div className="space-y-4">
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => hideToast(toast.id)}
          />
        ))}
      </div>

      <Button variant="secondary" onClick={() => navigate('/')}>
        ← Back to Scout List
      </Button>

      <h2 className="text-2xl font-bold text-text">Data Import</h2>
      
      {pageLoading ? (
        <LoadingSpinner message="Loading import data..." />
      ) : (
        <>
          {error && (
            <ErrorMessage 
              message={error} 
              onRetry={loadImportData}
              onDismiss={() => setError(null)}
            />
          )}

          <div className="space-y-3">
            {Object.entries(DATA_TYPE_LABELS).map(([type, label]) => {
              const dataType = type as ImportType;
              const isLoading = loading === dataType;
              const freshnessText = getDaysSinceImport(dataType);
              const freshnessClass = getFreshnessClass(dataType);

              return (
                <Card key={type}>
                  <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1">
                      <span className="text-sm font-semibold text-text">{label}</span>
                      <Chip tone={freshnessClass}>
                        {freshnessText}
                      </Chip>
                    </div>
                    <div className="flex-shrink-0">
                      <Button
                        onClick={() => handleImport(dataType)}
                        disabled={isLoading}
                        variant="primary"
                      >
                        {isLoading ? 'Importing...' : 'Import'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
