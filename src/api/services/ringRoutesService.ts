import apiClient from '../apiClient';
import endpoints from '../endpoints';

export const ringRoutesService = {
  getById: async (id: number) => {
    console.log('Ring end point', endpoints.ringRoutes.getById(id));
    const response = await apiClient.get(endpoints.ringRoutes.getById(id));
    console.log('Ring Response', response);
    return response.data;
  },

  getSurveyData: async (id: number) => {
    const response = await apiClient.get(endpoints.ringRoutes.surveyData(id));
    return response.data;
  },

  getByIds: async (ids: number[] | string) => {
    const idString = Array.isArray(ids) ? ids.join(',') : ids;
    const response = await apiClient.get(endpoints.ringRoutes.listByIds(idString));
    console.log('Ring Routes Response', response);
    return response.data;
  },

  getUploadUrl: async (id: number, fileData: any) => {
    const response = await apiClient.post(
      endpoints.ringRoutes.uploadUrl(id),
      fileData,
    );
    return response.data;
  },

  confirmUpload: async (id: number, payload: any) => {
    const response = await apiClient.post(
      endpoints.ringRoutes.confirmUpload(id),
      payload,
    );
    return response.data;
  },

  updateStatus: async (id: number, statusPayload: any) => {
    const response = await apiClient.put(
      endpoints.ringRoutes.updateStatus(id),
      statusPayload,
    );
    return response.data;
  },
};
