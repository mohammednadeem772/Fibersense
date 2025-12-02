const endpoints = {
  auth: {
    login: '/api/auth/login',
    signup: '/api/auth/signup',
    logout: '/api/auth/logout',
  },
  surveyor: {
    profile: '/api/mobile/surveyor/profile',
    assignments: '/api/mobile/surveyor/assignments',
  },
  blocks: {
    getById: (id: number) => `/api/mobile/blocks/${id}`,
    create: '/blocks',
    update: (id: number) => `/api/mobile/blocks/${id}`,
  },
  ringRoutes: {
    getById: (id: number) => `/api/mobile/ring-routes/${id}`,
    listByIds: (ids: string) => `/api/mobile/ring-routes?ids=${ids}`,
    surveyData: (id: number) => `/api/mobile/ring-routes/${id}/survey-data`,
    uploadUrl: (id: number) => `/api/mobile/ring-routes/${id}/media/upload-url`,
    confirmUpload: (id: number) => `/api/mobile/ring-routes/${id}/media/confirm`,
    updateStatus: (id: number) => `/api/mobile/ring-routes/${id}/status`,
  },
};

export default endpoints;
