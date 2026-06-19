import { useState } from 'react';
import { useUserData } from '../hooks/useUserData';
import { useUserLogs } from '../hooks/useUserLogs';
import { useAuth } from '../hooks/useAuth';
import { DonutChart } from '../components/DonutChart';
import { LineChart } from '../components/LineChart';
import { ComparisonBar } from '../components/ComparisonBar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { getMotivationalMessage, calculateTransportCO2, calculateDietCO2 } from '../utils/carbonCalculations';
import { useStreak } from '../hooks/useStreak';

// ─── Demo data shown to guest users ─────────────────────────────────────────
const DEMO_BASELINE = 5.2; // tonnes/year

const DEMO_DONUT_DATA: [string, string | number][] = [
  ['Category', 'CO2 (kg)'],
  ['Transport', 2100],
  ['Diet', 1400],
  ['Energy', 900],
  ['Shopping', 500],
  ['Flights', 300],
];

const demoLast7 = (() => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const vals  = [4.2, 7.8, 3.1, 5.5, 6.0, 2.4, 4.9];
  return days.map((d, i) => [d, vals[i]] as [string, number]);
})();

const DEMO_LINE_DATA: [string, string | number][] = [
  ['Day', 'CO2 (kg)'],
  ...demoLast7,
];

export default function Dashboard() {
  const { isGuest } = useAuth();
  const { userData, loading: userLoading } = useUserData();
  const { getLast7Days, loading: logsLoading, todayLog } = useUserLogs();
  const { streak } = useStreak();

  const [goVegan, setGoVegan]   = useState(false);
  const [takeBus, setTakeBus]   = useState(false);
  const [dismissBanner, setDismissBanner] = useState(false);

  if (isGuest) {
    return <GuestDashboard goVegan={goVegan} setGoVegan={setGoVegan} takeBus={takeBus} setTakeBus={setTakeBus} />;
  }

  if (userLoading || logsLoading) return <LoadingSpinner fullScreen />;
  if (!userData || userData.baseline === 0) {
    return (
      <EmptyState
        title="No Baseline"
        message="Please complete the onboarding quiz to calculate your footprint."
        actionLabel="Take Quiz"
        actionLink="/onboarding"
      />
    );
  }

  const baseTonnes = userData.baseline;

  let simulatedSavingsKg = 0;
  if (goVegan && userData.quizAnswers) {
    const diff = calculateDietCO2(userData.quizAnswers.diet) - calculateDietCO2('vegan');
    if (diff > 0) simulatedSavingsKg += diff;
  }
  if (takeBus && userData.quizAnswers) {
    const diff = calculateTransportCO2(userData.quizAnswers.transport, 10000) - calculateTransportCO2('bus', 10000);
    if (diff > 0) simulatedSavingsKg += diff;
  }

  const simulatedSavingsTonnes = simulatedSavingsKg / 1000;
  const displayTonnes = Math.max(baseTonnes - simulatedSavingsTonnes, 0);

  const donutData: [string, string | number][] = [['Category', 'CO2 (kg)']];
  if (userData.quizAnswers) {
    donutData.push(['Transport', calculateTransportCO2(userData.quizAnswers.transport, 10000)]);
    donutData.push(['Diet',      calculateDietCO2(userData.quizAnswers.diet)]);
    donutData.push(['Energy',   1000]);
    donutData.push(['Shopping', 600]);
    donutData.push(['Flights',  1275]);
  }

  const last7 = getLast7Days().reverse();
  const lineData: [string, string | number][] = [
    ['Day', 'CO2 (kg)'],
    ...last7.map(d => [d.dayName, d.totalCO2] as [string, string | number]),
  ];

  // Logic for smart banners
  let smartBanner = null;
  if (!dismissBanner) {
    if (!todayLog || todayLog.activities.length === 0) {
      smartBanner = { type: 'warning', message: "You haven't logged today — keep your streak alive!" };
    } else if (streak >= 3) {
      smartBanner = { type: 'success', message: `You're on a ${streak} day streak, don't break it!` };
    } else {
      // compare footprint up/down
      if (last7.length > 1) {
        const todayCO2 = last7[last7.length - 1].totalCO2;
        const yesterdayCO2 = last7[last7.length - 2].totalCO2;
        if (todayCO2 > yesterdayCO2 * 1.2 && yesterdayCO2 > 0) {
          smartBanner = { type: 'danger', message: "Your footprint is up vs yesterday. Can you offset it?" };
        }
      }
    }
  }

  return (
    <DashboardLayout
      displayTonnes={displayTonnes}
      simulatedSavingsTonnes={simulatedSavingsTonnes}
      donutData={donutData}
      lineData={lineData}
      goVegan={goVegan} setGoVegan={setGoVegan}
      takeBus={takeBus} setTakeBus={setTakeBus}
      hasQuizAnswers={!!userData.quizAnswers}
      smartBanner={smartBanner}
      onDismissBanner={() => setDismissBanner(true)}
    />
  );
}

function GuestDashboard({ goVegan, setGoVegan, takeBus, setTakeBus }: {
  goVegan: boolean; setGoVegan: (v: boolean) => void;
  takeBus: boolean; setTakeBus: (v: boolean) => void;
}) {
  let displayTonnes = DEMO_BASELINE;
  if (goVegan)  displayTonnes = Math.max(displayTonnes - 0.4, 0);
  if (takeBus)  displayTonnes = Math.max(displayTonnes - 0.12, 0);

  return (
    <DashboardLayout
      displayTonnes={displayTonnes}
      simulatedSavingsTonnes={DEMO_BASELINE - displayTonnes}
      donutData={DEMO_DONUT_DATA}
      lineData={DEMO_LINE_DATA}
      goVegan={goVegan} setGoVegan={setGoVegan}
      takeBus={takeBus} setTakeBus={setTakeBus}
      hasQuizAnswers={true}
    />
  );
}

interface LayoutProps {
  displayTonnes: number;
  simulatedSavingsTonnes: number;
  donutData: [string, string | number][];
  lineData: [string, string | number][];
  goVegan: boolean; setGoVegan: (v: boolean) => void;
  takeBus: boolean; setTakeBus: (v: boolean) => void;
  hasQuizAnswers: boolean;
  smartBanner?: { type: string, message: string } | null;
  onDismissBanner?: () => void;
}

function DashboardLayout({
  displayTonnes, simulatedSavingsTonnes,
  donutData, lineData,
  goVegan, setGoVegan, takeBus, setTakeBus,
  hasQuizAnswers,
  smartBanner,
  onDismissBanner
}: LayoutProps) {

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Section */}
      <div className="mb-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          {getMotivationalMessage(displayTonnes)}
        </p>
      </div>

      {/* Smart Banner */}
      {smartBanner && (
        <div className={`p-4 rounded-xl border flex items-center justify-between mb-4
          ${smartBanner.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' : 
            smartBanner.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 
            'bg-red-50 border-red-200 text-red-800'}`}
        >
          <div className="flex items-center gap-3 font-medium">
            <span>{smartBanner.type === 'warning' ? '⚠️' : smartBanner.type === 'success' ? '🔥' : '📈'}</span>
            {smartBanner.message}
          </div>
          {onDismissBanner && (
            <button onClick={onDismissBanner} className="text-current opacity-60 hover:opacity-100 p-1">
              ✖
            </button>
          )}
        </div>
      )}

      {/* Top row: 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Metric 1: Annual Footprint */}
        <div className="card flex flex-col justify-between border-l-4 border-l-primary">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Annual Footprint</h2>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-black text-gray-900">{displayTonnes.toFixed(1)}</span>
            <span className="text-lg font-medium text-gray-500">tonnes</span>
          </div>
          <p className="mt-4 text-sm text-primary font-medium">
            {simulatedSavingsTonnes > 0
              ? `↓ ${simulatedSavingsTonnes.toFixed(1)}t projected savings`
              : 'Based on onboarding profile'}
          </p>
        </div>

        {/* Metric 2: Benchmark (Takes up 2 columns) */}
        <div className="card md:col-span-2 flex flex-col justify-center">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Benchmark Comparison</h2>
          <ComparisonBar userTonnes={displayTonnes} />
        </div>

      </div>

      {/* Middle row: Charts (2 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">Footprint by Category</h2>
          {hasQuizAnswers
            ? <DonutChart data={donutData} />
            : <div className="h-64 flex items-center justify-center text-gray-400">No data available</div>
          }
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">7-Day Trend</h2>
          <LineChart data={lineData} />
        </div>
      </div>

      {/* Bottom row: What-if Simulator (Full width) */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">What-If Simulator</h2>
            <p className="text-sm text-gray-500">Toggle lifestyle changes to project your future emissions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Custom Toggle 1 */}
          <label className="flex items-center justify-between p-4 bg-[#F8FAF9] rounded-xl border border-gray-100 cursor-pointer hover:border-primary/30 transition-colors">
            <div>
              <div className="font-semibold text-gray-900">Switch to Vegan Diet</div>
              <div className="text-sm text-gray-500 mt-0.5">Huge impact on food emissions</div>
            </div>
            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${goVegan ? 'bg-primary' : 'bg-gray-200'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${goVegan ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
            {/* Hidden actual checkbox for accessibility if needed, or just handle state */}
            <input type="checkbox" className="sr-only" checked={goVegan} onChange={e => setGoVegan(e.target.checked)} />
          </label>

          {/* Custom Toggle 2 */}
          <label className="flex items-center justify-between p-4 bg-[#F8FAF9] rounded-xl border border-gray-100 cursor-pointer hover:border-primary/30 transition-colors">
            <div>
              <div className="font-semibold text-gray-900">Take Bus to Work</div>
              <div className="text-sm text-gray-500 mt-0.5">Instead of driving a car</div>
            </div>
            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${takeBus ? 'bg-primary' : 'bg-gray-200'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${takeBus ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
            <input type="checkbox" className="sr-only" checked={takeBus} onChange={e => setTakeBus(e.target.checked)} />
          </label>
        </div>
      </div>
    </div>
  );
}
