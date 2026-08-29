import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWebSocket } from '../../websocket/WebSocketProvider';
import api from '../../api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const RecipientDashboard = () => {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { subscribe } = useWebSocket();

  const fetchClaims = async () => {
    try {
      const response = await api.get('/claims/my');
      setClaims(response.data);
    } catch (err) {
      console.error('Failed to fetch claims', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  useEffect(() => {
    const subscription = subscribe('/topic/events', () => {
      fetchClaims();
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [subscribe]);

  const activeClaims = claims.filter(c => ['PENDING', 'APPROVED'].includes(c.status)).length;
  const completedClaims = claims.filter(c => c.status === 'COMPLETED' || c.donation?.status === 'DELIVERED').length;

  return (
    <div className="space-y-8 pb-10 min-h-screen bg-slate-50/50 -m-6 p-6">
      {/* Hero Banner Section */}
      <div className="hero-banner h-64 md:h-80 w-full flex items-center p-8 md:p-12 rounded-3xl shadow-[0_10px_30px_rgba(30,58,138,0.1)] relative overflow-hidden" 
           style={{ backgroundImage: "url('/images/dashboard-ngo.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-blue-900/80 to-blue-900/40"></div>
        <div className="relative z-10 max-w-2xl text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 animate-float text-white drop-shadow-md">Hello, Community Partner!</h1>
          <p className="text-lg md:text-xl text-blue-100 font-medium drop-shadow-sm">Connect with donors and bring fresh food to those who need it most in your community.</p>
          <div className="mt-8 flex gap-4">
            <Link to="/find-food">
              <Button className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white border-0 shadow-[0_8px_20px_rgba(37,99,235,0.4)] px-8 py-6 rounded-2xl text-lg font-bold hover:-translate-y-1 transition-all duration-300">
                🔍 Find Available Food
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            <div className="text-sm font-bold text-blue-700 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span> Total Food Requests
            </div>
            <div className="mt-2 text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-blue-800">{claims.length}</div>
            <p className="text-slate-500 mt-4 font-medium text-sm">All time coordination efforts</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            <div className="text-sm font-bold text-emerald-700 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active Missions
            </div>
            <div className="mt-2 text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-emerald-500 to-emerald-700">{activeClaims}</div>
            <p className="text-slate-500 mt-4 font-medium text-sm">Pending or approved rescues</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-emerald-600 to-emerald-800 border-0 shadow-lg hover:shadow-[0_15px_30px_rgba(5,150,105,0.3)] hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-8 relative">
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
            <div className="absolute top-10 right-10 w-20 h-20 bg-white/10 rounded-full -z-10 blur-xl"></div>
            <div className="text-sm font-bold text-emerald-100 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white"></span> Successful Distribution
            </div>
            <div className="mt-2 text-6xl font-extrabold text-white">{completedClaims}</div>
            <p className="text-emerald-100 mt-4 font-medium text-sm">Successfully received food</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 flex justify-between items-center mb-6 px-2">
        <h2 className="text-2xl font-bold text-slate-800">Recent Food Requests</h2>
        <Link to="/recipient/claims" className="text-sm font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-full transition-colors">
          View all requests &rarr;
        </Link>
      </div>

      <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-blue-600 font-medium flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              Loading your requests...
            </div>
          ) : claims.length === 0 ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center">
              <div className="text-6xl mb-4 opacity-50">🤝</div>
              <p className="mb-6 text-lg">No food requests made yet.</p>
              <Link to="/find-food">
                <Button className="bg-blue-100 hover:bg-blue-200 text-blue-700 border-0 rounded-xl px-6 py-2 font-bold shadow-sm transition-colors">Browse Available Food</Button>
              </Link>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-slate-100">
                  <th className="px-8 py-5">Food Item</th>
                  <th className="px-8 py-5">Donor</th>
                  <th className="px-8 py-5">Coordination Status</th>
                  <th className="px-8 py-5">Mission Status</th>
                  <th className="px-8 py-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.slice(0, 5).map((claim) => (
                  <tr key={claim.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-8 py-5 font-bold text-slate-800">{claim.donation?.title}</td>
                    <td className="px-8 py-5 text-slate-600 text-sm font-medium">{claim.donation?.donor?.name}</td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        claim.status === 'APPROVED' || claim.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                        claim.status === 'REJECTED' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {(claim.status === 'APPROVED' || claim.status === 'COMPLETED') && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2"></span>}
                        {claim.status === 'REJECTED' && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-2"></span>}
                        {claim.status === 'PENDING' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2"></span>}
                        {claim.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-slate-500 text-sm font-semibold">{claim.donation?.status}</td>
                    <td className="px-8 py-5 text-slate-400 text-sm font-medium text-right">
                      {new Date(claim.requestedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
};

export default RecipientDashboard;
