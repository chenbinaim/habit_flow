import React, { useState, useEffect } from 'react';
import { Home, List, BarChart2, User as UserIcon } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { HabitManager } from './components/HabitManager';
import { Statistics } from './components/Statistics';
import { Profile } from './components/Profile';
import { Habit, CheckInRecord, UserProfile, ViewState, HabitStatus } from './types';
import { generateId, getTodayKey } from './utils';

// Mock Data for Initial Load
const INITIAL_HABITS: Habit[] = [];
const INITIAL_USER: UserProfile = {
  name: '打卡达人',
  avatarUrl: '',
  theme: 'light'
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [autoOpenAddModal, setAutoOpenAddModal] = useState(false);
  
  // State initialization with localStorage
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habits');
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [records, setRecords] = useState<CheckInRecord[]>(() => {
    const saved = localStorage.getItem('records');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  // Persist State
  useEffect(() => { localStorage.setItem('habits', JSON.stringify(habits)); }, [habits]);
  useEffect(() => { localStorage.setItem('records', JSON.stringify(records)); }, [records]);
  useEffect(() => { localStorage.setItem('user', JSON.stringify(user)); }, [user]);

  // Apply Theme
  useEffect(() => {
    if (user.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user.theme]);

  // Actions
  const handleAddHabit = (habit: Habit) => {
    setHabits(prev => [...prev, habit]);
  };

  const handleUpdateHabit = (updatedHabit: Habit) => {
    setHabits(prev => prev.map(h => h.id === updatedHabit.id ? updatedHabit : h));
  };

  const handleDeleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    setRecords(prev => prev.filter(r => r.habitId !== id)); // Clean up records
  };

  const handleCheckIn = (habitId: string) => {
    const todayKey = getTodayKey();
    const newRecord: CheckInRecord = {
      id: generateId(),
      habitId,
      timestamp: Date.now(),
      dateKey: todayKey
    };
    setRecords(prev => [...prev, newRecord]);
  };

  const handleUndo = (habitId: string) => {
    // Logic: Remove the latest check-in for this habit TODAY
    const todayKey = getTodayKey();
    const checksToday = records.filter(r => r.habitId === habitId && r.dateKey === todayKey);
    
    if (checksToday.length === 0) return;

    // Remove the latest one
    const lastRecord = checksToday.sort((a,b) => b.timestamp - a.timestamp)[0];
    setRecords(prev => prev.filter(r => r.id !== lastRecord.id));
  };

  const handleNavigateToManage = () => {
    setView('manage');
    setAutoOpenAddModal(true);
  };

  const renderContent = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard 
          habits={habits} 
          records={records} 
          onCheckIn={handleCheckIn}
          onUndo={handleUndo}
          onNavigateToManage={handleNavigateToManage}
        />;
      case 'manage':
        return <HabitManager 
          habits={habits} 
          onAddHabit={handleAddHabit} 
          onUpdateHabit={handleUpdateHabit} 
          onDeleteHabit={handleDeleteHabit} 
          autoOpenAddModal={autoOpenAddModal}
          onAutoOpenHandled={() => setAutoOpenAddModal(false)}
        />;
      case 'stats':
        return <Statistics habits={habits} records={records} userName={user.name} />;
      case 'profile':
        return <Profile user={user} onUpdateUser={setUser} />;
      default:
        return <Dashboard 
          habits={habits} 
          records={records} 
          onCheckIn={handleCheckIn}
          onUndo={handleUndo}
          onNavigateToManage={handleNavigateToManage}
        />;
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      {/* Use 100dvh to fix the outer container to the viewport height, preventing body scroll */}
      <div className="max-w-md mx-auto h-[100dvh] bg-gray-50 dark:bg-gray-900 relative shadow-2xl shadow-black/5 border-x border-gray-100 dark:border-gray-800 flex flex-col">
        
        {/* Main Content Area - Scrollable */}
        <main className="flex-1 overflow-y-auto no-scrollbar p-4 pt-6">
          {renderContent()}
        </main>

        {/* Bottom Navigation - Fixed within flex container */}
        <nav className="shrink-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-700 safe-area-bottom">
          <div className="flex justify-around items-center h-16 pb-1">
            <NavButton 
              active={view === 'dashboard'} 
              onClick={() => setView('dashboard')} 
              icon={<Home size={24} />} 
              label="打卡" 
            />
            <NavButton 
              active={view === 'manage'} 
              onClick={() => setView('manage')} 
              icon={<List size={24} />} 
              label="管理" 
            />
            <NavButton 
              active={view === 'stats'} 
              onClick={() => setView('stats')} 
              icon={<BarChart2 size={24} />} 
              label="统计" 
            />
            <NavButton 
              active={view === 'profile'} 
              onClick={() => setView('profile')} 
              icon={<UserIcon size={24} />} 
              label="我的" 
            />
          </div>
        </nav>
      </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 active:scale-95 ${
      active 
        ? 'text-blue-600 dark:text-blue-400' 
        : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
    }`}
  >
    <div className={`transform transition-transform duration-200 ${active ? 'scale-110' : 'scale-100'}`}>
      {icon}
    </div>
    <span className="text-[10px] font-medium mt-1">{label}</span>
  </button>
);

export default App;