import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VolunteerLeaderboard } from '../../components/VolunteerLeaderboard';
import { useWebSocket } from '../../websocket/WebSocketProvider';
import api from '../../api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const VolunteerDashboard = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { subscribe } = useWebSocket();

  const fetchTasks = async () => {
    try {
      const response = await api.get('/pickups/my');
      setTasks(response.data);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    const subscription = subscribe('/topic/events', () => {
      fetchTasks();
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [subscribe]);

  const activeTasks = tasks.filter(t => ['ACCEPTED', 'COLLECTED'].includes(t.status)).length;
  const completedTasks = tasks.filter(t => t.status === 'DELIVERED').length;
  const mealsDelivered = tasks
    .filter(t => t.status === 'DELIVERED')
    .reduce((acc, curr) => {
      if (curr.donation?.servings) return acc + curr.donation.servings;
      
      const qty = curr.donation?.quantity || 0;
      const estimatedServings = ['kg', 'liters'].includes(curr.donation?.unit?.toLowerCase()) ? qty * 2 : qty;
      return acc + estimatedServings;
    }, 0);

  const totalKgRescued = tasks
    .filter(t => t.status === 'DELIVERED')
    .reduce((acc, curr) => {
      const qty = curr.donation?.quantity || 0;
      const weightInKg = ['kg', 'liters'].includes(curr.donation?.unit?.toLowerCase()) ? qty : qty * 0.5;
      return acc + weightInKg;
    }, 0);
  
  const co2Saved = Math.round(totalKgRescued * 2.5);

  return (
    <div className="space-y-8 pb-10 min-h-screen bg-fuchsia-50/40 -m-6 p-6">
      {/* Hero Banner Section */}
      <div className="hero-banner h-64 md:h-80 w-full flex items-center p-8 md:p-12 rounded-3xl shadow-[0_10px_30px_rgba(147,51,234,0.15)] relative overflow-hidden" 
           style={{ backgroundImage: "url('/images/dashboard-volunteer.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-r from-purple-950/90 via-purple-900/80 to-purple-800/40"></div>
        <div className="relative z-10 max-w-2xl text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 animate-float text-white drop-shadow-md">Hi, Food Hero!</h1>
          <p className="text-lg md:text-xl text-purple-100 font-medium drop-shadow-sm">Your wheels are saving meals. Pick up surplus food and deliver hope today.</p>
          <div className="mt-8 flex gap-4">
            <Link to="/volunteer/tasks">
              <Button className="bg-gradient-to-r from-purple-600 to-fuchsia-500 hover:from-purple-700 hover:to-fuchsia-600 text-white border-0 shadow-[0_8px_20px_rgba(168,85,247,0.4)] px-8 py-6 rounded-2xl text-lg font-bold hover:-translate-y-1 transition-all duration-300">
                🚀 Find Available Pickups
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        <Card className="bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            <div className="text-sm font-bold text-purple-700 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-600"></span> Active Missions
            </div>
            <div className="mt-2 text-5xl xl:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-purple-600 to-fuchsia-600">{activeTasks}</div>
            <p className="text-slate-500 mt-4 font-medium text-sm">Ongoing deliveries</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            <div className="text-sm font-bold text-emerald-700 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Missions Completed
            </div>
            <div className="mt-2 text-5xl xl:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-emerald-500 to-emerald-700">{completedTasks}</div>
            <p className="text-slate-500 mt-4 font-medium text-sm">Successfully dropped off</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-emerald-600 to-teal-700 border-0 shadow-lg hover:shadow-[0_15px_30px_rgba(16,185,129,0.3)] hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
            <div className="absolute top-10 right-10 w-20 h-20 bg-white/10 rounded-full -z-10 blur-xl"></div>
            <div className="text-sm font-bold text-teal-100 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white"></span> Meals Delivered
            </div>
            <div className="mt-2 text-5xl xl:text-6xl font-extrabold text-white">{mealsDelivered}</div>
            <p className="text-teal-100 mt-4 font-medium text-sm">People fed thanks to you</p>
          </CardContent>
        </Card>

        {/* New Carbon Footprint Card */}
        <Card className="bg-gradient-to-br from-teal-500 to-emerald-600 border-0 shadow-lg hover:shadow-[0_15px_30px_rgba(16,185,129,0.3)] hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
            <div className="absolute top-4 right-6 text-4xl opacity-20 transform group-hover:rotate-12 transition-transform duration-500">🌳</div>
            <div className="text-sm font-bold text-teal-100 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span> CO₂ Saved
            </div>
            <div className="mt-2 text-4xl xl:text-5xl font-extrabold text-white flex items-baseline gap-2">
              {co2Saved} <span className="text-lg xl:text-xl text-teal-100 font-medium">kg</span>
            </div>
            <p className="text-teal-100 mt-4 font-medium text-sm">Emissions prevented</p>
          </CardContent>
        </Card>
      </div>

      <VolunteerLeaderboard />

      <div className="mt-12 flex justify-between items-center mb-6 px-2">
        <h2 className="text-2xl font-bold text-slate-800">My Active Missions</h2>
        <Link to="/volunteer/my-tasks" className="text-sm font-bold text-purple-600 hover:text-purple-800 bg-purple-100 px-4 py-2 rounded-full transition-colors">
          View all missions &rarr;
        </Link>
      </div>

      <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
        <div className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-purple-600 font-medium flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
              Loading your missions...
            </div>
          ) : tasks.filter(t => ['ACCEPTED', 'COLLECTED'].includes(t.status)).length === 0 ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center">
              <div className="text-6xl mb-4 opacity-50">🚚</div>
              <p className="mb-6 text-lg">You have no active missions right now.</p>
              <Link to="/volunteer/tasks">
                <Button className="bg-purple-100 hover:bg-purple-200 text-purple-700 border-0 rounded-xl px-6 py-2 font-bold shadow-sm transition-colors">Browse Available Missions</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tasks.filter(t => ['ACCEPTED', 'COLLECTED'].includes(t.status)).map((task) => (
                <div key={task.id} className="p-6 flex justify-between items-center bg-white hover:bg-purple-50/50 transition-colors group">
                  <div className="flex gap-6 items-center">
                    <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center text-2xl shadow-sm border border-purple-200">
                      📍
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg mb-1">{task.donation?.title}</h4>
                      <p className="text-sm text-slate-500 font-medium flex items-center gap-1">
                        <span className="text-purple-400">Pickup:</span> {task.pickupAddress}
                      </p>
                      <div className="mt-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                          task.status === 'COLLECTED' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {task.status === 'COLLECTED' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2"></span>}
                          {task.status === 'ACCEPTED' && <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-2"></span>}
                          {task.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link to="/volunteer/my-tasks">
                    <Button className="bg-white border-2 border-purple-200 text-purple-700 hover:bg-purple-600 hover:text-white hover:border-purple-600 rounded-xl font-bold shadow-sm transition-all px-6">Manage</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default VolunteerDashboard;
