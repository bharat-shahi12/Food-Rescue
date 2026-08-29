import api from '../api/axios';

export const claimService = {
  // Recipient creates a claim
  claimDonation: async (donationId: number) => {
    const response = await api.post(`/claims/donation/${donationId}`);
    return response.data;
  },

  // Recipient views their claims
  getMyClaims: async () => {
    const response = await api.get('/claims/my');
    return response.data;
  },

  // Donor views claims for a specific donation
  getClaimsForDonation: async (donationId: number) => {
    const response = await api.get(`/claims/donation/${donationId}`);
    return response.data;
  },

  // Donor approves a claim
  approveClaim: async (claimId: number) => {
    const response = await api.put(`/claims/${claimId}/approve`);
    return response.data;
  },

  // Donor rejects a claim
  rejectClaim: async (claimId: number) => {
    const response = await api.put(`/claims/${claimId}/reject`);
    return response.data;
  },

  // Recipient confirms receipt of food
  confirmReceipt: async (claimId: number) => {
    const response = await api.put(`/claims/${claimId}/confirm-receipt`);
    return response.data;
  }
};
