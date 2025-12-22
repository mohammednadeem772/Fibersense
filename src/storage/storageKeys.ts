export const LOCATION_KEY = 'USER_LOCATION';
export const AUTH_TOKEN_KEY = '@auth_token';
export const REFRESH_TOKEN_KEY = '@refresh_token';
export const USER_INFO_KEY = '@user_info';
export const STORAGE_KEY = '@meter_readings';
export const PERMISSIONS_KEY = 'user_permissions';
export const FIRST_TIME_KEY = 'first_time_login';
export const LAST_CONNECTED_DEVICE_KEY = 'last_connected_gnss_device';

export const STATIC_KEYS = [
  LOCATION_KEY,
  AUTH_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  USER_INFO_KEY,
  STORAGE_KEY,
  PERMISSIONS_KEY,
  FIRST_TIME_KEY,
  LAST_CONNECTED_DEVICE_KEY,
];

export const COMPLETED_RING_KEY = 'completed_ring_';
export const CAPTURED_MEDIA_KEY = 'captured_media_';
export const DEVIATION_MEDIA_KEY = 'deviation_media_';
export const DEVIATION_KEY = 'deviation_';

export const DYNAMIC_PREFIXES = [
  '@app_',
  '@auth_',
  '@user_',
  '@cache_',
  COMPLETED_RING_KEY,
  CAPTURED_MEDIA_KEY,
  DEVIATION_MEDIA_KEY,
  DEVIATION_KEY,
];
