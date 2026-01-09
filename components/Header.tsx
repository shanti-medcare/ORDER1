
import React, { useState, useRef } from 'react';
import { Logo } from './Logo';

interface HeaderProps {
  onAdminTrigger: () => void;
  onHomeClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onAdminTrigger, onHomeClick }) => {
  const [isPressing, setIsPressing] = useState(false);
  const pressTimer = useRef<any>(null);

  const startPress = () => {
    setIsPressing(true);
    pressTimer.current = setTimeout(() => {
      onAdminTrigger();
      setIsPressing(false);
    }, 3000);
  };

  const endPress = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
    setIsPressing(false);
  };

  return (
    <header className="sticky top-0 z-[100] bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center justify-between border-b border-slate-100">
      <div 
        className={`w-10 h-10 transition-all cursor-pointer ${isPressing ? 'scale-90 opacity-50' : ''}`}
        onMouseDown={startPress}
        onMouseUp={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        onMouseLeave={endPress}
      >
        <Logo className="w-full" hideText />
      </div>
      
      <div onClick={onHomeClick} className="flex-1 px-4 cursor-pointer">
        <h1 className="text-lg font-bold tracking-tight text-slate-900">
          শান্তি <span className="text-red-600">মেডিকেয়ার</span>
        </h1>
      </div>
      
      <div className="flex flex-col items-end">
        <div className="flex items-center gap-1.5 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[10px] font-bold text-green-700">খোলা আছে</span>
        </div>
        <span className="text-[9px] font-medium text-slate-400 mt-0.5">সকাল ৮ - রাত ৮</span>
      </div>
    </header>
  );
};
