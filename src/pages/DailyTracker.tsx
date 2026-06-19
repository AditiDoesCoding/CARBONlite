import React from 'react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUserLogs } from '../hooks/useUserLogs';
import { ActivityButton } from '../components/ActivityButton';
import { BarChart } from '../components/BarChart';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ActivityType, Activity } from '../types';
import { calculateActivityCO2 } from '../utils/carbonCalculations';

export default function DailyTracker() {
  const { loading, addLogEntry, getTodayDateString, getLast7Days, todayLog } = useUserLogs();
  const [selectedType, setSelectedType] = useState<ActivityType | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) return <LoadingSpinner fullScreen />;

  const handleQuickTap = async (type: ActivityType, requiresInput: boolean) => {
    if (requiresInput) {
      setSelectedType(type);
      setInputValue('');
      return;
    }

    // Direct submit for activities without input (meat_meal, online_delivery)
    await submitLog(type);
  };

  const submitLog = async (type: ActivityType, val?: number) => {
    setIsSubmitting(true);
    try {
      const newActivity: Activity = {
        type,
        value: val,
        co2: calculateActivityCO2(type, val)
      };
      await addLogEntry(getTodayDateString(), [newActivity]);
      setSelectedType(null);
      setInputValue('');
    } catch (error) {
      console.error('Error logging activity', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType || !inputValue) return;
    submitLog(selectedType, parseFloat(inputValue));
  };

  const todayTotal = todayLog?.totalCO2 || 0;

  const chartData: [string, string | number][] = [
    ['Day', 'CO2 (kg)'],
    ...getLast7Days().reverse().map(d => [d.dayName, d.totalCO2] as [string, string | number])
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Track your actions</h1>
        <p className="text-gray-500  mt-1">
          Log daily activities to build your habit streak.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Logging Panel */}
        <div className="card lg:col-span-2">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-xl font-bold">Quick Log</h2>
            <div className="text-right">
              <div className="text-sm text-gray-500 ">Today's Total</div>
              <div className="text-2xl font-black text-primary">{todayTotal.toFixed(1)} kg</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
            <ActivityButton icon="🚗" label="Drove Car" onClick={() => handleQuickTap('car', true)} />
            <ActivityButton icon="🏍️" label="Motorbike" onClick={() => handleQuickTap('motorbike', true)} />
            <ActivityButton icon="🚌" label="Took Bus" onClick={() => handleQuickTap('bus', true)} />
            <ActivityButton icon="✈️" label="Flight" onClick={() => handleQuickTap('domestic_flight', true)} />
            <ActivityButton icon="🥩" label="Ate Meat" onClick={() => handleQuickTap('meat_meal', false)} />
            <ActivityButton icon="❄️" label="Used AC" onClick={() => handleQuickTap('ac', true)} />
            <ActivityButton icon="📦" label="Delivery" onClick={() => handleQuickTap('online_delivery', false)} />
            <ActivityButton icon="🚶" label="Walked" onClick={() => handleQuickTap('walk', true)} />
          </div>

          <AnimatePresence>
            {selectedType && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-[#F8FAF9]  p-6 rounded-xl border border-primary/20"
              >
                <form onSubmit={handleInputSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-sm font-bold mb-2 capitalize">
                      {selectedType.replace('_', ' ')} Details
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        required
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        className="input-field pr-12"
                        placeholder="Enter amount..."
                        autoFocus
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                        {selectedType === 'ac' ? 'hrs' : 'km'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                      type="button" 
                      onClick={() => setSelectedType(null)}
                      className="btn-secondary flex-1 sm:flex-none"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="btn-primary flex-1 sm:flex-none"
                    >
                      {isSubmitting ? 'Saving...' : 'Add Log'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Today's Activities List */}
          {todayLog && todayLog.activities.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-bold text-gray-500  uppercase tracking-wider mb-4">Today's Entries</h3>
              <div className="space-y-2">
                {todayLog.activities.map((act: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-gray-50  rounded-lg border border-gray-100 ">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">
                        {act.type === 'car' ? '🚗' : 
                         act.type === 'meat_meal' ? '🥩' : 
                         act.type === 'bus' ? '🚌' : '✓'}
                      </span>
                      <span className="font-medium capitalize">{act.type.replace('_', ' ')}</span>
                      {act.value && <span className="text-sm text-gray-500">({act.value} {act.type==='ac'?'hrs':'km'})</span>}
                    </div>
                    <div className="font-bold text-red-500">+{act.co2.toFixed(1)} kg</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Mini Chart */}
        <div className="card">
          <h2 className="text-xl font-bold mb-6">Last 7 Days</h2>
          <BarChart data={chartData} />
        </div>

      </div>
    </div>
  );
}
