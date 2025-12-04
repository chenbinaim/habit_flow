import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, PauseCircle, PlayCircle, Plus, Calendar, Flag, Repeat, ChevronRight, AlertTriangle } from 'lucide-react';
import { Habit, FrequencyType, HabitStatus } from '../types';
import { generateId, COLORS } from '../utils';
import { Button, Input, Modal, SegmentedControl, BottomSheet, WheelPicker } from './UI';

interface HabitManagerProps {
  habits: Habit[];
  onAddHabit: (habit: Habit) => void;
  onUpdateHabit: (habit: Habit) => void;
  onDeleteHabit: (id: string) => void;
  autoOpenAddModal?: boolean;
  onAutoOpenHandled?: () => void;
}

// Generate number arrays for wheels
const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 1 + i); // Last year to +8 years
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const TARGET_COUNTS = Array.from({ length: 50 }, (_, i) => i + 1);

export const HabitManager: React.FC<HabitManagerProps> = ({ 
  habits, 
  onAddHabit, 
  onUpdateHabit, 
  onDeleteHabit,
  autoOpenAddModal,
  onAutoOpenHandled
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Partial<Habit>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Sheet States
  const [activeDateSheet, setActiveDateSheet] = useState<'start' | 'end' | null>(null);
  const [showTargetSheet, setShowTargetSheet] = useState(false);

  // Temporary states for sheet values
  const [tempDate, setTempDate] = useState({ year: new Date().getFullYear(), month: new Date().getMonth() + 1, day: new Date().getDate() });
  const [tempTarget, setTempTarget] = useState(1);

  // Handle Auto Open from Dashboard
  useEffect(() => {
    if (autoOpenAddModal) {
      openModal();
      onAutoOpenHandled?.();
    }
  }, [autoOpenAddModal]);

  const openModal = (habit?: Habit) => {
    if (habit) {
      setEditingHabit({ ...habit });
    } else {
      // Randomly select a color for new habits
      const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      setEditingHabit({
        name: '',
        frequencyType: FrequencyType.DAILY,
        targetCount: 1,
        startDate: new Date().toISOString().split('T')[0],
        status: HabitStatus.ACTIVE,
        color: randomColor,
        icon: 'star'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!editingHabit.name) return alert("请输入打卡名称");
    if (editingHabit.name.length > 15) return alert("名称最多15个字");

    if (editingHabit.id) {
      onUpdateHabit(editingHabit as Habit);
    } else {
      onAddHabit({
        ...editingHabit,
        id: generateId(),
        createdAt: Date.now(),
      } as Habit);
    }
    setIsModalOpen(false);
  };

  const toggleStatus = (habit: Habit) => {
    onUpdateHabit({
      ...habit,
      status: habit.status === HabitStatus.ACTIVE ? HabitStatus.PAUSED : HabitStatus.ACTIVE
    });
  };

  const confirmDelete = () => {
    if (deleteId) {
      onDeleteHabit(deleteId);
      setDeleteId(null);
    }
  };

  // Date Logic
  const openDateSheet = (type: 'start' | 'end') => {
    const currentStr = type === 'start' ? editingHabit.startDate : editingHabit.endDate;
    const date = currentStr ? new Date(currentStr) : new Date();
    setTempDate({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate()
    });
    setActiveDateSheet(type);
  };

  const confirmDate = () => {
    const dateStr = `${tempDate.year}-${String(tempDate.month).padStart(2, '0')}-${String(tempDate.day).padStart(2, '0')}`;
    if (activeDateSheet === 'start') {
      setEditingHabit({ ...editingHabit, startDate: dateStr });
    } else {
      setEditingHabit({ ...editingHabit, endDate: dateStr });
    }
  };

  // Get Days in Month for Wheel
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };
  const daysOptions = Array.from({ length: getDaysInMonth(tempDate.year, tempDate.month) }, (_, i) => i + 1);

  // Target Logic
  const openTargetSheet = () => {
    setTempTarget(editingHabit.targetCount || 1);
    setShowTargetSheet(true);
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">管理打卡</h2>
        <Button onClick={() => openModal()} size="icon" title="新增打卡">
          <Plus size={20} />
        </Button>
      </div>

      <div className="space-y-3">
        {habits.length === 0 && (
           <div className="text-center py-12 text-gray-400 dark:text-gray-600 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-700 mx-1">
             <div className="mb-2">📋</div>
             暂无打卡项目，快去添加吧
           </div>
        )}
        {habits.map(habit => {
           const frequencyLabel = habit.frequencyType === FrequencyType.DAILY ? '按日' : habit.frequencyType === FrequencyType.WEEKLY ? '按周' : '按月';
           const isPaused = habit.status === HabitStatus.PAUSED;
           
           return (
            <div 
              key={habit.id} 
              className={`group relative overflow-hidden bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border-l-4 transition-all duration-300 ${isPaused ? 'border-gray-300 dark:border-gray-600 opacity-75' : ''}`}
              style={{ borderLeftColor: isPaused ? undefined : habit.color }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold text-lg truncate ${isPaused ? 'text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                    {habit.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                     <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 whitespace-nowrap">
                       {frequencyLabel} {habit.targetCount}次
                     </span>
                     {isPaused && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 whitespace-nowrap">已暂停</span>
                     )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button 
                    type="button"
                    onClick={() => toggleStatus(habit)} 
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-500 dark:bg-gray-700/50 dark:hover:bg-gray-700 dark:text-gray-400 transition-all"
                    title={isPaused ? "恢复" : "暂停"}
                  >
                    {isPaused ? <PlayCircle size={18} /> : <PauseCircle size={18} />}
                  </button>
                  <button 
                    type="button"
                    onClick={() => openModal(habit)} 
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 dark:text-blue-400 transition-all"
                    title="编辑"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    type="button"
                    onClick={() => setDeleteId(habit.id)} 
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-500 dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:text-red-400 transition-all"
                    title="删除"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
           );
        })}
      </div>
      
      {/* Main Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingHabit.id ? "编辑习惯" : "新建习惯"}>
        <div className="space-y-6 pb-4">
          
          {/* Name */}
          <div className="space-y-3">
            <Input 
              label="名称"
              value={editingHabit.name || ''} 
              onChange={e => setEditingHabit({...editingHabit, name: e.target.value.slice(0, 15)})} 
              placeholder="例如：早起喝水"
              maxLength={15}
              className="bg-gray-50 dark:bg-gray-700/30 border-transparent focus:bg-white dark:focus:bg-gray-700"
            />
          </div>

          {/* Settings Group */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
             {/* Frequency */}
             <div className="p-4 border-b border-gray-100 dark:border-gray-700">
               <div className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                 <Repeat size={16} /> 打卡周期
               </div>
               <SegmentedControl 
                 options={[
                   { label: '每日', value: FrequencyType.DAILY },
                   { label: '每周', value: FrequencyType.WEEKLY },
                   { label: '每月', value: FrequencyType.MONTHLY }
                 ]}
                 value={editingHabit.frequencyType || FrequencyType.DAILY}
                 onChange={val => setEditingHabit({...editingHabit, frequencyType: val})}
               />
             </div>

             {/* Target Count (Trigger for Bottom Sheet) */}
             <div 
                className="p-4 flex items-center justify-between active:bg-gray-50 dark:active:bg-gray-700/50 cursor-pointer transition-colors"
                onClick={openTargetSheet}
             >
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                   <Flag size={16} /> 目标次数
                </div>
                <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
                  {editingHabit.targetCount || 1} 次
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
             </div>
          </div>

          {/* Time Group */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            {/* Start Date */}
            <div 
               className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between active:bg-gray-50 dark:active:bg-gray-700/50 cursor-pointer transition-colors"
               onClick={() => openDateSheet('start')}
            >
               <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                 <Calendar size={16} /> 开始日期
               </div>
               <div className="flex items-center gap-1 text-gray-900 dark:text-white font-medium">
                  {editingHabit.startDate || '选择日期'}
                  <ChevronRight size={16} className="text-gray-300" />
               </div>
            </div>

            {/* End Date */}
            <div 
               className="p-4 flex items-center justify-between active:bg-gray-50 dark:active:bg-gray-700/50 cursor-pointer transition-colors"
               onClick={() => openDateSheet('end')}
            >
               <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                 <Calendar size={16} /> 结束日期 <span className="text-xs opacity-50">(可选)</span>
               </div>
               <div className="flex items-center gap-1 text-gray-900 dark:text-white font-medium">
                  {editingHabit.endDate ? editingHabit.endDate : <span className="text-gray-400 font-normal">长期</span>}
                  <ChevronRight size={16} className="text-gray-300" />
               </div>
            </div>
          </div>

          <div className="pt-2">
             <Button className="w-full py-3.5 text-lg shadow-blue-500/25" onClick={handleSave}>保存</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="删除确认">
         <div className="flex flex-col items-center gap-4 py-4">
            <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500 mb-2">
               <AlertTriangle size={32} />
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-center px-4">
              确定要删除这个习惯吗？<br />相关的打卡记录也会一并删除，且无法恢复。
            </p>
            <div className="flex gap-3 w-full mt-4">
               <Button variant="secondary" className="flex-1" onClick={() => setDeleteId(null)}>取消</Button>
               <Button variant="danger" className="flex-1 shadow-red-500/20" onClick={confirmDelete}>确认删除</Button>
            </div>
         </div>
      </Modal>

      {/* Date Picker Sheet */}
      <BottomSheet 
        isOpen={!!activeDateSheet} 
        onClose={() => setActiveDateSheet(null)} 
        title={activeDateSheet === 'start' ? "选择开始日期" : "选择结束日期"}
        onConfirm={confirmDate}
      >
        <div className="flex gap-2 h-48">
           <div className="flex-1">
             <WheelPicker 
               options={YEARS} 
               value={tempDate.year} 
               onChange={val => setTempDate(prev => ({ ...prev, year: val }))} 
               renderOption={val => `${val}年`}
             />
           </div>
           <div className="flex-1">
             <WheelPicker 
               options={MONTHS} 
               value={tempDate.month} 
               onChange={val => setTempDate(prev => ({ ...prev, month: val }))}
               renderOption={val => `${val}月`}
             />
           </div>
           <div className="flex-1">
             <WheelPicker 
               options={daysOptions} 
               value={Math.min(tempDate.day, daysOptions.length)} 
               onChange={val => setTempDate(prev => ({ ...prev, day: val }))}
               renderOption={val => `${val}日`}
             />
           </div>
        </div>
      </BottomSheet>

      {/* Target Count Sheet */}
      <BottomSheet 
        isOpen={showTargetSheet} 
        onClose={() => setShowTargetSheet(false)} 
        title="设置目标次数"
        onConfirm={() => setEditingHabit({ ...editingHabit, targetCount: tempTarget })}
      >
         <div className="h-48">
            <WheelPicker 
              options={TARGET_COUNTS}
              value={tempTarget}
              onChange={setTempTarget}
              renderOption={val => `${val} 次`}
            />
         </div>
      </BottomSheet>
    </div>
  );
};