import axios from "axios";
//https://github.com/karthimk15/billingfrontend
const api = axios.create({
  baseURL: "https://billingbackend-f0d5.onrender.com/", // FastAPI backend URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
