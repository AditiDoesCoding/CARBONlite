import { useState, useEffect } from 'react';
import { useUserLogs } from './useUserLogs';

export function useStreak() {
  const { logs, loading } = useUserLogs();
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  useEffect(() => {
    if (loading || !logs.length) {
      setStreak(0);
      setBestStreak(0);
      return;
    }

    // Sort logs by date descending just to be sure
    const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    
    // Extract unique dates where totalCO2 > 0 (meaning they logged something)
    const logDates = new Set(
      sortedLogs
        .filter(log => log.totalCO2 > 0)
        .map(log => log.date)
    );

    if (logDates.size === 0) {
      setStreak(0);
      setBestStreak(0);
      return;
    }

    // Calculate current streak
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Start checking from today backwards
    let currentDate = new Date(today);
    
    // If they haven't logged today, check if they logged yesterday
    // If not, streak is 0
    const todayStr = currentDate.toISOString().split('T')[0];
    
    currentDate.setDate(currentDate.getDate() - 1);
    const yesterdayStr = currentDate.toISOString().split('T')[0];
    
    if (logDates.has(todayStr)) {
      currentStreak = 1;
      let checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - 1);
      
      while (logDates.has(checkDate.toISOString().split('T')[0])) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    } else if (logDates.has(yesterdayStr)) {
      // Streak from yesterday is still active, just hasn't logged today yet
      currentStreak = 1;
      let checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - 2);
      
      while (logDates.has(checkDate.toISOString().split('T')[0])) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }

    // Calculate best streak historically
    let maxStreak = 0;
    let tempStreak = 0;
    let lastDateChecked: Date | null = null;

    // Convert Set back to sorted array ascending for historical check
    const sortedUniqueDates = Array.from(logDates).sort();

    for (let i = 0; i < sortedUniqueDates.length; i++) {
      const date = new Date(sortedUniqueDates[i]);
      date.setHours(0, 0, 0, 0);

      if (!lastDateChecked) {
        tempStreak = 1;
      } else {
        const diffTime = Math.abs(date.getTime() - lastDateChecked.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          tempStreak++;
        } else {
          if (tempStreak > maxStreak) {
            maxStreak = tempStreak;
          }
          tempStreak = 1;
        }
      }
      lastDateChecked = date;
    }
    
    if (tempStreak > maxStreak) {
      maxStreak = tempStreak;
    }

    setStreak(currentStreak);
    setBestStreak(maxStreak);
  }, [logs, loading]);

  return { streak, bestStreak };
}
