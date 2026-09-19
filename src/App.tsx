import { useState, useCallback } from 'react';
import { DailyLog, GoogleConfig, ViewMode } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { initializeGoogleClient, authenticate, syncToSheet, syncAllLogs } from './utils/googleApi';
import Header from './components/Header';
import DailyLogForm from './components/DailyLogForm';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import LogDetail from './components/LogDetail';

const DEFAULT_GOOGLE_CONFIG: GoogleConfig = {
  apiKey: '',
  clientId: '',
  spreadsheetId: '',
  driveFolderId: '',
  isConfigured: false,
};

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('form');
  const [logs, setLogs] = useLocalStorage<DailyLog[]>('drilltrack_logs', []);
  const [googleConfig, setGoogleConfig] = useLocalStorage<GoogleConfig>('drilltrack_google_config', DEFAULT_GOOGLE_CONFIG);
  const [editingLog, setEditingLog] = useState<DailyLog | null>(null);
  const [viewingLog, setViewingLog] = useState<DailyLog | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const unsyncedCount = logs.filter(l => !l.synced).length;

  const handleSaveLog = useCallback((log: DailyLog) => {
    setLogs(prev => {
      const existing = prev.findIndex(l => l.id === log.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = log;
        return updated;
      }
      return [...prev, log];
    });
    setEditingLog(null);
    setCurrentView('dashboard');
    showToast('Log saved successfully!');

    // Auto-sync if configured
    if (googleConfig.isConfigured) {
      autoSyncLog(log);
    }
  }, [googleConfig, setLogs, showToast]);

  const autoSyncLog = async (log: DailyLog) => {
    try {
      await initializeGoogleClient(googleConfig);
      const success = await syncToSheet(googleConfig, log);
      if (success) {
        setLogs(prev => prev.map(l => l.id === log.id ? { ...l, synced: true } : l));
      }
    } catch (error) {
      console.error('Auto-sync failed:', error);
    }
  };

  const handleDeleteLog = useCallback((id: string) => {
    setLogs(prev => prev.filter(l => l.id !== id));
    showToast('Log deleted');
  }, [setLogs, showToast]);

  const handleEditLog = useCallback((log: DailyLog) => {
    setEditingLog(log);
    setViewingLog(null);
    setCurrentView('form');
  }, []);

  const handleViewDetail = useCallback((log: DailyLog) => {
    setViewingLog(log);
    setCurrentView('detail');
  }, []);

  const handleSyncAll = async () => {
    if (!googleConfig.isConfigured) return;
    setIsSyncing(true);
    try {
      await initializeGoogleClient(googleConfig);
      const authenticated = await authenticate(googleConfig);
      if (!authenticated) {
        showToast('Authentication failed', 'error');
        setIsSyncing(false);
        return;
      }
      const result = await syncAllLogs(googleConfig, logs);
      if (result.synced > 0) {
        setLogs(prev => prev.map(l => ({ ...l, synced: true })));
        showToast(`Synced ${result.synced} log(s) successfully!`);
      }
      if (result.failed > 0) {
        showToast(`${result.failed} log(s) failed to sync`, 'error');
      }
    } catch (error) {
      console.error('Sync error:', error);
      showToast('Sync failed. Check your settings.', 'error');
    }
    setIsSyncing(false);
  };

  const handleSaveConfig = (config: GoogleConfig) => {
    setGoogleConfig(config);
    showToast('Settings saved!');
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      await initializeGoogleClient(googleConfig);
      const authenticated = await authenticate(googleConfig);
      setTestResult(authenticated ? 'success' : 'error');
    } catch {
      setTestResult('error');
    }
    setIsTesting(false);
  };

  const handleViewChange = (view: ViewMode) => {
    setCurrentView(view);
    if (view !== 'form') {
      setEditingLog(null);
    }
    if (view !== 'detail') {
      setViewingLog(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentView={currentView} setView={handleViewChange} unsyncedCount={unsyncedCount} />
      
      <main className="pb-8">
        {currentView === 'form' && (
          <DailyLogForm
            onSave={handleSaveLog}
            editLog={editingLog}
            onCancelEdit={editingLog ? () => { setEditingLog(null); setCurrentView('dashboard'); } : undefined}
          />
        )}
        
        {currentView === 'dashboard' && (
          <Dashboard
            logs={logs}
            onViewDetail={handleViewDetail}
            onEdit={handleEditLog}
            onDelete={handleDeleteLog}
            onSync={handleSyncAll}
            isSyncing={isSyncing}
            googleConfigured={googleConfig.isConfigured}
          />
        )}
        
        {currentView === 'settings' && (
          <Settings
            config={googleConfig}
            onSave={handleSaveConfig}
            onTestConnection={handleTestConnection}
            isTesting={isTesting}
            testResult={testResult}
          />
        )}
        
        {currentView === 'detail' && viewingLog && (
          <LogDetail
            log={viewingLog}
            onBack={() => setCurrentView('dashboard')}
            onEdit={handleEditLog}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium z-50 animate-bounce-in ${
          toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
