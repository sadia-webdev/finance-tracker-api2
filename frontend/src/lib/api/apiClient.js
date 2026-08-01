import axios from "axios";
import useAuthStore from "../store/AuthStore";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? "https://finance-tracker-fullstack-2.onrender.com/api"
    : "http://localhost:4000/api");
  
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});


// Interceptor to add the Authorization header

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});


export default api