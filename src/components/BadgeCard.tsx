import React from 'react';
import { Badge } from '../types';

interface BadgeCardProps {
  badge: Badge;
}

export const BadgeCard: React.FC<BadgeCardProps> = ({ badge }) => {
  const isUnlocked = badge.unlocked;

  return (
    <div 
      className={`card flex flex-col items-center justify-center text-center p-4 h-full relative overflow-hidden
        ${isUnlocked ? 'badge-unlocked bg-[#F8FAF9] ' : 'badge-locked bg-gray-50 '}
      `}
      aria-label={`${badge.name} badge, ${isUnlocked ? 'unlocked' : 'locked'}`}
    >
      {/* Lock overlay for locked badges */}
      {!isUnlocked && (
        <div className="absolute inset-0 bg-white/40  z-10 flex items-center justify-center backdrop-blur-[1px]">
          <span className="text-2xl" aria-hidden="true">🔒</span>
        </div>
      )}

      <div className="text-4xl mb-3 relative z-0">
        {badge.icon}
        {isUnlocked && (
          <div className="absolute inset-0 bg-green-400 blur-xl opacity-30 rounded-full" />
        )}
      </div>
      
      <h4 className="font-bold text-sm mb-1 z-0">{badge.name}</h4>
      <p className="text-xs text-gray-500  z-0">
        {badge.description}
      </p>
      
      {isUnlocked && badge.unlockedAt && (
        <span className="text-[10px] text-primary  mt-2 z-0 font-medium bg-primary/10 px-2 py-1 rounded-full">
          Unlocked {new Date(badge.unlockedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}
        </span>
      )}
    </div>
  );
};
