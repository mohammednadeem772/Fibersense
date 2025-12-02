import apiClient from '../apiClient';
import endpoints from '../endpoints';

export const blocksService = {
  getById: async (id: number) => {
    const response = await apiClient.get(endpoints.blocks.getById(id));
    return response.data;
  },

  create: async (data: any) => {
    const response = await apiClient.post(endpoints.blocks.create, data);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await apiClient.put(endpoints.blocks.update(id), data);
    return response.data;
  },
};
