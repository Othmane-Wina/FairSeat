import * as SecureStore from 'expo-secure-store';

const KEYS = {
  ACCESS_TOKEN: 'fairseat_access_token',
  REFRESH_TOKEN: 'fairseat_refresh_token',
  DEVICE_ID: 'fairseat_device_id',
} as const;

const secureGet = async (key: string): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
};

const secureSet = async (key: string, value: string): Promise<void> => {
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
};

const secureDelete = async (key: string): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // no-op
  }
};

export const tokenStorage = {
  getAccessToken: () => secureGet(KEYS.ACCESS_TOKEN),
  getRefreshToken: () => secureGet(KEYS.REFRESH_TOKEN),
  getDeviceId: () => secureGet(KEYS.DEVICE_ID),

  setTokens: async (accessToken: string, refreshToken: string) => {
    await Promise.all([
      secureSet(KEYS.ACCESS_TOKEN, accessToken),
      secureSet(KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  },

  setDeviceId: (deviceId: string) => secureSet(KEYS.DEVICE_ID, deviceId),

  clearTokens: async () => {
    await Promise.all([
      secureDelete(KEYS.ACCESS_TOKEN),
      secureDelete(KEYS.REFRESH_TOKEN),
    ]);
  },
};
