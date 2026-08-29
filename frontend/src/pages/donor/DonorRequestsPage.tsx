import { useState, useEffect } from 'react';
import { claimService } from '../../services/claimService';
import { donationService } from '../../services/donationService';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ChatBox } from '../../components/chat/ChatBox';
import { authService } from '../../services/authService';
import api from '../../api/axios';

const DonorRequestsPage = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState<{donationId: number, partnerId: number} | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user && user.id) {
      setCurrentUserId(user.id);
    } else {
      // Fallback: fetch from backend if localStorage is missing user object
      api.get('/users/me')
        .then(res => {
          setCurrentUserId(res.data.id);
          localStorage.setItem('user', JSON.stringify(res.data));
        })
        .catch(console.error);
    }
  }, []);

  const fetchRequests = async () => {
    try {
      // For now, fetch all our donations, and then find all claims for them
      // In a real app with proper backend, we'd have a specific /claims/received endpoint
      const myDonations = await donationService.getMyDonations();
      
      let allClaims: any[] = [];
      for (const donation of myDonations) {
        if (donation.status === 'AVAILABLE') {
          // If donation is available, it might have active claims
          try {
            const claimsForDonation = await claimService.getClaimsForDonation(donation.id);
            allClaims = [...allClaims, ...claimsForDonation];
          } catch (e) {
            console.error("Failed to fetch claims for donation", donation.id);
          }
        }
      }
      setRequests(allClaims);
    } catch (err) {
      console.error('Failed to fetch requests', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (claimId: number) => {
    try {
      await claimService.approveClaim(claimId);
      alert('Request approved successfully! A volunteer will be assigned.');
      
      // Also notify the parent component or refresh dashboard if needed
      fetchRequests();
    } catch (err: any) {
      alert(err.response?.data || 'Failed to approve request');
    }
  };

  const handleReject = async (claimId: number) => {
    if (!window.confirm("Are you sure you want to reject this request?")) return;
    try {
      await claimService.rejectClaim(claimId);
      alert('Request rejected successfully.');
      
      fetchRequests();
    } catch (err: any) {
      alert(err.response?.data || 'Failed to reject request');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pending Requests</h1>
          <p className="text-gray-600">Review and approve food requests from NGOs</p>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading requests...</div>
      ) : requests.filter(r => r.status === 'PENDING').length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-gray-500 mb-4">You have no pending requests at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requests.filter(r => r.status === 'PENDING').map((req) => (
            <Card key={req.id} className="flex flex-col border-forest/20">
              <CardHeader className="bg-forest/5">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">Request for: {req.donation?.title || 'Food Donation'}</CardTitle>
                    <p className="text-sm font-medium text-forest mt-1">Requested by: {req.recipient?.name}</p>
                  </div>
                  <Badge variant="warning">{req.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex-1">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">NGO Contact:</span> {req.recipient?.phone || 'Not provided'}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  <span className="font-semibold">Requested At:</span> {new Date(req.requestedAt).toLocaleString()}
                </p>
                <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                  <p>Approving this request will reserve the food for this NGO and alert volunteers to pick it up.</p>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50 flex gap-3 justify-end border-t border-gray-100 flex-wrap">
                <Button 
                  onClick={() => setActiveChat({ donationId: req.donation.id, partnerId: req.recipient.id })}
                  variant="outline"
                  size="sm"
                  className="mr-auto"
                >
                  Chat with NGO
                </Button>
                <Button 
                  onClick={() => handleReject(req.id)}
                  variant="outline" 
                  size="sm"
                >
                  Reject
                </Button>
                <Button 
                  onClick={() => handleApprove(req.id)} 
                  size="sm" 
                  className="bg-forest hover:bg-forest-dark text-white"
                >
                  Approve Request
                </Button>
              </CardFooter>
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

export default DonorRequestsPage;
