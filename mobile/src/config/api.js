import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_URL_KEY = 'onboardflow_api_base_url';

export function getDefaultApiBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  const extraUrl = Constants.expoConfig?.extra?.apiBaseUrl;
  if (Platform.OS === 'android') {
    return extraUrl || 'http://10.0.2.2:3000/api';
  }
  return 'http://localhost:3000/api';
}

let cachedBaseUrl = getDefaultApiBaseUrl();

export async function loadApiBaseUrl() {
  const saved = await AsyncStorage.getItem(API_URL_KEY);
  cachedBaseUrl = saved || getDefaultApiBaseUrl();
  return cachedBaseUrl;
}

export async function setApiBaseUrl(url) {
  const normalized = String(url || '').trim().replace(/\/+$/, '');
  if (!normalized) {
    await AsyncStorage.removeItem(API_URL_KEY);
    cachedBaseUrl = getDefaultApiBaseUrl();
  } else {
    await AsyncStorage.setItem(API_URL_KEY, normalized);
    cachedBaseUrl = normalized;
  }
  return cachedBaseUrl;
}

export function getCurrentApiBaseUrl() {
  return cachedBaseUrl;
}

export function getAssetUrl(relativePath) {
  if (!relativePath) return null;
  if (relativePath.startsWith('http')) return relativePath;
  const origin = cachedBaseUrl.replace(/\/api$/, '');
  return `${origin}${relativePath}`;
}
