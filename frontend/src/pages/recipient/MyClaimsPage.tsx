import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import LiveMap from '../../components/ui/LiveMap';
import { wsService } from '../../services/websocketService';
import { useWebSocket } from '../../websocket/WebSocketProvider';
import { ChatBox } from '../../components/chat/ChatBox';
import { authService } from '../../services/authService';
import { pickupService } from '../../services/pickupService';

const MyClaimsPage = () => {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [volunteerLocations, setVolunteerLocations] = useState<Record<string, {lat: number, lng: number}>>({});
  const [pickupTasks, setPickupTasks] = useState<Record<number, any>>({});
  const [activeChat, setActiveChat] = useState<{donationId: number, partnerId: number} | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user && user.id) {
      setCurrentUserId(user.id);
    } else {
      api.get('/users/me')
        .then(res => {
          setCurrentUserId(res.data.id);
          localStorage.setItem('user', JSON.stringify(res.data));
        })
        .catch(console.error);
    }
  }, []);

  const fetchClaims = async () => {
    try {
      const response = await api.get('/claims/my');
      setClaims(response.data);
      
      // Fetch PickupTasks for donations that have a volunteer assigned
      response.data.forEach(async (claim: any) => {
        if (['PICKUP_ASSIGNED', 'COLLECTED', 'DROPPED_OFF'].includes(claim.donation?.status)) {
          try {
            const taskRes = await api.get(`/pickups/donation/${claim.donation.id}`);
            setPickupTasks(prev => ({...prev, [claim.donation.id]: taskRes.data}));
          } catch (e) {
            console.error("Failed to fetch pickup task for donation", claim.donation.id);
          }
        }
      });
    } catch (err) {
      console.error('Failed to fetch claims', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReceipt = async (claimId: number) => {
    try {
      await api.put(`/claims/${claimId}/confirm-receipt`);
      alert('Delivery confirmed! Thank you.');
      fetchClaims();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to confirm receipt');
    }
  };

  useEffect(() => {
    fetchClaims();
    const subscription = subscribe('/topic/events', () => {
      fetchClaims();
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [subscribe]);

  useEffect(() => {
    // Subscribe to each approved/completed claim's donation ID
    const subscriptions: any[] = [];
    
    claims.filter(c => c.status === 'APPROVED' || c.status === 'COMPLETED').forEach(claim => {
      if (claim.donation && claim.donation.id) {
        const sub = wsService.subscribe(`/topic/location/${claim.donation.id}`, (msg) => {
          setVolunteerLocations(prev => ({
            ...prev,
            [claim.id]: { lat: msg.latitude, lng: msg.longitude }
          }));
        });
        if (sub) subscriptions.push(sub);
      }
    });

    return () => {
      subscriptions.forEach(sub => {
        if (sub && typeof sub.unsubscribe === 'function') sub.unsubscribe();
      });
    };
  }, [claims]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Claims</h1>
          <p className="text-gray-600">Track the status of your claimed donations</p>
        </div>
        <Button variant="outline" onClick={fetchClaims} className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          Refresh Live State
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading your claims...</div>
      ) : claims.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-gray-500 mb-4">You don't have any claims yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {claims.map((claim) => (
            <Card key={claim.id}>
              <CardContent className="p-6 flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{claim.donation?.title}</h3>
                      <p className="text-sm text-gray-500">From: {claim.donation?.donor?.name}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={
                        claim.status === 'APPROVED' ? 'success' :
                        claim.status === 'REJECTED' ? 'danger' :
                        claim.status === 'COMPLETED' ? 'info' : 'warning'
                      }>
                        Claim: {claim.status}
                      </Badge>
                      <Badge variant="default">Donation: {claim.donation?.status}</Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-gray-50 p-4 rounded-lg">
                    <div>
                      <div className="text-gray-500 mb-1">Quantity</div>
                      <div className="font-medium">{claim.donation?.quantity} {claim.donation?.unit}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 mb-1">Requested At</div>
                      <div className="font-medium">{new Date(claim.requestedAt).toLocaleDateString()}</div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-gray-500 mb-1">Pickup Location</div>
                      <div className="font-medium line-clamp-2">{claim.donation?.pickupAddress}</div>

                    </div>
                  </div>
                  

                  {(claim.status === 'APPROVED' || claim.status === 'PENDING') && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div>
                        <h4 className="font-bold text-green-900">Have questions about the donation?</h4>
                        <p className="text-sm text-green-700">Chat with the donor directly.</p>
                      </div>
                      <button
                        onClick={() => setActiveChat({ donationId: claim.donation.id, partnerId: claim.donation.donor.id })}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all shrink-0 cursor-pointer"
                      >
                        Chat with Donor
                      </button>
                    </div>
                  )}

                  {claim.donation?.status === 'DROPPED_OFF' && claim.status !== 'COMPLETED' && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div>
                        <h4 className="font-bold text-blue-900">Food Dropped Off!</h4>
                        <p className="text-sm text-blue-700">The volunteer has delivered the food. Please confirm receipt to complete the delivery.</p>
                      </div>
                      <button
                        onClick={() => handleConfirmReceipt(claim.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all shrink-0 cursor-pointer"
                      >
                        Confirm Receipt
                      </button>
                    </div>
                  )}
                  
                  {volunteerLocations[claim.id] && (
                    <div className="mt-4 border-t pt-4">
                      <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse mr-2"></span>
                        Live Volunteer Tracking
                      </h4>
                      <div className="h-48 w-full rounded-lg overflow-hidden border shadow-sm">
                        <LiveMap 
                          volunteerLat={volunteerLocations[claim.id].lat} 
                          volunteerLng={volunteerLocations[claim.id].lng} 
                          showVolunteer={true} 
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeChat && currentUserId && (
        <ChatBox
          currentUserId={currentUserId}
          partnerId={activeChat.partnerId}
          donationId={activeChat.donationId}
          onClose={() => setActiveChat(null)}
        />
      )}
    </div>
  );
};

export default MyClaimsPage;
