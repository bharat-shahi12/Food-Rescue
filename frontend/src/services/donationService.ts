import api from '../api/axios';

export const donationService = {
  getAllAvailable: async () => {
    const response = await api.get('/donations');
    return response.data;
  },

  getById: async (id: number | string) => {
    const response = await api.get(`/donations/${id}`);
    return response.data;
  },

  getMyDonations: async () => {
    const response = await api.get('/donations/my');
    return response.data;
  },

  create: async (data: any) => {
    // If it contains a file (imageUrl could be a File in a real setup, but here it's likely a JSON object based on prompt requirements, wait: prompt says "Use: multipart/form-data. Do not send huge base64 strings.")
    // We will build a FormData if necessary in the component and pass it here
    const isFormData = data instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    
    const response = await api.post('/donations', data, config);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await api.put(`/donations/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/donations/${id}`);
    return response.data;
  }
};
