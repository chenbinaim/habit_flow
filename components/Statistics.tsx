import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Share2, Sparkles, Loader2, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { Habit, CheckInRecord, FrequencyType } from '../types';
import { Button } from './UI';
import { getHabitInsights } from '../services/geminiService';
import { formatDateKey, isHabitActiveForDate } from '../utils';

interface StatisticsProps {
  habits: Habit[];
  records: CheckInRecord[];
  userName: string;
}

export const Statistics: React.FC<StatisticsProps> = ({ habits, records, userName }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  
  // Calendar State
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Generate data for the last 7 days for the chart
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateKey = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('zh-CN', { weekday: 'short' });
    
    const count = records.filter(r => r.dateKey === dateKey).length;
    return { name: dayName, checkins: count };
  });

  const handleShare = () => {
    const text = `我在 HabitFlow 上已经完成了 ${records.length} 次打卡！一起来养成好习惯吧。`;
    if (navigator.share) {
      navigator.share({ title: '我的打卡统计', text, url: window.location.href });
    } else {
      navigator.clipboard.writeText(text);
      alert('统计数据已复制到剪贴板！');
    }
  };

  const handleGetAiInsight = async () => {
    setLoadingAi(true);
    const insight = await getHabitInsights(habits, records, userName);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  // --- Calendar Logic ---
  
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const changeMonth = (delta: number) => {
    const newDate = new Date(calendarViewDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setCalendarViewDate(newDate);
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(calendarViewDate);
    newDate.setDate(day);
    setSelectedDate(newDate);
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const hasRecordOnDate = (day: number) => {
    const date = new Date(calendarViewDate);
    date.setDate(day);
    const dateKey = formatDateKey(date);
    return records.some(r => r.dateKey === dateKey);
  };

  // Render Calendar Grid
  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(calendarViewDate);
    const startDay = getFirstDayOfMonth(calendarViewDate); // 0 = Sunday
    const days = [];

    // Empty cells for previous month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-10" />);
    }

    // Days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateToCheck = new Date(calendarViewDate);
      dateToCheck.setDate(day);
      const isSelected = isSameDay(dateToCheck, selectedDate);
      const isToday = isSameDay(dateToCheck, new Date());
      const hasRecord = hasRecordOnDate(day);

      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={`h-10 w-10 rounded-full flex flex-col items-center justify-center relative transition-all ${
            isSelected 
              ? 'bg-blue-600 text-white shadow-md scale-105' 
              : isToday 
                ? 'bg-blue-50 text-blue-600 font-bold dark:bg-blue-900/30 dark:text-blue-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <span className="text-sm">{day}</span>
          {hasRecord && !isSelected && (
            <span className="absolute bottom-1.5 w-1 h-1 bg-blue-500 rounded-full"></span>
          )}
        </button>
      );
    }

    return days;
  };

  // Get details for selected date
  const getSelectedDateDetails = () => {
    const dateKey = formatDateKey(selectedDate);
    
    // Find habits that were active on this date
    const activeHabits = habits.filter(h => isHabitActiveForDate(h, selectedDate));
    
    // Map to status
    return activeHabits.map(habit => {
      const record = records.find(r => r.habitId === habit.id && r.dateKey === dateKey);
      return {
        habit,
        completed: !!record,
        record
      };
    }).sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? -1 : 1)); // Completed first
  };

  const selectedDetails = getSelectedDateDetails();
  const selectedDateStr = selectedDate.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });

  const totalCheckIns = records.length;

  return (
    <div className="space-y-6 pb-24">
      {/* Header Stats */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">打卡统计</h2>
        <Button variant="secondary" onClick={handleShare} size="icon" title="分享统计">
          <Share2 size={20} />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl">
          <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">累计打卡</p>
          <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-2">{totalCheckIns}</p>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-5 rounded-2xl">
          <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">进行中</p>
          <p className="text-3xl font-bold text-purple-700 dark:text-purple-300 mt-2">{habits.filter(h => h.status === 'ACTIVE').length}</p>
        </div>
      </div>

      {/* Calendar Section */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white flex items-center gap-2">
            <CalendarIcon size={18} className="text-blue-500" />
            打卡日历
          </h3>
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700/50 rounded-lg p-1">
            <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-white dark:hover:bg-gray-600 rounded-md transition-colors text-gray-600 dark:text-gray-300">
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-medium w-20 text-center text-gray-700 dark:text-gray-200">
              {calendarViewDate.getFullYear()}年{calendarViewDate.getMonth() + 1}月
            </span>
            <button onClick={() => changeMonth(1)} className="p-1 hover:bg-white dark:hover:bg-gray-600 rounded-md transition-colors text-gray-600 dark:text-gray-300">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Weekdays */}
        <div className="grid grid-cols-7 mb-2">
          {['日', '一', '二', '三', '四', '五', '六'].map(d => (
            <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-y-1 justify-items-center">
          {renderCalendar()}
        </div>
      </div>

      {/* Daily Details */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4 flex items-center justify-between">
          <span>{selectedDateStr}</span>
          <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
            {selectedDetails.filter(d => d.completed).length}/{selectedDetails.length} 完成
          </span>
        </h3>

        <div className="space-y-3">
          {selectedDetails.length === 0 ? (
            <div className="text-center py-6 text-gray-400 dark:text-gray-500 text-sm">
              当天没有安排打卡任务
            </div>
          ) : (
            selectedDetails.map(({ habit, completed, record }) => (
              <div key={habit.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/30">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-full rounded-full self-stretch ${completed ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
                  <div>
                    <p className={`font-medium ${completed ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                      {habit.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                       <span className={`px-1.5 rounded ${habit.frequencyType === FrequencyType.DAILY ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' : 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'}`}>
                         {habit.frequencyType === FrequencyType.DAILY ? '每日' : '周期'}
                       </span>
                       {completed && record && (
                         <span className="flex items-center gap-1">
                           <Clock size={10} />
                           {new Date(record.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                         </span>
                       )}
                    </div>
                  </div>
                </div>
                <div>
                   {completed ? (
                     <CheckCircle2 className="text-green-500" size={20} />
                   ) : (
                     habit.frequencyType === FrequencyType.DAILY ? (
                       <XCircle className="text-gray-300 dark:text-gray-600" size={20} />
                     ) : (
                       <span className="text-xs text-gray-400">未打卡</span>
                     )
                   )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
        <h3 className="text-lg font-semibold mb-6 text-gray-800 dark:text-gray-200">近7天趋势</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
              <XAxis dataKey="name" tick={{fill: '#888', fontSize: 12}} axisLine={false} tickLine={false} dy={10} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px -1px rgb(0 0 0 / 0.1)', padding: '8px 12px' }}
                cursor={{fill: 'rgba(0,0,0,0.05)'}}
              />
              <Bar dataKey="checkins" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Coach Section */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
             <div className="bg-white/20 p-1.5 rounded-lg">
                <Sparkles className="text-yellow-300" size={18} />
             </div>
             <h3 className="text-lg font-bold">AI 智能助手</h3>
          </div>
          
          {!aiInsight ? (
            <div className="text-center py-4">
              <p className="mb-6 text-indigo-100 text-sm opacity-90">根据你的历史打卡记录，获取个性化的鼓励和建议。</p>
              <Button onClick={handleGetAiInsight} disabled={loadingAi} className="bg-white text-indigo-600 hover:bg-gray-100 border-none w-full shadow-lg">
                {loadingAi ? <><Loader2 className="animate-spin" size={18}/> 分析中...</> : '分析我的进度'}
              </Button>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl text-sm leading-relaxed border border-white/20 shadow-inner">
                {aiInsight}
              </div>
              <div className="flex justify-end mt-3">
                <Button onClick={() => setAiInsight(null)} className="bg-white/20 hover:bg-white/30 text-white border-none text-xs h-8 px-4 rounded-full">
                  刷新
                </Button>
              </div>
            </div>
          )}
        </div>
        
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-24 h-24 bg-purple-400/20 rounded-full blur-xl"></div>
      </div>
    </div>
  );
};