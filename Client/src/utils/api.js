import axios from "axios";
import { getToken } from "./auth";

export const BASE_URL = "http://localhost:5000"; // backend root
export const API_URL = `${BASE_URL}/api`;        // API base

const api = axios.create({
  baseURL: API_URL,
});

// Automatically add JWT token
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getErrorMessage = (err, fallback = "Something went wrong") =>
  err?.response?.data?.message ||
  err?.response?.data?.msg ||
  err?.response?.data?.error ||
  fallback;

export default api;