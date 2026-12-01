import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const LAN_API_IP = '192.168.0.203';
const host = Platform.OS === 'web' ? 'localhost' : LAN_API_IP;

export const API_URL = `http://${host}:3000/api`;

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
