import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useWebSocket } from '../websocket/WebSocketProvider';
import { LiveRescueMap } from '../components/LiveRescueMap';
import { AnimatedCounter } from '../components/AnimatedCounter';

export const LiveOperationsPage = () => {
  const [stats, setStats] = useState({ mealsRescued: 0, ngosHelped: 0, activeVolunteers: 0 });
  const [activeRescues, setActiveRescues] = useState<any[]>([]);
  const { subscribe } = useWebSocket();

  const fetchLiveStats = async () => {
    try {
      const response = await api.get('/public/live-stats');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch live stats', err);
    }
  };

  const fetchActiveRescues = async () => {
    try {
      const response = await api.get('/public/active-rescues');
      setActiveRescues(response.data);
    } catch (err) {
      console.error('Failed to fetch active rescues', err);
    }
  };

  useEffect(() => {
    fetchLiveStats();
    fetchActiveRescues();
  }, []);

  useEffect(() => {
    // Listen for WebSocket events to update live feeds
    const sub = subscribe('/topic/events', (event: any) => {
      console.log('Live Operations received event:', event);
      fetchLiveStats();
      fetchActiveRescues();
    });
    return () => {
      if (sub) sub.unsubscribe();
    };
  }, [subscribe]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-gray-950 border-b border-gray-800 p-6 flex justify-between items-center shadow-md">
        <div>
          <Link to="/" className="text-2xl font-black text-white flex items-center gap-3 hover:text-gray-200 transition-colors">
            <span>FOODBRIDGE</span>
            <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
              LIVE OPS
            </span>
          </Link>
        </div>
        <div className="text-sm font-mono text-gray-400">
          SYSTEM STATUS: <span className="text-green-500 font-bold">ONLINE</span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row p-6 gap-6 overflow-hidden">
        
        {/* Left Sidebar - Stats & Feed */}
        <div className="w-full lg:w-1/3 flex flex-col gap-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-lg text-center flex flex-col justify-center">
              <div className="text-3xl font-black text-forest mb-1">
                <AnimatedCounter end={stats.mealsRescued} duration={2000} />
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Meals</div>
            </div>
            <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-lg text-center flex flex-col justify-center">
              <div className="text-3xl font-black text-warm mb-1">
                <AnimatedCounter end={stats.ngosHelped} duration={2000} />
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">NGOs</div>
            </div>
            <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-lg text-center flex flex-col justify-center">
              <div className="text-3xl font-black text-blue-500 mb-1">
                <AnimatedCounter end={stats.activeVolunteers} duration={2000} />
              </div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Vols</div>
            </div>
          </div>

          {/* Active Missions Feed */}
          <div className="flex-1 bg-gray-800 rounded-xl border border-gray-700 shadow-lg flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-700 bg-gray-850 flex justify-between items-center">
              <h2 className="font-bold text-lg text-white flex items-center gap-2">
                <span className="text-red-500 animate-pulse">🔴</span> ACTIVE MISSIONS
              </h2>
              <span className="bg-gray-700 text-xs px-2 py-1 rounded font-mono">{activeRescues.length}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeRescues.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">No active missions right now.</div>
              ) : (
                activeRescues.map((rescue) => (
                  <div key={rescue.id} className="bg-gray-900 rounded-lg p-4 border border-gray-700 hover:border-gray-500 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-white text-lg">{rescue.foodTitle}</div>
                      <div className="bg-gray-800 text-xs px-2 py-1 rounded text-gray-300 font-mono">#{rescue.id}</div>
                    </div>
                    
                    <div className="space-y-2 mt-3">
                      <div className="flex items-center text-sm">
                        <span className="w-6 text-center mr-2">🍱</span>
                        <span className="text-gray-400 truncate">{rescue.donorName}</span>
                      </div>
                      <div className="flex items-center text-sm pl-3 border-l-2 border-dashed border-gray-600 ml-1 py-1">
                        <span className="text-xs font-mono text-gray-500">route</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <span className="w-6 text-center mr-2">🏠</span>
                        <span className="text-gray-400 truncate">{rescue.ngoName}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-800 flex justify-between items-center">
                      <div className="flex items-center text-sm">
                        <span className="mr-2">🚚</span>
                        <span className={`font-medium ${rescue.status === 'ACCEPTED' ? 'text-blue-400' : 'text-gray-500'}`}>
                          {rescue.volunteerName}
                        </span>
                      </div>
                      <div className={`text-xs font-bold px-2 py-1 rounded 
                        ${rescue.status === 'AVAILABLE' ? 'bg-yellow-900/50 text-yellow-500' : 
                          rescue.status === 'ACCEPTED' ? 'bg-blue-900/50 text-blue-500' : 
                          'bg-green-900/50 text-green-500'}`}>
                        {rescue.status}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Content - Map */}
        <div className="w-full lg:w-2/3 h-[500px] lg:h-auto bg-gray-800 rounded-xl border border-gray-700 p-2 shadow-lg relative">
          {/* Overlay scanning effect for the "operations center" vibe */}
          <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden rounded-xl">
            <div className="w-full h-1 bg-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.5)] animate-[scan_4s_linear_infinite]"></div>
          </div>
          
          <LiveRescueMap rescues={activeRescues} />
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(1000px); }
        }
      `}</style>
    </div>
  );
};
export default LiveOperationsPage;
