import { DailyLog } from '../types';
import { ArrowLeft, Calendar, MapPin, Users, CheckCircle, Clock, Camera, FileText, Cloud, CloudOff } from 'lucide-react';

interface LogDetailProps {
  log: DailyLog;
  onBack: () => void;
  onEdit: (log: DailyLog) => void;
}

export default function LogDetail({ log, onBack, onEdit }: LogDetailProps) {
  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-800">{log.client}</h2>
          <p className="text-xs text-gray-500">
            {new Date(log.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => onEdit(log)}
          className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100"
        >
          Edit
        </button>
      </div>

      {/* Status */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
        log.synced ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
      }`}>
        {log.synced ? <Cloud className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
        {log.synced ? 'Synced to Google Sheets' : 'Pending sync to Google Sheets'}
      </div>

      {/* Job Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
          <div>
            <p className="text-xs text-gray-500">Job Location</p>
            <p className="text-sm font-medium text-gray-800">{log.jobLocation}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
          <div>
            <p className="text-xs text-gray-500">Date</p>
            <p className="text-sm font-medium text-gray-800">{log.date}</p>
          </div>
        </div>
      </div>

      {/* Crew */}
      {log.crewMembers.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-blue-500" />
            Crew Members ({log.crewMembers.length})
          </h3>
          <div className="space-y-2">
            {log.crewMembers.map((member, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-800">{member.name}</span>
                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{member.role}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tasks Completed */}
      {log.tasksCompleted.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-green-500" />
            Tasks Completed ({log.tasksCompleted.length})
          </h3>
          <ul className="space-y-2">
            {log.tasksCompleted.map((task, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-green-500 mt-0.5">✓</span>
                {task}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pending Items */}
      {log.pendingItems.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-amber-500" />
            Pending Items ({log.pendingItems.length})
          </h3>
          <ul className="space-y-2">
            {log.pendingItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-amber-500 mt-0.5">⏳</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Photos */}
      {log.photos.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-3">
            <Camera className="w-4 h-4 text-purple-500" />
            Photos ({log.photos.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {log.photos.map(photo => (
              <div key={photo.id} className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {log.notes && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-gray-500" />
            Notes
          </h3>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{log.notes}</p>
        </div>
      )}

      {/* Timestamps */}
      <div className="text-xs text-gray-400 text-center pb-6">
        Created: {new Date(log.createdAt).toLocaleString()} | Updated: {new Date(log.updatedAt).toLocaleString()}
      </div>
    </div>
  );
}
