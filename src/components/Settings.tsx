import { useState } from 'react';
import { GoogleConfig } from '../types';
import { Cloud, CloudOff, Key, FileSpreadsheet, FolderOpen, CheckCircle, AlertCircle, ExternalLink, Shield } from 'lucide-react';

interface SettingsProps {
  config: GoogleConfig;
  onSave: (config: GoogleConfig) => void;
  onTestConnection: () => void;
  isTesting: boolean;
  testResult: 'success' | 'error' | null;
}

export default function Settings({ config, onSave, onTestConnection, isTesting, testResult }: SettingsProps) {
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [clientId, setClientId] = useState(config.clientId);
  const [spreadsheetId, setSpreadsheetId] = useState(config.spreadsheetId);
  const [driveFolderId, setDriveFolderId] = useState(config.driveFolderId);

  const handleSave = () => {
    const newConfig: GoogleConfig = {
      apiKey,
      clientId,
      spreadsheetId,
      driveFolderId,
      isConfigured: !!(apiKey && clientId && spreadsheetId),
    };
    onSave(newConfig);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-5">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Cloud className="w-5 h-5 text-blue-500" />
            Google Sync Settings
          </h2>
          {config.isConfigured ? (
            <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
              <CheckCircle className="w-3 h-3" /> Configured
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
              <CloudOff className="w-3 h-3" /> Not Configured
            </span>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Key className="w-3.5 h-3.5" /> Google API Key
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> OAuth 2.0 Client ID
            </label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxx.apps.googleusercontent.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Google Spreadsheet ID
            </label>
            <input
              type="text"
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
              placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1">Found in the spreadsheet URL</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FolderOpen className="w-3.5 h-3.5" /> Google Drive Folder ID (Optional)
            </label>
            <input
              type="text"
              value={driveFolderId}
              onChange={(e) => setDriveFolderId(e.target.value)}
              placeholder="Folder ID for photo uploads"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1">Photos will be uploaded here if specified</p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
            >
              Save Settings
            </button>
            {config.isConfigured && (
              <button
                onClick={onTestConnection}
                disabled={isTesting}
                className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 disabled:opacity-50 transition-colors"
              >
                {isTesting ? 'Testing...' : 'Test'}
              </button>
            )}
          </div>

          {testResult && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
              testResult === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {testResult === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {testResult === 'success' ? 'Connection successful!' : 'Connection failed. Check your settings.'}
            </div>
          )}
        </div>
      </div>

      {/* Setup Instructions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Setup Instructions</h3>
        <ol className="space-y-3 text-xs text-gray-600">
          <li className="flex gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-medium">1</span>
            <div>
              <p className="font-medium text-gray-700">Create a Google Cloud Project</p>
              <p>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener" className="text-blue-600 underline inline-flex items-center gap-0.5">Google Cloud Console <ExternalLink className="w-3 h-3" /></a> and create a new project.</p>
            </div>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-medium">2</span>
            <div>
              <p className="font-medium text-gray-700">Enable APIs</p>
              <p>Enable "Google Sheets API" and "Google Drive API" in your project.</p>
            </div>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-medium">3</span>
            <div>
              <p className="font-medium text-gray-700">Create Credentials</p>
              <p>Create an API Key and OAuth 2.0 Client ID (Web application type). Add your domain to authorized origins.</p>
            </div>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-medium">4</span>
            <div>
              <p className="font-medium text-gray-700">Create a Google Spreadsheet</p>
              <p>Create a new spreadsheet and share it with appropriate permissions. Copy the ID from the URL.</p>
            </div>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-medium">5</span>
            <div>
              <p className="font-medium text-gray-700">Enter credentials above</p>
              <p>Paste your API Key, Client ID, and Spreadsheet ID into the fields above and save.</p>
            </div>
          </li>
        </ol>
      </div>

      {/* Offline Mode Info */}
      <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
        <h3 className="text-sm font-semibold text-amber-800 mb-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Offline Mode
        </h3>
        <p className="text-xs text-amber-700">
          This app works fully offline. All logs and photos are stored locally on your device. 
          When Google credentials are configured, logs will automatically sync to your Google Sheet. 
          Data is stored in your browser's local storage.
        </p>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Data Management</h3>
        <div className="space-y-2">
          <button
            onClick={() => {
              const data = localStorage.getItem('drilltrack_logs');
              if (data) {
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `drilltrack_backup_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }
            }}
            className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Export All Data (JSON)
          </button>
          <button
            onClick={() => {
              if (confirm('This will delete ALL local data. Are you sure?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="w-full px-4 py-2.5 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
          >
            Clear All Local Data
          </button>
        </div>
      </div>
    </div>
  );
}
