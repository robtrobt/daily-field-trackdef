import { ViewMode } from '../types';
import { ClipboardList, LayoutDashboard, Settings, HardHat } from 'lucide-react';

interface HeaderProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  unsyncedCount: number;
}

export default function Header({ currentView, setView, unsyncedCount }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardHat className="w-7 h-7" />
            <div>
              <h1 className="text-lg font-bold leading-tight">DrillTrack</h1>
              <p className="text-xs text-orange-100 hidden sm:block">Field Operations Tracker</p>
            </div>
          </div>
          
          {unsyncedCount > 0 && (
            <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
              {unsyncedCount} unsynced
            </div>
          )}
        </div>
        
        <nav className="flex gap-1 mt-3 -mb-3">
          <button
            onClick={() => setView('form')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium transition-all ${
              currentView === 'form'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-orange-100 hover:bg-orange-500/30'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span className="hidden sm:inline">New Log</span>
          </button>
          <button
            onClick={() => setView('dashboard')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium transition-all ${
              currentView === 'dashboard'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-orange-100 hover:bg-orange-500/30'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <button
            onClick={() => setView('settings')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium transition-all ${
              currentView === 'settings'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-orange-100 hover:bg-orange-500/30'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
