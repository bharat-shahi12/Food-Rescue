import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SmartNgoRecommendations } from '../../components/SmartNgoRecommendations';
import { FoodRiskCard } from '../../components/FoodRiskCard';
import { LiveRescueTimeline } from '../../components/LiveRescueTimeline';
import api from '../../api/axios';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ChatBox } from '../../components/chat/ChatBox';
import { authService } from '../../services/authService';
import { pickupService } from '../../services/pickupService';

const MyDonationsPage = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState<{donationId: number, partnerId: number} | null>(null);
  const currentUser = authService.getCurrentUser();

  const fetchDonations = async () => {
    try {
      const response = await api.get('/donations/my');
      setDonations(response.data);
    } catch (err) { console.error(err);
      console.error('Failed to fetch donations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to cancel this donation?')) {
      try {
        await api.delete(`/donations/${id}`);
        fetchDonations();
      } catch (err) { console.error(err);
        alert('Failed to cancel donation');
      }
    }
  };

  const handleOpenChat = async (donationId: number) => {
    try {
      const response = await api.get(`/claims/donation/${donationId}`);
      if (response.data && response.data.length > 0) {
        // Find approved claim or fallback to the first claim
        const claim = response.data.find((c: any) => c.status === 'APPROVED') || response.data[0];
        if (claim && claim.recipient) {
          setActiveChat({ donationId, partnerId: claim.recipient.id });
        }
      }
    } catch (err) {
      console.error('Failed to fetch claims for chat', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Donations</h1>
          <p className="text-gray-600">Manage all your listed food donations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchDonations} className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            Refresh Live State
          </Button>
          <Link to="/donor/donations/new">
            <Button>+ Donate Food</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading your donations...</div>
      ) : donations.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-gray-500 mb-4">You don't have any donations yet.</p>
            <Link to="/donor/donations/new">
              <Button>Create First Donation</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {donations.map((donation) => (
            <Card key={donation.id} className="flex flex-col">
              {donation.imageUrl && (
                <div className="h-48 w-full bg-gray-200 object-cover overflow-hidden">
                  <img src={`http://localhost:8080${donation.imageUrl}`} alt={donation.title} className="w-full h-full object-cover" />
                </div>
              )}
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg line-clamp-1">{donation.title}</CardTitle>
                  <Badge variant={
                    donation.status === 'AVAILABLE' ? 'success' :
                    donation.status === 'DELIVERED' ? 'info' : 'warning'
                  }>
                    {donation.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mt-1">{donation.category} • {donation.quantity} {donation.unit}</p>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-gray-600 text-sm line-clamp-2 mb-4">{donation.description || 'No description provided.'}</p>
                
                <div className="text-sm space-y-2">
                  <div className="flex items-center text-gray-500">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    Expires: {new Date(donation.expiryDate).toLocaleString()}
                  </div>
                  <div className="flex items-center text-gray-500">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    <span className="truncate">{donation.pickupAddress}</span>
                  </div>
                </div>

                {donation.status === 'AVAILABLE' && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <FoodRiskCard donationId={donation.id} />
                    <SmartNgoRecommendations donationId={donation.id} />
                  </div>
                )}
                <div className="mt-4 pt-4 border-t border-gray-100">
                   <LiveRescueTimeline status={donation.status} />
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50 flex justify-end gap-2">
                {donation.status === 'AVAILABLE' && (
                  <Button variant="danger" size="sm" onClick={() => handleDelete(donation.id)}>
                    Cancel
                  </Button>
                )}
                {donation.status === 'RESERVED' && (
                  <>
                    <span className="text-sm font-medium text-warm flex items-center">Awaiting Pickup</span>
                    <Button variant="primary" size="sm" onClick={() => handleOpenChat(donation.id)}>
                      Chat with NGO
                    </Button>
                  </>
                )}

                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {activeChat && currentUser && (
        <ChatBox
          currentUserId={currentUser.id}
          partnerId={activeChat.partnerId}
          donationId={activeChat.donationId}
          onClose={() => setActiveChat(null)}
        />
      )}
    </div>
  );
};

export default MyDonationsPage;
