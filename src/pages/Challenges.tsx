import { useState } from 'react';
import { CHALLENGE_DEFINITIONS } from '../utils/constants';
import { ProgressRing } from '../components/ProgressRing';
import { generateChallenge } from '../utils/geminiService';
import { useUserData } from '../hooks/useUserData';

export default function Challenges() {
  const { userData } = useUserData();
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({});
  
  const [customChallenge, setCustomChallenge] = useState<any>(null);
  const [generating, setGenerating] = useState(false);

  const handleCheckIn = (id: string) => {
    if (activeChallengeId !== id) {
      setActiveChallengeId(id);
      if (!progress[id]) setProgress({ ...progress, [id]: 1 });
      return;
    }
    
    const current = progress[id] || 0;
    const def = CHALLENGE_DEFINITIONS.find(c => c.id === id) || customChallenge;
    const max = def ? def.durationDays : 30;
    
    if (current < max) {
      setProgress({ ...progress, [id]: current + 1 });
    }
  };

  const handleGenerateCustom = async () => {
    if (!userData) return;
    setGenerating(true);
    try {
      // Find worst category from baseline answers
      let worstCategory = 'transport';
      // Call Gemini
      const challenge = await generateChallenge(worstCategory, "High transport emissions");
      setCustomChallenge({
        id: 'custom_ai',
        ...challenge
      });
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Habit Challenges</h1>
        <p className="text-gray-500  mt-1">
          Build sustainable habits over 30 days.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {CHALLENGE_DEFINITIONS.map(challenge => {
          const isActive = activeChallengeId === challenge.id;
          const daysCompleted = progress[challenge.id] || 0;
          const pct = (daysCompleted / challenge.durationDays) * 100;
          const co2Saved = daysCompleted * challenge.co2SavingPerDay;

          return (
            <div key={challenge.id} className={`card border-2 transition-all duration-300 ${isActive ? 'border-primary shadow-lg ring-4 ring-primary/10' : 'border-transparent'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">
                    {challenge.category === 'diet' ? '🥗' :
                     challenge.category === 'transport' ? '🚶' :
                     challenge.category === 'shopping' ? '🛍️' : '💡'}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">{challenge.title}</h3>
                    <p className="text-sm text-gray-500 ">{challenge.description}</p>
                  </div>
                </div>
                {isActive && <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded uppercase">Active</span>}
              </div>

              <div className="flex items-center justify-between bg-gray-50  rounded-xl p-4 mt-4">
                <div>
                  <div className="text-2xl font-black text-primary">{daysCompleted} / {challenge.durationDays}</div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Days Completed</div>
                  <div className="mt-2 text-sm font-medium text-green-600 ">
                    Saved ~{co2Saved.toFixed(1)} kg CO2
                  </div>
                </div>
                
                <div className="flex flex-col items-center gap-3">
                  <ProgressRing radius={35} stroke={6} progress={pct} />
                  <button 
                    onClick={() => handleCheckIn(challenge.id)}
                    className={isActive ? 'btn-primary py-1 px-4 text-sm' : 'btn-secondary py-1 px-4 text-sm'}
                  >
                    {isActive ? (daysCompleted >= challenge.durationDays ? 'Completed!' : 'Check In Today') : 'Start Challenge'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Custom AI Challenge Block */}
        <div className="card bg-gradient-to-br from-indigo-50 to-purple-50   border border-indigo-200 ">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🤖</span>
            <h3 className="text-xl font-bold text-indigo-900 ">AI Generated Challenge</h3>
          </div>
          
          {customChallenge ? (
            <div>
              <p className="font-bold text-lg mb-1">{customChallenge.title}</p>
              <p className="text-sm text-gray-500  mb-4">{customChallenge.description}</p>
              <button 
                onClick={() => handleCheckIn(customChallenge.id)}
                className="btn-primary w-full bg-indigo-600 hover:bg-indigo-700"
              >
                {activeChallengeId === customChallenge.id ? 'Check In Today' : 'Start AI Challenge'}
              </button>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-gray-500  mb-4">
                Gemini can analyze your weak spots and create a custom 30-day challenge just for you.
              </p>
              <button 
                onClick={handleGenerateCustom}
                disabled={generating}
                className="btn-primary bg-indigo-600 hover:bg-indigo-700 w-full"
              >
                {generating ? 'Analyzing data...' : 'Generate Custom Challenge'}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
