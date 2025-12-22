// src/api/services/surveyorService.ts
import { getAuthToken } from '../../storage/tokenStorage';
import apiClient from '../apiClient';
import endpoints from '../endpoints';

export const surveyorService = {
  getProfile: async () => {
    const response = await apiClient.get(endpoints.surveyor.profile);
    return response.data;
  },

  getAssignments: async () => {
    const currentToken = await getAuthToken();
    console.log('📡 About to fetch assignments');
    const response = await apiClient.get(endpoints.surveyor.assignments);
    console.log('📡 Surveyor ID:', response.data?.surveyorId);
    return response.data;
  },
};
