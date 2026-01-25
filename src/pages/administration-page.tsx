import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/loading-spinner';
import ErrorMessage from '../components/error-message';
import Toast from '../components/toast';
import { useToast } from '../hooks/use-toast';
import { Card, CardContent, Button } from '../components/primitives';

export default function AdministrationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [importLoading, setImportLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { toasts, hideToast, showSuccess, showError } = useToast();

  const handleImportReferenceData = async (dataType: 'rank' | 'badge') => {
    try {
      setImportLoading(dataType);
      setError(null);

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      const result = await window.electronAPI.import.importReferenceData(
        dataType === 'rank' ? 'rank-requirements' : 'badge-requirements'
      );

      if (result.success) {
        if (result.recordsFailed > 0) {
          showSuccess(
            `Imported ${result.recordsImported} records successfully. ` +
              `${result.recordsFailed} records failed. Check console for details.`
          );
          console.warn('Failed records:', result.errors);
        } else {
          showSuccess(
            `Successfully imported ${result.recordsImported} ${dataType === 'rank' ? 'rank' : 'merit badge'} requirements`
          );
        }
      } else {
        const errorMsg =
          result.recordsImported > 0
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
      setImportLoading(null);
    }
  };

  const handleClearDatabase = async () => {
    try {
      setLoading(true);
      setError(null);
      setShowConfirmDialog(false);

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      // Clear the database
      await window.electronAPI.admin.clearDatabase();

      showSuccess('Database cleared successfully');

      // Redirect to data import page after a short delay
      setTimeout(() => {
        navigate('/data');
      }, 1500);
    } catch (err) {
      const errorMsg = `Failed to clear database: ${err instanceof Error ? err.message : 'Unknown error'}`;
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => hideToast(toast.id)}
          />
        ))}
      </div>

      {(loading || importLoading) && <LoadingSpinner />}

      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

      <div className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-bold">Reference Data</h3>
            <p className="text-sm text-muted mt-1">
              Import reference data for rank and merit badge requirements. This data is packaged
              with the application.
            </p>
          </div>

          <Card>
            <CardContent className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-border">
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">Rank Requirements</h4>
                  <p className="text-sm text-muted mt-1">
                    Import the official BSA rank requirements (Scout through Eagle)
                  </p>
                </div>
                <Button
                  onClick={() => handleImportReferenceData('rank')}
                  disabled={loading || importLoading !== null}
                  variant="primary"
                >
                  {importLoading === 'rank' ? 'Importing...' : 'Import Rank Requirements'}
                </Button>
              </div>

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">Merit Badge Requirements</h4>
                  <p className="text-sm text-muted mt-1">
                    Import all Eagle-required merit badge requirements
                  </p>
                </div>
                <Button
                  onClick={() => handleImportReferenceData('badge')}
                  disabled={loading || importLoading !== null}
                  variant="primary"
                >
                  {importLoading === 'badge' ? 'Importing...' : 'Import Merit Badge Requirements'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-bold">Database Management</h3>
            <p className="text-sm text-muted mt-1">
              Manage your application database. Use these tools carefully as some actions cannot be
              undone.
            </p>
          </div>

          <Card className="border-danger/30 bg-danger/5">
            <CardContent className="space-y-3">
              <h4 className="font-semibold text-sm text-danger">⚠️ Danger Zone</h4>
              <p className="text-sm text-danger/90">
                Clearing the database will remove all imported data including scouts, ranks, merit
                badges, service hours, and leadership positions. You will need to re-import all
                data.
              </p>
              <Button
                onClick={() => setShowConfirmDialog(true)}
                disabled={loading}
                variant="danger"
              >
                Clear All Data
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold">Application Information</h3>
          <Card>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm font-medium text-muted">Application Name:</span>
                <span className="text-sm font-semibold">EyrieWatch</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm font-medium text-muted">Version:</span>
                <span className="text-sm font-semibold">1.0.0</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm font-medium text-muted">Database:</span>
                <span className="text-sm font-semibold">SQLite (Local)</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div
          className="fixed inset-0 bg-text/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowConfirmDialog(false)}
        >
          <div
            className="bg-surface rounded-xl border border-border shadow-soft max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-danger">⚠️ Confirm Database Clear</h3>
            <p className="text-sm">
              Are you sure you want to clear all data from the database? This action cannot be
              undone.
            </p>
            <p className="text-sm text-danger font-medium">
              All scouts, ranks, merit badges, service hours, and leadership positions will be
              permanently deleted.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <Button onClick={() => setShowConfirmDialog(false)} variant="secondary">
                Cancel
              </Button>
              <Button onClick={handleClearDatabase} variant="danger">
                Yes, Clear All Data
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
