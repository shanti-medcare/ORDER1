
import React from 'react';

export const Logo: React.FC<{ className?: string; hideText?: boolean; variant?: 'light' | 'dark' }> = ({ className = '', hideText = false, variant = 'dark' }) => {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-auto drop-shadow-lg" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Swoosh Arrow */}
        <path 
          d="M20,60 C10,50 15,30 35,25 M45,75 C25,80 10,70 15,55" 
          stroke="#dc2626" 
          strokeWidth="6" 
          strokeLinecap="round" 
        />
        <path 
          d="M45,75 C70,70 85,55 85,40 L95,45 L85,25 L65,35 L75,40 C75,50 65,65 45,75" 
          fill="#dc2626" 
        />
        
        {/* Capsule */}
        <rect x="38" y="20" width="24" height="60" rx="12" fill="#dc2626" />
        <path d="M38,50 L62,50" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
        
        {/* Store Icon inside Capsule */}
        <rect x="44" y="55" width="12" height="10" fill="white" rx="1" />
        <path d="M42,55 L58,55 L55,50 L45,50 Z" fill="white" />
        <rect x="47" y="60" width="2" height="5" fill="#dc2626" />
        <rect x="51" y="60" width="2" height="5" fill="#dc2626" />
      </svg>
      
      {!hideText && (
        <div className="text-center mt-2">
          <h1 className={`text-2xl font-black leading-tight ${variant === 'dark' ? 'text-red-600' : 'text-white'}`}>
            শান্তি মেডিকেয়ার
          </h1>
          <p className={`text-[10px] font-bold ${variant === 'dark' ? 'text-gray-400' : 'text-white/70'} tracking-tight`}>
            সাস্থের পাশে, শান্তির সাথে
          </p>
        </div>
      )}
    </div>
  );
};
