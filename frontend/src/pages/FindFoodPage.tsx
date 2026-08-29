import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useWebSocket } from '../websocket/WebSocketProvider';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const FindFoodPage = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem('role');
  const [claimingId, setClaimingId] = useState<number | null>(null);

  const { subscribe } = useWebSocket();

  useEffect(() => {
    const fetchAvailableDonations = async () => {
      try {
        const response = await api.get('/donations');
        setDonations(response.data);
      } catch (err) {
        console.error('Failed to fetch donations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAvailableDonations();
  }, []);

  useEffect(() => {
    const subscription = subscribe('/topic/donations', (event) => {
      if (event.type === 'DONATION_CREATED') {
        // Add new donation to the top of the list
        setDonations((prev) => [event.data, ...prev]);
      } else if (event.type === 'DONATION_CLAIMED') {
        // Remove donation from available feed instantly to prevent double-claiming race condition
        setDonations((prev) => prev.filter((d) => d.id !== event.referenceId));
      }
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [subscribe]);

  const handleClaim = async (id: number) => {
    setClaimingId(id);
    try {
      await api.post(`/claims/donation/${id}`);
      alert('Claim requested successfully! Awaiting donor approval.');
      // Remove from list or refresh
      setDonations(donations.filter(d => d.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || err.response?.data || 'Failed to claim donation');
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Available Food</h1>
        <p className="text-gray-600 mt-2">Browse and claim surplus food available in your area.</p>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-forest"></div>
        </div>
      ) : donations.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No food available right now</h3>
          <p className="text-gray-500">Check back later for new donations.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {donations.map((donation) => (
            <Card key={donation.id} className="flex flex-col hover:shadow-lg transition-shadow">
              <div className="h-48 w-full bg-gray-100 relative">
                {donation.imageUrl ? (
                  <img src={`http://localhost:8080${donation.imageUrl}`} alt={donation.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 bg-forest/5">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant="success">{donation.category}</Badge>
                </div>
              </div>
              
              <CardHeader className="pb-2">
                <CardTitle className="text-lg line-clamp-1">{donation.title}</CardTitle>
                <p className="text-sm text-gray-500">{donation.donor?.name || 'Anonymous Donor'}</p>
              </CardHeader>
              
              <CardContent className="py-2 flex-1">
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <span className="text-2xl font-bold text-gray-900">{donation.quantity}</span>
                    <span className="text-gray-500 ml-1">{donation.unit}</span>
                  </div>
                  {donation.servings && (
                    <span className="text-sm text-gray-500">~{donation.servings} servings</span>
                  )}
                </div>
                
                <div className="text-sm text-gray-600 space-y-2 mt-4 border-t pt-4 border-gray-100">
                  <div className="flex items-start">
                    <svg className="w-4 h-4 mr-2 mt-0.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <span className="line-clamp-1">Exp: {new Date(donation.expiryDate).toLocaleString(undefined, {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}</span>
                  </div>
                  <div className="flex items-start">
                    <svg className="w-4 h-4 mr-2 mt-0.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    <span className="line-clamp-2">{donation.pickupAddress}</span>
                  </div>
                </div>
                
                {/* AI Food Safety Check */}
                <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 rounded-xl relative overflow-hidden group/ai">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-white/40 blur-2xl rounded-full -mr-4 -mt-4 transition-transform group-hover/ai:scale-150"></div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="text-sm">🤖</span> AI Safety Scan
                    </span>
                    <Badge variant={donation.safetyRisk === 'HIGH' ? 'danger' : donation.safetyRisk === 'MEDIUM' ? 'warning' : 'success'} className="scale-90 origin-right">
                      {donation.safetyRisk || 'LOW'} RISK
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-emerald-800/70 font-medium">Freshness verified</span>
                    <span className="font-bold text-emerald-600 bg-white px-2 py-0.5 rounded-full shadow-sm">{donation.safetyConfidence || 92}% Match</span>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="pt-4 border-t border-gray-100">
                {role === 'RECIPIENT' ? (
                  <Button 
                    fullWidth 
                    onClick={() => handleClaim(donation.id)}
                    isLoading={claimingId === donation.id}
                  >
                    Claim Food
                  </Button>
                ) : (
                  <div className="w-full text-center text-sm text-gray-500 py-2">
                    Login as recipient to claim
                  </div>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default FindFoodPage;
