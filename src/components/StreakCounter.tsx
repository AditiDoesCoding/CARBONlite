import React from 'react';

interface StreakCounterProps {
  streak: number;
}

export const StreakCounter: React.FC<StreakCounterProps> = ({ streak }) => {
  const isHot = streak >= 3;
  
  return (
    <div className="flex items-center gap-3 bg-[#F8FAF9]  rounded-full px-4 py-2 border border-primary/20 shadow-sm" aria-label={`Current logging streak: ${streak} days`}>
      <span className={`text-2xl ${isHot ? 'streak-fire' : 'grayscale opacity-50'}`} aria-hidden="true">
        🔥
      </span>
      <div>
        <div className="text-sm font-bold leading-none">
          {streak} {streak === 1 ? 'Day' : 'Days'}
        </div>
        <div className="text-[10px] text-gray-500  uppercase tracking-wider mt-1">
          Streak
        </div>
      </div>
    </div>
  );
};
