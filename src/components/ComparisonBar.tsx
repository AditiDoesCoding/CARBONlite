import React from 'react';
import { INDIA_AVERAGE_CO2 } from '../utils/constants';

interface ComparisonBarProps {
  userTonnes: number;
}

export const ComparisonBar: React.FC<ComparisonBarProps> = ({ userTonnes }) => {
  // Calculate percentage of max (cap at 4x the Indian average for display purposes)
  const maxDisplay = INDIA_AVERAGE_CO2 * 4;
  
  const userPercent = Math.min((userTonnes / maxDisplay) * 100, 100);
  const avgPercent = (INDIA_AVERAGE_CO2 / maxDisplay) * 100;

  // Determine color based on ratio
  const ratio = userTonnes / INDIA_AVERAGE_CO2;
  let colorClass = 'level-green';
  let message = 'Below Average';
  
  if (ratio > 1 && ratio <= 2) {
    colorClass = 'level-amber';
    message = 'Above Average';
  } else if (ratio > 2) {
    colorClass = 'level-red';
    message = 'High Footprint';
  }

  return (
    <div className="w-full pt-4 pb-2" aria-label={`Footprint comparison: You emit ${userTonnes.toFixed(1)} tonnes, India average is ${INDIA_AVERAGE_CO2} tonnes. Status: ${message}`}>
      <div className="relative h-6 bg-gray-200  rounded-full overflow-hidden mb-2">
        {/* User's bar */}
        <div 
          className={`absolute top-0 left-0 h-full ${colorClass} transition-all duration-1000 ease-out`}
          style={{ width: `${userPercent}%` }}
        />
        
        {/* Indian average marker */}
        <div 
          className="absolute top-0 bottom-0 w-1 bg-black  z-10"
          style={{ left: `${avgPercent}%` }}
        />
      </div>
      
      <div className="flex justify-between text-xs text-gray-500 ">
        <div>
          <span className="font-bold flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full inline-block ${colorClass.replace('level-', 'bg-')}`}></span>
            You: {userTonnes.toFixed(1)}t
          </span>
          <span className="block text-[10px] ml-3">{message}</span>
        </div>
        <div className="text-right">
          <span className="font-bold">India Avg: {INDIA_AVERAGE_CO2}t</span>
        </div>
      </div>
    </div>
  );
};
