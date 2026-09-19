import { useState } from 'react';
import { DailyLog, ViewMode } from '../types';
import { Search, Calendar, MapPin, Users, CheckCircle, Clock, AlertCircle, Trash2, Edit, ChevronDown, ChevronUp, Cloud, CloudOff, Image } from 'lucide-react';

interface DashboardProps {
  logs: DailyLog[];
  onViewDetail: (log: DailyLog) => void;
  onEdit: (log: DailyLog) => void;
  onDelete: (id: string) => void;
  onSync: () => void;
  isSyncing: boolean;
  googleConfigured: boolean;
}

export default function Dashboard({ logs, onViewDetail, onEdit, onDelete, onSync, isSyncing, googleConfigured }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterClient, setFilterClient] = useState('');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const clients = [...new Set(logs.map(l => l.client))].sort();

  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchQuery === '' || 
      log.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.jobLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.crewMembers.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      log.tasksCompleted.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesDate = filterDate === '' || log.date === filterDate;
    const matchesClient = filterClient === '' || log.client === filterClient;
    
    return matchesSearch && matchesDate && matchesClient;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const stats = {
    total: logs.length,
    today: logs.filter(l => l.date === new Date().toISOString().split('T')[0]).length,
    unsynced: logs.filter(l => !l.synced).length,
    withPhotos: logs.filter(l => l.photos.length > 0).length,
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-xs text-gray-500">Total Logs</p>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-blue-600">{stats.today}</p>
          <p className="text-xs text-gray-500">Today</p>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-amber-600">{stats.unsynced}</p>
          <p className="text-xs text-gray-500">Unsynced</p>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-purple-600">{stats.withPhotos}</p>
          <p className="text-xs text-gray-500">With Photos</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 space-y-3">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search logs..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-2 rounded-lg border text-sm flex items-center gap-1 transition-colors ${
              showFilters ? 'bg-orange-50 border-orange-300 text-orange-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            Filters
            {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
            />
            <select
              value={filterClient}
              onChange={(e) => setFilterClient(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Clients</option>
              {clients.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {(filterDate || filterClient) && (
              <button
                onClick={() => { setFilterDate(''); setFilterClient(''); }}
                className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sync Button */}
      {googleConfigured && stats.unsynced > 0 && (
        <button
          onClick={onSync}
          disabled={isSyncing}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-50 transition-colors"
        >
          {isSyncing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <Cloud className="w-4 h-4" />
              Sync {stats.unsynced} unsynced log{stats.unsynced > 1 ? 's' : ''} to Google Sheets
            </>
          )}
        </button>
      )}

      {/* Log List */}
      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
            <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">
              {logs.length === 0 ? 'No logs yet. Create your first daily log!' : 'No logs match your search.'}
            </p>
          </div>
        ) : (
          filteredLogs.map(log => (
            <div key={log.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div 
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-800 text-sm">{log.client}</h3>
                      {!log.synced && (
                        <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                          <CloudOff className="w-3 h-3" /> Unsynced
                        </span>
                      )}
                      {log.photos.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                          <Image className="w-3 h-3" /> {log.photos.length}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {new Date(log.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {log.jobLocation}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    {expandedLog === log.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>
              </div>

              {expandedLog === log.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
                  {/* Crew */}
                  {log.crewMembers.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
                        <Users className="w-3 h-3" /> Crew
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {log.crewMembers.map((c, i) => (
                          <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{c.name}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tasks */}
                  {log.tasksCompleted.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
                        <CheckCircle className="w-3 h-3 text-green-500" /> Tasks Completed
                      </p>
                      <ul className="space-y-0.5">
                        {log.tasksCompleted.map((t, i) => (
                          <li key={i} className="text-xs text-gray-700 flex items-start gap-1">
                            <span className="text-green-500 mt-0.5">•</span> {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Pending */}
                  {log.pendingItems.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-amber-500" /> Pending
                      </p>
                      <ul className="space-y-0.5">
                        {log.pendingItems.map((t, i) => (
                          <li key={i} className="text-xs text-gray-700 flex items-start gap-1">
                            <span className="text-amber-500 mt-0.5">•</span> {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Notes */}
                  {log.notes && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Notes</p>
                      <p className="text-xs text-gray-700 bg-gray-50 p-2 rounded-lg">{log.notes}</p>
                    </div>
                  )}

                  {/* Photos */}
                  {log.photos.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Photos</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {log.photos.map(photo => (
                          <div key={photo.id} className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                            <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={(e) => { e.stopPropagation(); onViewDetail(log); }}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200"
                    >
                      View Full
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onEdit(log); }}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-100"
                    >
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); if (confirm('Delete this log?')) onDelete(log.id); }}
                      className="flex items-center justify-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
