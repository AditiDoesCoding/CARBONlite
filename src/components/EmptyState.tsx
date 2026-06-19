import React from 'react';
import { Link } from 'react-router';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  actionLink?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '🍃',
  title,
  message,
  actionLabel,
  actionLink,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-[#F8FAF9]/50  rounded-2xl border-2 border-dashed border-gray-300  min-h-[300px]">
      <div className="text-6xl mb-4 grayscale opacity-60">{icon}</div>
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      <p className="text-gray-500  mb-6 max-w-sm">
        {message}
      </p>
      
      {actionLabel && (actionLink || onAction) && (
        actionLink ? (
          <Link to={actionLink} className="btn-primary">
            {actionLabel}
          </Link>
        ) : (
          <button onClick={onAction} className="btn-primary">
            {actionLabel}
          </button>
        )
      )}
    </div>
  );
};
