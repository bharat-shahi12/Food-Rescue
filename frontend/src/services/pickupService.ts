import api from '../api/axios';

export const pickupService = {
  getAvailablePickups: async () => {
    const response = await api.get('/pickups/available');
    return response.data;
  },

  getMyPickups: async () => {
    const response = await api.get('/pickups/my');
    return response.data;
  },

  acceptPickup: async (taskId: number) => {
    const response = await api.post(`/pickups/${taskId}/accept`);
    return response.data;
  },

  markCollected: async (taskId: number) => {
    const response = await api.put(`/pickups/${taskId}/collect`);
    return response.data;
  },

  markDelivered: async (taskId: number) => {
    const response = await api.put(`/pickups/${taskId}/deliver`);
    return response.data;
  }
};
