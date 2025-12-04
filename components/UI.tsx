import React, { useRef, useEffect, useState } from 'react';
import { X } from 'lucide-react';

// --- Base Components ---

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'default' | 'icon';
}> = ({ 
  className = '', 
  variant = 'primary', 
  size = 'default',
  children, 
  ...props 
}) => {
  const baseStyles = "font-medium transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  
  const sizeStyles = {
    default: "px-4 py-3 rounded-xl",
    icon: "w-10 h-10 rounded-full p-0 flex-shrink-0"
  };

  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20 dark:shadow-blue-900/30",
    secondary: "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800",
  };

  return (
    <button className={`${baseStyles} ${sizeStyles[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string }> = ({ label, className = '', ...props }) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-gray-500 dark:text-gray-400 ml-1">{label}</label>}
    <input 
      className={`px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-white transition-colors ${className}`}
      {...props}
    />
  </div>
);

export const SegmentedControl: React.FC<{
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: any) => void;
}> = ({ options, value, onChange }) => (
  <div className="bg-gray-100 dark:bg-gray-900/50 p-1 rounded-xl flex relative h-10 w-full">
    {options.map((opt) => (
      <button
        key={opt.value}
        onClick={() => onChange(opt.value)}
        type="button"
        className={`flex-1 flex items-center justify-center text-sm font-medium rounded-lg transition-all duration-200 z-10 ${
          value === opt.value
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.1)]'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

// --- Advanced UI Components ---

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 z-10 shrink-0">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-2">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export const BottomSheet: React.FC<{ isOpen: boolean; onClose: () => void; children: React.ReactNode; title?: string; onConfirm?: () => void }> = ({ isOpen, onClose, children, title, onConfirm }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.12)] w-full max-w-md overflow-hidden animate-in slide-in-from-bottom-full duration-300">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 text-sm px-2 py-1">取消</button>
          {title && <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>}
          <button onClick={() => { onConfirm?.(); onClose(); }} className="text-blue-600 font-semibold text-sm px-2 py-1">确定</button>
        </div>
        <div className="p-6 pb-8 safe-area-bottom">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- Wheel Picker Component ---

interface WheelPickerProps<T> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  renderOption?: (option: T) => string;
  height?: number;
  itemHeight?: number;
}

export function WheelPicker<T>({ 
  options, 
  value, 
  onChange, 
  renderOption = (opt: any) => String(opt),
  height = 200,
  itemHeight = 44 
}: WheelPickerProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef(false);
  const [highlightIndex, setHighlightIndex] = useState(0);

  // Initialize scroll position
  useEffect(() => {
    const index = options.indexOf(value);
    if (index !== -1 && containerRef.current) {
      containerRef.current.scrollTop = index * itemHeight;
      setHighlightIndex(index);
    }
  }, [value, options, itemHeight]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    
    const scrollTop = containerRef.current.scrollTop;
    const index = Math.round(scrollTop / itemHeight);
    setHighlightIndex(index);

    if (isScrolling.current) {
      clearTimeout(isScrolling.current as any);
    }

    // Debounce value update to avoid excessive re-renders during scroll
    isScrolling.current = setTimeout(() => {
      if (index >= 0 && index < options.length) {
         if (options[index] !== value) {
            onChange(options[index]);
         }
      }
      isScrolling.current = false;
    }, 100) as any;
  };

  return (
    <div className="relative overflow-hidden w-full select-none" style={{ height }}>
      {/* Selection Highlight */}
      <div 
        className="absolute w-full left-0 border-y border-gray-200 dark:border-gray-700 pointer-events-none z-10"
        style={{ 
          top: '50%', 
          marginTop: -itemHeight / 2, 
          height: itemHeight,
          background: 'rgba(128,128,128,0.05)'
        }}
      />
      
      {/* Gradient Masks */}
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white dark:from-gray-800 to-transparent z-20 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-white dark:from-gray-800 to-transparent z-20 pointer-events-none" />

      {/* Scrollable List */}
      <div 
        ref={containerRef}
        className="h-full overflow-y-auto no-scrollbar snap-y snap-mandatory py-[calc(50%-22px)]"
        onScroll={handleScroll}
        style={{ 
            paddingTop: (height / 2) - (itemHeight / 2),
            paddingBottom: (height / 2) - (itemHeight / 2),
        }}
      >
        {options.map((option, i) => (
          <div 
            key={i} 
            className={`flex items-center justify-center snap-center transition-all duration-200 ${
               i === highlightIndex 
                 ? 'text-gray-900 dark:text-white font-semibold scale-110' 
                 : 'text-gray-400 dark:text-gray-500 scale-95 opacity-60'
            }`}
            style={{ height: itemHeight }}
          >
            {renderOption(option)}
          </div>
        ))}
      </div>
    </div>
  );
}