import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationService } from '../../services/donationService';
import api from '../../api/axios';
import { useWebSocket } from '../../websocket/WebSocketProvider';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const DonorDashboard = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const { subscribe } = useWebSocket();

  const fetchDonations = async () => {
    try {
      const data = await donationService.getMyDonations();
      setDonations(data);
      
      let pendingCount = 0;
      for (const donation of data) {
        if (donation.status === 'AVAILABLE') {
          try {
            const claims = await api.get(`/claims/donation/${donation.id}`);
            pendingCount += claims.data.filter((c: any) => c.status === 'PENDING').length;
          } catch (e) {
            // ignore
          }
        }
      }
      setPendingRequestsCount(pendingCount);
    } catch (err) {
      console.error('Failed to fetch donations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  useEffect(() => {
    const sub1 = subscribe('/topic/events', () => {
      fetchDonations();
    });
    const sub2 = subscribe('/topic/donations', () => {
      fetchDonations();
    });

    return () => {
      if (sub1) sub1.unsubscribe();
      if (sub2) sub2.unsubscribe();
    };
  }, [subscribe]);

  const activeDonations = donations.filter(d => ['AVAILABLE', 'RESERVED', 'PICKUP_ASSIGNED', 'COLLECTED'].includes(d.status)).length;
  const pendingRequests = pendingRequestsCount;
  const completedDonations = donations.filter(d => ['DELIVERED', 'DROPPED_OFF'].includes(d.status)).length;
  const mealsRescued = donations
    .filter(d => ['DELIVERED', 'DROPPED_OFF'].includes(d.status))
    .reduce((acc, curr) => {
      if (curr.servings) return acc + curr.servings;
      // Fallback: Estimate servings from quantity if not provided
      const qty = curr.quantity || 0;
      const estimatedServings = ['kg', 'liters'].includes(curr.unit?.toLowerCase()) ? qty * 2 : qty;
      return acc + estimatedServings;
    }, 0);
    
  const totalKgRescued = donations
    .filter(d => ['DELIVERED', 'DROPPED_OFF'].includes(d.status))
    .reduce((acc, curr) => {
      const qty = curr.quantity || 0;
      // If unit is kg/liters use as is, else assume 0.5kg per portion/box/item
      const weightInKg = ['kg', 'liters'].includes(curr.unit?.toLowerCase()) ? qty : qty * 0.5;
      return acc + weightInKg;
    }, 0);
  
  const co2Saved = Math.round(totalKgRescued * 2.5);

  return (
    <div className="space-y-8 pb-10 min-h-screen bg-orange-50/30 -m-6 p-6">
      {/* Hero Banner Section */}
      <div className="hero-banner h-64 md:h-80 w-full flex items-center p-8 md:p-12 shadow-[0_10px_30px_rgba(245,158,11,0.15)] rounded-3xl overflow-hidden relative" 
           style={{ backgroundImage: "url('/images/dashboard-banner.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-r from-stone-900/90 via-stone-900/70 to-transparent"></div>
        <div className="relative z-10 max-w-2xl text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 animate-float text-white drop-shadow-md">Welcome back, Partner!</h1>
          <p className="text-lg md:text-xl text-amber-50 font-medium drop-shadow-sm">Your surplus food is creating smiles across the city. Ready to rescue more meals today?</p>
          <div className="mt-8 flex gap-4">
            <Link to="/donor/donations/new">
              <Button className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-0 shadow-[0_8px_20px_rgba(245,158,11,0.4)] px-8 py-6 rounded-2xl text-lg font-bold hover:-translate-y-1 transition-all duration-300">
                + Add Surplus Food
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        <Card className="bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            <div className="text-sm font-bold text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Total Donations
            </div>
            <div className="mt-2 text-5xl xl:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-amber-500 to-orange-600">{donations.length}</div>
            <p className="text-slate-500 mt-4 font-medium text-sm">Active & completed</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            <div className="text-sm font-bold text-emerald-700 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active Pickups
            </div>
            <div className="mt-2 text-5xl xl:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-emerald-500 to-emerald-700">{activeDonations}</div>
            <p className="text-slate-500 mt-4 font-medium text-sm">Assigned to volunteers</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 border-0 shadow-lg hover:shadow-[0_15px_30px_rgba(245,158,11,0.3)] hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group">
          <CardContent className="p-6 xl:p-8 relative">
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
            <div className="absolute top-10 right-10 w-20 h-20 bg-white/10 rounded-full -z-10 blur-xl"></div>
            <div className="text-sm font-bold text-orange-100 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white"></span> Meals Rescued
            </div>
            <div className="mt-2 text-5xl xl:text-6xl font-extrabold text-white">
              {mealsRescued} <span className="text-2xl text-orange-200 font-medium">meals</span>
            </div>
            <p className="text-orange-100 mt-4 font-medium text-sm">Saved from waste</p>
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

      <div className="mt-12">
        <div className="flex justify-between items-center mb-6 px-2">
          <h2 className="text-2xl font-bold text-slate-800">Recent Donations</h2>
          <Link to="/donor/donations" className="text-sm font-bold text-amber-600 hover:text-orange-700 bg-amber-50 px-4 py-2 rounded-full transition-colors">
            View all donations &rarr;
          </Link>
        </div>
      </div>

      <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-amber-600 font-medium flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
              Loading your donations...
            </div>
          ) : donations.length === 0 ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center">
              <div className="text-6xl mb-4 opacity-50">🍱</div>
              <p className="mb-6 text-lg">No donations listed yet.</p>
              <Link to="/donor/donations/new">
                <Button className="bg-amber-100 hover:bg-amber-200 text-amber-700 border-0 rounded-xl px-6 py-2 font-bold shadow-sm transition-colors">Create your first donation</Button>
              </Link>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-slate-100">
                  <th className="px-8 py-5">Food Item</th>
                  <th className="px-8 py-5">Category</th>
                  <th className="px-8 py-5">Quantity</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donations.slice(0, 5).map((donation) => (
                  <tr key={donation.id} className="hover:bg-amber-50/30 transition-colors group">
                    <td className="px-8 py-5 font-bold text-slate-800">{donation.title}</td>
                    <td className="px-8 py-5 text-slate-500 text-sm font-medium">{donation.category}</td>
                    <td className="px-8 py-5 text-slate-600 text-sm font-semibold">{donation.quantity} {donation.unit}</td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        donation.status === 'AVAILABLE' ? 'bg-amber-100 text-amber-700' :
                        donation.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' : 
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {donation.status === 'AVAILABLE' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-2"></span>}
                        {donation.status === 'DELIVERED' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2"></span>}
                        {donation.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-slate-400 text-sm font-medium text-right">
                      {new Date(donation.createdAt).toLocaleDateString()}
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

export default DonorDashboard;
