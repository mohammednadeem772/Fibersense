import { LoginPayload } from '../../interfaces';
import apiClient from '../apiClient';
import endpoints from '../endpoints';

export const authService = {
  login: async (data: LoginPayload) => {
    console.log("data",data)
    const response = await apiClient.post(endpoints.auth.login, data);
    console.log("Response",response)
    return response.data;
  },

  logout: async () => {
    const response = await apiClient.post(endpoints.auth.logout);
    return response.data;
  },
};
