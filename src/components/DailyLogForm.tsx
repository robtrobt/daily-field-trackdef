import { useState, useRef } from 'react';
import { DailyLog, CrewMember, PhotoAttachment } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Plus, X, Camera, UserPlus, CheckCircle2, Clock, Save, Trash2 } from 'lucide-react';

interface DailyLogFormProps {
  onSave: (log: DailyLog) => void;
  editLog?: DailyLog | null;
  onCancelEdit?: () => void;
}

export default function DailyLogForm({ onSave, editLog, onCancelEdit }: DailyLogFormProps) {
  const [date, setDate] = useState(editLog?.date || new Date().toISOString().split('T')[0]);
  const [client, setClient] = useState(editLog?.client || '');
  const [jobLocation, setJobLocation] = useState(editLog?.jobLocation || '');
  const [crewMembers, setCrewMembers] = useState<CrewMember[]>(editLog?.crewMembers || []);
  const [tasksCompleted, setTasksCompleted] = useState<string[]>(editLog?.tasksCompleted || []);
  const [pendingItems, setPendingItems] = useState<string[]>(editLog?.pendingItems || []);
  const [photos, setPhotos] = useState<PhotoAttachment[]>(editLog?.photos || []);
  const [notes, setNotes] = useState(editLog?.notes || '');
  
  // Input states
  const [newCrewName, setNewCrewName] = useState('');
  const [newCrewRole, setNewCrewRole] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newPending, setNewPending] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addCrewMember = () => {
    if (newCrewName.trim()) {
      setCrewMembers([...crewMembers, { name: newCrewName.trim(), role: newCrewRole.trim() || 'Operator' }]);
      setNewCrewName('');
      setNewCrewRole('');
    }
  };

  const removeCrewMember = (index: number) => {
    setCrewMembers(crewMembers.filter((_, i) => i !== index));
  };

  const addTask = () => {
    if (newTask.trim()) {
      setTasksCompleted([...tasksCompleted, newTask.trim()]);
      setNewTask('');
    }
  };

  const removeTask = (index: number) => {
    setTasksCompleted(tasksCompleted.filter((_, i) => i !== index));
  };

  const addPendingItem = () => {
    if (newPending.trim()) {
      setPendingItems([...pendingItems, newPending.trim()]);
      setNewPending('');
    }
  };

  const removePendingItem = (index: number) => {
    setPendingItems(pendingItems.filter((_, i) => i !== index));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const photo: PhotoAttachment = {
          id: uuidv4(),
          name: file.name,
          dataUrl: event.target?.result as string,
          timestamp: new Date().toISOString(),
        };
        setPhotos(prev => [...prev, photo]);
      };
      reader.readAsDataURL(file);
    });
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (id: string) => {
    setPhotos(photos.filter(p => p.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const log: DailyLog = {
      id: editLog?.id || uuidv4(),
      date,
      client: client.trim(),
      jobLocation: jobLocation.trim(),
      crewMembers,
      tasksCompleted,
      pendingItems,
      photos,
      notes: notes.trim(),
      synced: editLog?.synced || false,
      createdAt: editLog?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(log);
  };

  const isValid = client.trim() && jobLocation.trim() && date;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-4 space-y-5">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          {editLog ? 'Edit Daily Log' : 'New Daily Log'}
        </h2>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
            required
          />
        </div>

        {/* Client */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
          <input
            type="text"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="e.g., AT&T, Comcast, City of Austin"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
            required
          />
        </div>

        {/* Job Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Job Location *</label>
          <input
            type="text"
            value={jobLocation}
            onChange={(e) => setJobLocation(e.target.value)}
            placeholder="e.g., 1234 Main St, Austin TX 78701"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
            required
          />
        </div>
      </div>

      {/* Crew Members */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-blue-500" />
          Crew Members
        </h3>
        
        {crewMembers.length > 0 && (
          <div className="space-y-2">
            {crewMembers.map((member, index) => (
              <div key={index} className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg">
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-800">{member.name}</span>
                  <span className="text-xs text-gray-500 ml-2">({member.role})</span>
                </div>
                <button type="button" onClick={() => removeCrewMember(index)} className="text-red-400 hover:text-red-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex gap-2">
          <input
            type="text"
            value={newCrewName}
            onChange={(e) => setNewCrewName(e.target.value)}
            placeholder="Name"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCrewMember())}
          />
          <input
            type="text"
            value={newCrewRole}
            onChange={(e) => setNewCrewRole(e.target.value)}
            placeholder="Role"
            className="w-28 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCrewMember())}
          />
          <button type="button" onClick={addCrewMember} className="bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tasks Completed */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          Tasks Completed
        </h3>
        
        {tasksCompleted.length > 0 && (
          <div className="space-y-2">
            {tasksCompleted.map((task, index) => (
              <div key={index} className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
                <span className="flex-1 text-sm text-gray-800">{task}</span>
                <button type="button" onClick={() => removeTask(index)} className="text-red-400 hover:text-red-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="e.g., Bore completed 150ft, Conduit pulled"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTask())}
          />
          <button type="button" onClick={addTask} className="bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pending Items */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-500" />
          Pending Items
        </h3>
        
        {pendingItems.length > 0 && (
          <div className="space-y-2">
            {pendingItems.map((item, index) => (
              <div key={index} className="flex items-center gap-2 bg-amber-50 px-3 py-2 rounded-lg">
                <span className="flex-1 text-sm text-gray-800">{item}</span>
                <button type="button" onClick={() => removePendingItem(index)} className="text-red-400 hover:text-red-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex gap-2">
          <input
            type="text"
            value={newPending}
            onChange={(e) => setNewPending(e.target.value)}
            placeholder="e.g., Waiting on locate, Need additional conduit"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPendingItem())}
          />
          <button type="button" onClick={addPendingItem} className="bg-amber-500 text-white px-3 py-2 rounded-lg hover:bg-amber-600">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Photos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Camera className="w-4 h-4 text-purple-500" />
          Photo Attachments
        </h3>
        
        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200">
                <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-1 py-0.5 truncate">
                  {photo.name}
                </div>
              </div>
            ))}
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          onChange={handlePhotoUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-purple-400 hover:text-purple-500 transition-colors"
        >
          <Camera className="w-5 h-5" />
          <span className="text-sm">Take Photo or Upload</span>
        </button>
      </div>

      {/* Notes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Additional notes about the job..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 resize-none"
        />
      </div>

      {/* Submit */}
      <div className="flex gap-3 pb-6">
        {editLog && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!isValid}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-medium hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-orange-200"
        >
          <Save className="w-4 h-4" />
          {editLog ? 'Update Log' : 'Save Log'}
        </button>
      </div>
    </form>
  );
}
