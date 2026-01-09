
import React from 'react';

interface SoftCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const SoftCard: React.FC<SoftCardProps> = ({ children, className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`soft-card p-6 ${className} ${onClick ? 'cursor-pointer hover:shadow-lg active:scale-[0.99]' : ''}`}
    >
      {children}
    </div>
  );
};

// Keeping the export for backward compatibility if needed, but SoftCard is the new standard
export const ClayCard = SoftCard;
