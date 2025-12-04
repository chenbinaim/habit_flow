import React, { useState } from 'react';
import { Moon, Sun, LogOut, Camera, Edit3, Check, X, ChevronRight } from 'lucide-react';
import { UserProfile } from '../types';
import { Button } from './UI';

interface ProfileProps {
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(user.name);

  const handleSave = () => {
    if (tempName.trim()) {
      onUpdateUser({ ...user, name: tempName });
    } else {
      setTempName(user.name); // Revert if empty
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempName(user.name);
    setIsEditing(false);
  };

  const toggleTheme = () => {
    const newTheme = user.theme === 'light' ? 'dark' : 'light';
    onUpdateUser({ ...user, theme: newTheme });
  };

  return (
    <div className="space-y-6 pb-24">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white px-1">个人中心</h2>

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex flex-col items-center transition-all duration-300">
        
        {/* Avatar Section */}
        <div className="relative mb-5 group cursor-pointer">
           <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-xl shadow-blue-500/20 overflow-hidden border-4 border-white dark:border-gray-700 transition-transform duration-300 group-hover:scale-105">
             {user.avatarUrl ? (
               <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover"/>
             ) : (
               user.name.charAt(0).toUpperCase()
             )}
           </div>
           {/* Camera Icon Badge */}
           <div className="absolute bottom-1 right-1 bg-gray-900 dark:bg-gray-600 text-white p-2 rounded-full border-4 border-white dark:border-gray-700 shadow-sm transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
              <Camera size={16} />
           </div>
        </div>
        
        {/* Name & Edit Section */}
        <div className="w-full flex justify-center min-h-[50px]">
          {isEditing ? (
            <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-200">
              <input 
                value={tempName} 
                onChange={e => setTempName(e.target.value)} 
                autoFocus 
                className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-xl text-center font-bold text-lg outline-none ring-2 ring-blue-500/50 w-40"
                maxLength={10}
              />
              <button 
                onClick={handleSave}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-md shadow-blue-500/30 transition-all active:scale-95"
              >
                <Check size={18} />
              </button>
              <button 
                onClick={handleCancel}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-300 rounded-full transition-all active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1 group">
              <div className="flex items-center gap-2.5">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {user.name}
                </h3>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-gray-400 hover:text-blue-500 dark:text-gray-500 dark:hover:text-blue-400 p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 translate-y-0.5"
                  title="修改昵称"
                >
                  <Edit3 size={18} />
                </button>
              </div>
              <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">坚持就是胜利，加油！</p>
            </div>
          )}
        </div>
      </div>

      {/* Settings List */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700/50">
        
        {/* Theme Toggle */}
        <div 
          onClick={toggleTheme}
          className="relative p-5 flex items-center justify-between cursor-pointer transition-colors duration-200 active:bg-gray-100 dark:active:bg-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 border-b border-gray-100 dark:border-gray-700/50 group"
        >
          <div className="flex items-center gap-4">
             <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl text-indigo-600 dark:text-indigo-400 transition-transform group-active:scale-95">
               {user.theme === 'light' ? <Sun size={22} /> : <Moon size={22} />}
             </div>
             <div>
                <span className="font-semibold text-gray-900 dark:text-gray-100 block">外观设置</span>
                <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 block capitalize">
                  {user.theme === 'light' ? '当前：浅色模式' : '当前：深色模式'}
                </span>
             </div>
          </div>
          <div className="flex items-center gap-3">
             {/* Toggle Switch Visual */}
             <div className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${user.theme === 'dark' ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-600'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${user.theme === 'dark' ? 'left-[22px]' : 'left-1'}`} />
             </div>
          </div>
        </div>

        {/* Logout */}
        <div className="p-5 flex items-center justify-between cursor-pointer transition-colors duration-200 active:bg-red-50 dark:active:bg-red-900/20 hover:bg-gray-50 dark:hover:bg-gray-700/30 group">
           <div className="flex items-center gap-4 text-red-600 dark:text-red-400">
             <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-2xl group-hover:bg-red-100 dark:group-hover:bg-red-900/30 transition-all group-active:scale-95">
               <LogOut size={22} />
             </div>
             <span className="font-semibold">退出登录</span>
           </div>
           <ChevronRight size={20} className="text-gray-300 dark:text-gray-600 group-hover:text-red-400 transition-colors" />
        </div>
      </div>
      
      <div className="text-center pt-4">
        <p className="text-xs font-medium text-gray-300 dark:text-gray-600">HabitFlow v1.0.0</p>
      </div>
    </div>
  );
};