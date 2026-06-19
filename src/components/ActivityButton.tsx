import React from 'react';

interface ActivityButtonProps {
  icon: string;
  label: string;
  selected?: boolean;
  onClick: () => void;
  'aria-label'?: string;
}

export const ActivityButton: React.FC<ActivityButtonProps> = ({ 
  icon, 
  label, 
  selected = false, 
  onClick,
  'aria-label': ariaLabel 
}) => {
  return (
    <button
      onClick={onClick}
      className={`activity-btn ${selected ? 'selected' : ''}`}
      aria-label={ariaLabel || label}
      aria-pressed={selected}
    >
      <span className="text-3xl mb-2" aria-hidden="true">{icon}</span>
      <span className="text-sm font-medium text-center">{label}</span>
    </button>
  );
};
