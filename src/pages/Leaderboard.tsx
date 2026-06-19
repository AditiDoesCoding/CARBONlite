import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useUserLogs } from '../hooks/useUserLogs';
// In a real app, this would use a public 'leaderboard' collection in Firestore

interface MockUser {
  id: string;
  name: string;
  co2: number;
  isCurrentUser: boolean;
}

export default function Leaderboard() {
  const { user } = useAuth();
  const { getMonthlyTotal } = useUserLogs();
  const [users, setUsers] = useState<MockUser[]>([]);

  useEffect(() => {
    // Generate mock leaderboard data
    const myTotal = getMonthlyTotal();
    const mockData: MockUser[] = [
      { id: '1', name: 'Arjun K.', co2: 85.5, isCurrentUser: false },
      { id: '2', name: 'Priya M.', co2: 102.3, isCurrentUser: false },
      { id: '3', name: 'Rahul D.', co2: 115.0, isCurrentUser: false },
      { id: '4', name: 'Sneha P.', co2: 130.8, isCurrentUser: false },
      { id: '5', name: 'Vikram S.', co2: 145.2, isCurrentUser: false },
      { id: '6', name: 'Ananya R.', co2: 156.9, isCurrentUser: false },
      { id: '7', name: 'Rohan T.', co2: 172.4, isCurrentUser: false },
    ];

    if (user) {
      mockData.push({
        id: user.uid,
        name: user.displayName ? `${user.displayName.split(' ')[0]} ${user.displayName.split(' ')[1]?.[0] || ''}.` : 'You',
        co2: myTotal > 0 ? myTotal : 150, // Default if no data
        isCurrentUser: true,
      });
    }

    // Sort by lowest CO2
    mockData.sort((a, b) => a.co2 - b.co2);
    setUsers(mockData);
  }, [user, getMonthlyTotal]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Community Leaderboard</h1>
        <p className="text-gray-500  mt-2">
          Ranked by lowest carbon footprint this month.
        </p>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="bg-gray-50  px-6 py-4 border-b  flex justify-between font-bold text-sm text-gray-500 uppercase tracking-wider">
          <div className="flex gap-12 w-full">
            <span className="w-8 text-center">Rank</span>
            <span className="flex-1">Carbon Saver</span>
          </div>
          <span className="text-right">CO2 (kg)</span>
        </div>

        <div className="divide-y divide-gray-100 ">
          {users.map((u, index) => {
            const rank = index + 1;
            const isTop3 = rank <= 3;
            
            return (
              <div 
                key={u.id} 
                className={`px-6 py-4 flex justify-between items-center transition-colors
                  ${u.isCurrentUser ? 'bg-primary/5 ' : 'hover:bg-gray-50 :bg-slate-800/30'}
                `}
              >
                <div className="flex gap-12 w-full items-center">
                  <div className="w-8 text-center font-black text-lg">
                    {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : <span className="text-gray-400">#{rank}</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-white
                      ${u.isCurrentUser ? 'bg-primary ring-2 ring-primary ring-offset-2 ' : 'bg-gray-300 '}
                    `}>
                      {u.name.charAt(0)}
                    </div>
                    <div>
                      <div className={`font-bold ${u.isCurrentUser ? 'text-primary' : ''}`}>
                        {u.name} {u.isCurrentUser && '(You)'}
                      </div>
                      {isTop3 && !u.isCurrentUser && (
                        <div className="text-xs text-amber-500 font-medium">Top Performer</div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-black text-lg ${u.isCurrentUser ? 'text-primary' : ''}`}>
                    {u.co2.toFixed(1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
