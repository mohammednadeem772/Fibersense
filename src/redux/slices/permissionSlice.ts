import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { PermissionsAndroid, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PERMISSIONS_KEY } from '../../storage/storageKeys';
import { RootState } from '../store';

/* =========================
   TYPES
========================= */

export interface PermissionState {
  location: boolean;
  camera: boolean;
  storage: boolean;
  bluetooth: boolean;
  usb: boolean;
  loading: boolean;
  checked: boolean;
}

/* =========================
   INITIAL STATE
========================= */

const initialState: PermissionState = {
  location: false,
  camera: false,
  storage: false,
  bluetooth: false,
  usb: true, // USB is logical permission, not OS-based
  loading: false,
  checked: false,
};

/* =========================
   CHECK PERMISSIONS (BOOTSTRAP)
========================= */
export const checkPermissions = createAsyncThunk(
  'permissions/check',
  async () => {
    // iOS: assume granted, OS handles runtime prompts
    if (Platform.OS !== 'android') {
      const permissions = {
        location: true,
        camera: true,
        storage: true,
        bluetooth: true,
        usb: true,
      };

      await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));

      return permissions;
    }

    const [location, camera, storage, bluetooth] = await Promise.all([
      PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ),
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA),
      PermissionsAndroid.check(
        Platform.Version >= 33
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      ),
      PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ),
    ]);

    const permissions = {
      location,
      camera,
      storage,
      bluetooth,
      usb: true,
    };

    await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));

    return permissions;
  },
);

/* =========================
   REQUEST PERMISSIONS (BULK)
========================= */
export const requestPermissions = createAsyncThunk(
  'permissions/request',
  async () => {
    if (Platform.OS !== 'android') {
      const permissions = {
        location: true,
        camera: true,
        storage: true,
        bluetooth: true,
        usb: true,
      };

      await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));

      return permissions;
    }

    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      PermissionsAndroid.PERMISSIONS.CAMERA,
      Platform.Version >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    ]);

    const permissions = {
      location:
        result[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] ===
        PermissionsAndroid.RESULTS.GRANTED,

      camera:
        result[PermissionsAndroid.PERMISSIONS.CAMERA] ===
        PermissionsAndroid.RESULTS.GRANTED,

      storage:
        result[
          Platform.Version >= 33
            ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
            : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        ] === PermissionsAndroid.RESULTS.GRANTED,

      bluetooth:
        result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
        PermissionsAndroid.RESULTS.GRANTED,

      usb: true,
    };

    await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));

    return permissions;
  },
);

/* =========================
   SLICE
========================= */

const permissionSlice = createSlice({
  name: 'permissions',
  initialState,
  reducers: {
    setPermission: (
      state,
      action: {
        payload: { key: keyof PermissionState; value: boolean };
      },
    ) => {
      state[action.payload.key] = action.payload.value;
    },

    clearPermissions: () => initialState,
  },
  extraReducers: builder => {
    builder
      .addCase(checkPermissions.pending, state => {
        state.loading = true;
      })
      .addCase(checkPermissions.fulfilled, (state, action) => {
        state.loading = false;
        state.checked = true;
        Object.assign(state, action.payload);
      })
      .addCase(checkPermissions.rejected, state => {
        state.loading = false;
        state.checked = true;
      })
      .addCase(requestPermissions.fulfilled, (state, action) => {
        state.checked = true;
        Object.assign(state, action.payload);
      });
  },
});

/* =========================
   SELECTORS
========================= */

export const selectAllPermissionsGranted = (state: any) =>
  state.permissions.location &&
  state.permissions.camera &&
  state.permissions.storage;
  // state.permissions.usb &&
//   state.permissions.bluetooth;

/* =========================
   EXPORTS
========================= */
export const selectPermissions = (state: RootState) => state.permissions;

export const { setPermission, clearPermissions } = permissionSlice.actions;

export default permissionSlice.reducer;
