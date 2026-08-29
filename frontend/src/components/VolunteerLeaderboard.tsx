import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';

interface LeaderboardEntry {
  name: string;
  points: number;
  level: number;
  completedDeliveries: number;
}

export const VolunteerLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myImpact, setMyImpact] = useState<LeaderboardEntry | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lbRes, impactRes] = await Promise.all([
          api.get('/gamification/leaderboard'),
          api.get('/gamification/my-impact')
        ]);
        setLeaderboard(lbRes.data);
        setMyImpact(impactRes.data);
      } catch (err) {
        console.error('Failed to fetch gamification data', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
      {/* Your Impact */}
      <Card className="interactive-card bg-gradient-to-br from-indigo-50 to-blue-50 border-blue-100">
        <CardHeader>
          <CardTitle className="text-blue-900 flex items-center">
            <span className="mr-2">⭐</span> YOUR IMPACT
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 mb-6">
            <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex flex-col items-center justify-center shadow-lg border-4 border-white">
              <span className="text-xs uppercase tracking-widest font-bold opacity-80">Level</span>
              <span className="text-4xl font-black">{myImpact?.level || 1}</span>
            </div>
            <div>
              <h4 className="text-3xl font-extrabold text-blue-900">{myImpact?.points || 0}</h4>
              <p className="text-sm font-bold text-blue-700 uppercase tracking-wider">Total Points</p>
            </div>
          </div>
          
          <div className="bg-white/60 rounded-xl p-4 border border-blue-100">
            <h5 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Achievements</h5>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center text-sm font-medium text-gray-700">
                <span className="mr-2">🚚</span> {myImpact?.completedDeliveries || 0} Pickups
              </div>
              <div className="flex items-center text-sm font-medium text-gray-700">
                <span className="mr-2">🥇</span> First Rescue
              </div>
              {/* Fake achievements for hackathon feel */}
              {myImpact && myImpact.completedDeliveries >= 5 && (
                <div className="flex items-center text-sm font-medium text-gray-700">
                  <span className="mr-2">🔥</span> Fast Deliverer
                </div>
              )}
              {myImpact && myImpact.completedDeliveries >= 10 && (
                <div className="flex items-center text-sm font-medium text-gray-700">
                  <span className="mr-2">🌟</span> Community Hero
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card className="interactive-card border-amber-100">
        <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100/50">
          <CardTitle className="text-amber-900 flex items-center">
            <span className="mr-2">🏆</span> TOP RESCUERS
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-gray-100">
            {leaderboard.length === 0 ? (
              <li className="p-6 text-center text-gray-500">No data yet. Be the first to rescue!</li>
            ) : (
              leaderboard.map((entry, idx) => (
                <li key={idx} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                      ${idx === 0 ? 'bg-yellow-400 text-yellow-900' : 
                        idx === 1 ? 'bg-gray-300 text-gray-800' : 
                        idx === 2 ? 'bg-orange-300 text-orange-900' : 
                        'bg-gray-100 text-gray-600'}`}>
                      {idx + 1}
                    </div>
                    <div>
                      <h5 className="font-bold text-gray-900">{entry.name}</h5>
                      <p className="text-xs text-gray-500">{entry.completedDeliveries} rescues</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-forest">{entry.points} pts</div>
                    <div className="text-xs font-bold text-gray-400 uppercase">Lvl {entry.level}</div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
