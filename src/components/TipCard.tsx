import React from 'react';
import { GeminiTip } from '../types';

interface TipCardProps {
  tip: GeminiTip;
}

export const TipCard: React.FC<TipCardProps> = ({ tip }) => {
  return (
    <div className="card border border-primary/20 hover:border-primary/50 flex gap-4 items-start group">
      <div className="bg-[#F8FAF9]  p-3 rounded-full text-2xl group-hover:scale-110 transition-transform">
        💡
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-full">
            {tip.category}
          </span>
          <span className="text-sm font-semibold text-amber-600  bg-amber-100  px-2 py-1 rounded-full whitespace-nowrap">
            ↓ Saves ~{tip.saving_kg}kg/mo
          </span>
        </div>
        <p className="text-sm leading-relaxed">{tip.tip}</p>
      </div>
    </div>
  );
};
