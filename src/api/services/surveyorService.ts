import { ENV } from '../../config/env';
import apiClient from '../apiClient';
import endpoints from '../endpoints';

export const surveyorService = {
  getProfile: async () => {
    const response = await apiClient.get(endpoints.surveyor.profile);
    return response.data;
  },

  getAssignments: async () => {
    console.log("assignments",endpoints.surveyor.assignments)
    console.log("Fetching assignments from:", ENV.BASE_URL + endpoints.surveyor.assignments);
    const response = await apiClient.get(endpoints.surveyor.assignments);
    console.log("Response-data---->",response)
    return response.data;
  },
};
