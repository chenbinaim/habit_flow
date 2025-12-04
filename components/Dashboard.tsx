import React from 'react';
import { Plus, Check, CalendarDays, Minus } from 'lucide-react';
import { Habit, CheckInRecord, FrequencyType, HabitStatus } from '../types';
import { getTodayKey, isHabitActiveForDate, getStartOfWeek, getStartOfMonth } from '../utils';
import { Button } from './UI';

interface DashboardProps {
  habits: Habit[];
  records: CheckInRecord[];
  onCheckIn: (habitId: string) => void;
  onUndo: (habitId: string) => void;
  onNavigateToManage: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ habits, records, onCheckIn, onUndo, onNavigateToManage }) => {
  const todayKey = getTodayKey();
  const todayDate = new Date();

  // Filter active habits
  const activeHabits = habits.filter(h => 
    h.status === HabitStatus.ACTIVE && isHabitActiveForDate(h, todayDate)
  );

  const getProgress = (habit: Habit) => {
    let relevantRecords: CheckInRecord[] = [];
    
    if (habit.frequencyType === FrequencyType.DAILY) {
      relevantRecords = records.filter(r => r.habitId === habit.id && r.dateKey === todayKey);
    } else if (habit.frequencyType === FrequencyType.WEEKLY) {
      const startOfWeek = getStartOfWeek(todayDate);
      relevantRecords = records.filter(r => 
        r.habitId === habit.id && r.timestamp >= startOfWeek.getTime()
      );
    } else if (habit.frequencyType === FrequencyType.MONTHLY) {
      const startOfMonth = getStartOfMonth(todayDate);
      relevantRecords = records.filter(r => 
        r.habitId === habit.id && r.timestamp >= startOfMonth.getTime()
      );
    }

    return {
      current: relevantRecords.length,
      target: habit.targetCount,
      completed: relevantRecords.length >= habit.targetCount
    };
  };

  const sortedHabits = [...activeHabits].sort((a, b) => {
    const pA = getProgress(a).completed ? 1 : 0;
    const pB = getProgress(b).completed ? 1 : 0;
    return pA - pB; // Incomplete first
  });

  const overallProgress = activeHabits.length > 0 
    ? Math.round((activeHabits.filter(h => getProgress(h).completed).length / activeHabits.length) * 100) 
    : 0;

  const dateString = new Date().toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">今日打卡</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{dateString}</p>
          </div>
          <div className="text-right">
             <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">{overallProgress}%</span>
             <p className="text-xs text-gray-500">已完成</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-500 ease-out rounded-full"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-3">
        {sortedHabits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-full mb-4">
              <CalendarDays className="text-gray-400 dark:text-gray-500" size={32} />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">今天还没有打卡任务哦</p>
            <Button onClick={onNavigateToManage}>
               <Plus size={18} /> 创建你的第一个打卡
            </Button>
          </div>
        ) : (
          sortedHabits.map(habit => {
            const { current, target, completed } = getProgress(habit);
            const frequencyLabel = habit.frequencyType === FrequencyType.DAILY ? '按日' : habit.frequencyType === FrequencyType.WEEKLY ? '按周' : '按月';
            
            // Check if there are check-ins specifically for TODAY to allow undoing today
            const todayCheckIns = records.filter(r => r.habitId === habit.id && r.dateKey === todayKey).length;
            const canUndo = todayCheckIns > 0;

            return (
              <div 
                key={habit.id}
                className={`group relative overflow-hidden bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border-l-4 transition-all duration-300 ${completed ? 'border-green-500 opacity-75' : 'border-blue-500'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold text-lg truncate ${completed ? 'text-gray-500 line-through dark:text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                      {habit.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 whitespace-nowrap">
                        {frequencyLabel}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                         进度: {current} / {target}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Undo Button (Minus) - Unified for both single and multi */}
                    {canUndo && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onUndo(habit.id); }}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 transition-all active:scale-90"
                        title="撤销"
                      >
                        <Minus size={18} />
                      </button>
                    )}

                    {/* Check In Button */}
                    <button
                      onClick={() => {
                        if (!completed) {
                          onCheckIn(habit.id);
                        }
                      }}
                      disabled={completed}
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm active:scale-90 ${
                        completed 
                          ? 'bg-green-100 text-green-600 cursor-not-allowed opacity-80 active:scale-100 dark:bg-green-900/30 dark:text-green-400' 
                          : 'bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}
                    >
                      {completed ? <Check size={24} strokeWidth={3} /> : <Plus size={24} strokeWidth={3} />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Button - Only show if there are items */}
      {sortedHabits.length > 0 && (
        <div className="flex justify-center pt-2">
          <Button variant="secondary" className="w-full py-3 border-dashed text-gray-500 hover:text-blue-600 hover:border-blue-300" onClick={onNavigateToManage}>
            <Plus size={18} /> 新增打卡
          </Button>
        </div>
      )}
    </div>
  );
};