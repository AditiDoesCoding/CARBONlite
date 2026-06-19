import { useState, useEffect, useCallback } from 'react';
import { collection, query, orderBy, limit, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { db } from '../utils/firebaseConfig';
import { useAuth } from './useAuth';
import { LogEntry, Activity } from '../types';
import { calculateDailyTotal } from '../utils/carbonCalculations';

/** Read logs from localStorage */
function readLocalLogs(uid: string): LogEntry[] {
  try {
    const raw = localStorage.getItem(`carbonlite_logs_${uid}`);
    return raw ? (JSON.parse(raw) as LogEntry[]) : [];
  } catch {
    return [];
  }
}

/** Persist logs to localStorage */
function writeLocalLogs(uid: string, logs: LogEntry[]): void {
  try {
    localStorage.setItem(`carbonlite_logs_${uid}`, JSON.stringify(logs));
  } catch {
    // Silently fail
  }
}

export function useUserLogs() {
  const { user, isGuest } = useAuth();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper to load locally
  const loadLocalLogsFallback = useCallback((uid: string) => {
    const stored = readLocalLogs(uid);
    stored.sort((a, b) => b.date.localeCompare(a.date));
    setLogs(stored.slice(0, 30));
    setLoading(false);
  }, []);

  // ── Guest: read from localStorage directly ──────────────────────────────
  useEffect(() => {
    if (!isGuest) return;
    loadLocalLogsFallback('guest');
  }, [isGuest, loadLocalLogsFallback]);

  // ── Authenticated: real-time Firestore listener with fallback ────────────
  useEffect(() => {
    if (isGuest || !user) {
      if (!isGuest) {
        setLogs([]);
        setLoading(false);
      }
      return;
    }

    let isSubscribed = true;

    try {
      const logsRef = collection(db, 'logs', user.uid, 'entries');
      const q = query(logsRef, orderBy('date', 'desc'), limit(30));

      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          if (!isSubscribed) return;
          const entries: LogEntry[] = [];
          querySnapshot.forEach((docSnap) => {
            entries.push({ id: docSnap.id, ...docSnap.data() } as LogEntry);
          });
          setLogs(entries);
          // Cache locally in case of future disconnect
          writeLocalLogs(user.uid, entries);
          setLoading(false);
        },
        (error) => {
          console.warn('Error fetching logs from Firestore. Falling back to local data.', error);
          if (isSubscribed) {
            loadLocalLogsFallback(user.uid);
          }
        }
      );

      return () => {
        isSubscribed = false;
        unsubscribe();
      };
    } catch (error) {
      console.warn('Firestore initialization failed. Falling back to local data.', error);
      loadLocalLogsFallback(user.uid);
    }
  }, [user, isGuest, loadLocalLogsFallback]);

  // ── Add a log entry ──────────────────────────────────────────────────────
  const addLogEntry = useCallback(
    async (date: string, activities: Activity[]) => {
      if (!user && !isGuest) return;

      const existingLog = logs.find((log) => log.date === date);
      const updatedActivities = existingLog
        ? [...existingLog.activities, ...activities]
        : activities;
      const updatedTotalCO2 = calculateDailyTotal(updatedActivities);

      const uid = isGuest ? 'guest' : user!.uid;

      const logEntry: LogEntry = {
        id: date,
        userId: uid,
        activities: updatedActivities,
        totalCO2: updatedTotalCO2,
        date,
        createdAt: Date.now(),
      };

      // Optimistic local update for everyone (guest or logged-in)
      const allLogs = readLocalLogs(uid);
      const idx = allLogs.findIndex((l) => l.date === date);
      if (idx >= 0) {
        allLogs[idx] = logEntry;
      } else {
        allLogs.push(logEntry);
      }
      allLogs.sort((a, b) => b.date.localeCompare(a.date));
      writeLocalLogs(uid, allLogs);
      setLogs(allLogs.slice(0, 30));

      // Attempt Firestore write if not guest
      if (!isGuest) {
        try {
          const docRef = doc(db, 'logs', uid, 'entries', date);
          await setDoc(docRef, logEntry);
        } catch (error) {
          console.warn('Error adding log entry to Firestore. Saved locally.', error);
          // Do not throw so the app doesn't crash!
        }
      }
    },
    [user, isGuest, logs]
  );

  const getTodayDateString = () => new Date().toISOString().split('T')[0];

  const todayLog = logs.find((log) => log.date === getTodayDateString()) || null;

  const getLast7Days = () => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const existingLog = logs.find((l) => l.date === dateStr);
      days.push({
        date: dateStr,
        totalCO2: existingLog ? existingLog.totalCO2 : 0,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      });
    }
    return days;
  };

  const getLast14Entries = () => logs.slice(0, 14);

  const getMonthlyTotal = () => {
    const currentMonth = new Date().toISOString().substring(0, 7);
    return logs
      .filter((log) => log.date.startsWith(currentMonth))
      .reduce((sum, log) => sum + log.totalCO2, 0);
  };

  return {
    logs,
    todayLog,
    loading,
    addLogEntry,
    getLast7Days,
    getLast14Entries,
    getMonthlyTotal,
    getTodayDateString,
  };
}
