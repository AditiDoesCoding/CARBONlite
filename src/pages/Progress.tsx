import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUserData } from '../hooks/useUserData';
import { useUserLogs } from '../hooks/useUserLogs';
import { useStreak } from '../hooks/useStreak';
import { BadgeCard } from '../components/BadgeCard';
import { StreakCounter } from '../components/StreakCounter';
import { ProgressRing } from '../components/ProgressRing';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BADGE_DEFINITIONS } from '../utils/constants';
import { Badge } from '../types';
import { calculateReduction } from '../utils/carbonCalculations';

export default function Progress() {
  const { userData, loading: userLoading } = useUserData();
  const { getMonthlyTotal, logs, loading: logsLoading } = useUserLogs();
  const { streak, bestStreak } = useStreak();
  
  const [badges, setBadges] = useState<Badge[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    if (!userData || !logs) return;

    const baseTonnes = userData.baseline || 0;
    const currentMonthKg = getMonthlyTotal();
    const projectedAnnual = (currentMonthKg / 1000) * 12;
    
    const evaluatedBadges: Badge[] = BADGE_DEFINITIONS.map(def => {
      let unlocked = false;
      
      switch (def.id) {
        case 'first_step':
          unlocked = logs.length > 0;
          break;
        case 'week_warrior':
          unlocked = bestStreak >= 7;
          break;
        case 'month_master':
          unlocked = bestStreak >= 30;
          break;
        case 'green_eater':
          const meatFreeDays = new Set(
            logs.filter(l => !l.activities.some((a: any) => a.type === 'meat_meal')).map(l => l.date)
          ).size;
          unlocked = meatFreeDays >= 7;
          break;
        case 'reducer_10':
          unlocked = baseTonnes > 0 && projectedAnnual < baseTonnes * 0.9;
          break;
        case 'carbon_half':
          unlocked = baseTonnes > 0 && projectedAnnual <= baseTonnes * 0.5;
          break;
        case 'map_explorer':
        case 'ai_whisperer':
          unlocked = false;
          break;
      }

      return {
        ...def,
        unlocked,
        unlockedAt: unlocked ? Date.now() : undefined
      };
    });

    setBadges(evaluatedBadges);
  }, [logs, userData, bestStreak, getMonthlyTotal]);

  if (userLoading || logsLoading) return <LoadingSpinner fullScreen />;

  const baseTonnes = userData?.baseline || 0;
  const currentMonthKg = getMonthlyTotal();
  const projectedAnnual = (currentMonthKg / 1000) * 12;
  const reductionPercent = calculateReduction(baseTonnes, projectedAnnual);
  
  const unlockedBadges = badges.filter(b => b.unlocked);
  const topBadge = unlockedBadges.length > 0 ? unlockedBadges[unlockedBadges.length - 1] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Your Progress</h1>
          <p className="text-gray-500 mt-1">
            Track your milestones, streaks, and achievements.
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <button onClick={() => setShowShareModal(true)} className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors">
            Share My Report
          </button>
          <StreakCounter streak={streak} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold mb-2">Footprint Reduction</h3>
            <p className="text-sm text-gray-500 mb-4">Compared to your baseline</p>
            <div className="text-3xl font-black text-primary">
              {reductionPercent > 0 ? `-${reductionPercent.toFixed(1)}%` : '0%'}
            </div>
          </div>
          <div>
            <ProgressRing radius={50} stroke={8} progress={reductionPercent} />
          </div>
        </div>

        <div className="card bg-gradient-to-r from-primary to-primary-dark text-white">
          <h3 className="text-lg font-bold mb-4">Monthly Report Card</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-green-100 uppercase tracking-wider">Total this month</div>
              <div className="text-2xl font-black mt-1">{currentMonthKg.toFixed(1)} kg</div>
            </div>
            <div>
              <div className="text-sm text-green-100 uppercase tracking-wider">Best Streak</div>
              <div className="text-2xl font-black mt-1">{bestStreak} Days</div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span>🏆</span> Achievements
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {badges.map(badge => (
            <BadgeCard key={badge.id} badge={badge} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl relative"
            >
              <button onClick={() => setShowShareModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 text-xl font-bold">✕</button>

              <div id="shareable-card" className="bg-gradient-to-br from-primary to-primary-dark rounded-xl p-8 text-white mb-6 text-center shadow-lg relative overflow-hidden">
                <h3 className="text-2xl font-black mb-1">CarbonLite</h3>
                <p className="text-primary-light font-medium mb-6">My Impact Report</p>
                <div className="flex justify-center gap-8 mb-6">
                  <div>
                    <div className="text-sm opacity-80 uppercase tracking-wider font-semibold">Reduced</div>
                    <div className="text-3xl font-black">{reductionPercent.toFixed(0)}%</div>
                  </div>
                  <div>
                    <div className="text-sm opacity-80 uppercase tracking-wider font-semibold">Monthly</div>
                    <div className="text-3xl font-black">{(currentMonthKg / 1000).toFixed(2)}t</div>
                  </div>
                </div>
                {topBadge && (
                  <div className="bg-white/10 rounded-lg py-3 px-4 flex items-center justify-center gap-3 backdrop-blur-md border border-white/20 mb-6">
                    <span className="text-3xl">{topBadge.icon}</span>
                    <div className="text-left">
                      <div className="text-xs uppercase tracking-wider opacity-80">Top Badge</div>
                      <div className="font-bold">{topBadge.name}</div>
                    </div>
                  </div>
                )}
                <div className="text-xs font-medium opacity-80 mt-3">carbonlite.app</div>
              </div>

              <div className="text-center">
                <p className="text-gray-500 font-medium mb-4">Screenshot this card and share it!</p>
                <button onClick={() => setShowShareModal(false)} className="w-full py-2 bg-gray-100 rounded-lg font-medium hover:bg-gray-200">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
